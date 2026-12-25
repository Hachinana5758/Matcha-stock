import crypto from 'node:crypto';
import { Redis } from '@upstash/redis';
import { metric } from '@vercel/functions';

let cachedRedis = null;
function getRedis() {
  if (cachedRedis) return cachedRedis;
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  if (!url || !token) {
    throw new Error('Redis environment variables are not configured');
  }
  cachedRedis = new Redis({ url, token });
  return cachedRedis;
}

const MAX_BODY_BYTES = 1_800_000; // ~1.8 MB UTF-8 safety ceiling
const MAX_RAW_SYNC_HEADER_LEN = 128;
const MAX_JSON_DEPTH = 12;
const MAX_JSON_NODES = 60_000;

const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 60;
const RATE_LIMIT_MAX_AUTH_FAILURES = 15;
const RATE_LIMIT_MAX_BUCKETS = 2_000;

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const WEAK_SYNC_CODES = new Set([
  '0000000000',
  '1111111111',
  '1234567890',
  '0123456789',
  '9876543210',
  'ABCDEFGHIJ',
  'PASSWORD12',
  'PASSWORD123',
  'PASSWORD1234',
  'MATCHA1234',
  'MATCHA12345',
  'EVEMATCHA1',
  'TEST123456',
  'ADMIN12345'
]);
const SEQUENTIAL_ALPHABETS = [
  '01234567890123456789',
  '98765432109876543210',
  'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  'ZYXWVUTSRQPONMLKJIHGFEDCBA',
  'QWERTYUIOPASDFGHJKLZXCVBNM'
];

const SECURITY_HEADERS = Object.freeze({
  'Cache-Control': 'no-store, no-cache, max-age=0, must-revalidate',
  'Pragma': 'no-cache',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'no-referrer',
  'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'"
});

const requestBuckets = new Map();
const authFailureBuckets = new Map();

function safeMetric(name, value, tags) {
  try {
    metric(name, value, tags);
  } catch {
    // Never let telemetry failures disrupt API responses
  }
}

function getClientIp(request) {
  const realIp = request.headers.get('x-real-ip');
  if (realIp && !/[\r\n\0]/.test(realIp)) {
    return realIp.trim().slice(0, 64) || 'unknown';
  }
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded && !/[\r\n\0]/.test(forwarded)) {
    const first = forwarded.split(',')[0].trim();
    if (first) return first.slice(0, 64);
  }
  return 'unknown';
}

function pruneBuckets(map, now) {
  if (map.size < RATE_LIMIT_MAX_BUCKETS) return;
  for (const [key, entry] of map) {
    if (now >= entry.resetAt) map.delete(key);
  }
  if (map.size >= RATE_LIMIT_MAX_BUCKETS) {
    const oldestKey = map.keys().next().value;
    if (oldestKey !== undefined) map.delete(oldestKey);
  }
}

function checkRateLimit(map, key, limit, now = Date.now()) {
  pruneBuckets(map, now);
  let entry = map.get(key);
  if (!entry || now >= entry.resetAt) {
    entry = { count: 0, resetAt: now + RATE_LIMIT_WINDOW_MS };
    map.set(key, entry);
  }
  entry.count += 1;
  if (entry.count > limit) {
    const retryAfterSec = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));
    return { allowed: false, retryAfterSec };
  }
  return { allowed: true, retryAfterSec: 0 };
}

function isAuthRateLimited(ip, now = Date.now()) {
  const entry = authFailureBuckets.get(ip);
  if (!entry || now >= entry.resetAt) return { allowed: true, retryAfterSec: 0 };
  if (entry.count >= RATE_LIMIT_MAX_AUTH_FAILURES) {
    return { allowed: false, retryAfterSec: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)) };
  }
  return { allowed: true, retryAfterSec: 0 };
}

function recordAuthFailure(ip, now = Date.now()) {
  return checkRateLimit(authFailureBuckets, ip, RATE_LIMIT_MAX_AUTH_FAILURES, now);
}

function shannonEntropy(str) {
  if (!str) return 0;
  const freq = new Map();
  for (let i = 0; i < str.length; i += 1) {
    const ch = str[i];
    freq.set(ch, (freq.get(ch) || 0) + 1);
  }
  let entropy = 0;
  const len = str.length;
  for (const count of freq.values()) {
    const p = count / len;
    entropy -= p * Math.log2(p);
  }
  return entropy;
}

function validateAndNormalizeSyncCode(rawHeader) {
  if (typeof rawHeader !== 'string') {
    return { ok: false, error: 'Missing sync code' };
  }
  if (rawHeader.length === 0 || rawHeader.length > MAX_RAW_SYNC_HEADER_LEN) {
    return { ok: false, error: 'Invalid sync code length' };
  }
  // Reject CRLF, control characters, path separators, or header-injection chars
  if (/[\x00-\x1f\x7f]/.test(rawHeader) || !/^[A-Za-z0-9\-\s]+$/.test(rawHeader)) {
    return { ok: false, error: 'Invalid sync code characters' };
  }

  const code = rawHeader.trim().toUpperCase().replace(/[^A-Z0-9-]/g, '');
  if (code.length < 10 || code.length > 64) {
    return { ok: false, error: 'Invalid sync code (min 10 characters)' };
  }

  const alnum = code.replace(/-/g, '');
  if (alnum.length < 8) {
    return { ok: false, error: 'Sync code must contain at least 8 letters or digits' };
  }

  if (WEAK_SYNC_CODES.has(alnum) || SEQUENTIAL_ALPHABETS.some((seq) => seq.includes(alnum))) {
    return { ok: false, error: 'Sync code is too predictable — please use a stronger code' };
  }

  const distinctChars = new Set(alnum).size;
  if (distinctChars < 4 || shannonEntropy(alnum) < 2.0) {
    return { ok: false, error: 'Sync code entropy is too low — please use a stronger code' };
  }

  return { ok: true, code };
}

function vaultPathForCode(code) {
  const hash = crypto.createHash('sha256').update(`eve-matcha-v1:${code}`).digest('hex');
  return `vaults/${hash}.json`;
}

function jsonResp(data, status = 200, extraHeaders = null) {
  const headers = extraHeaders ? { ...SECURITY_HEADERS, ...extraHeaders } : SECURITY_HEADERS;
  return Response.json(data, { status, headers });
}

function utf8ByteLength(text) {
  if (typeof Buffer !== 'undefined' && typeof Buffer.byteLength === 'function') {
    return Buffer.byteLength(text, 'utf8');
  }
  return new TextEncoder().encode(text).length;
}

function isPlainObject(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function isJsonContentType(request) {
  const raw = request.headers.get('content-type');
  if (!raw || raw.length > 128 || /[\x00-\x1f\x7f]/.test(raw)) return false;
  const mediaType = raw.split(';')[0].trim().toLowerCase();
  return mediaType === 'application/json';
}

function inspectJsonTree(root, maxDepth = MAX_JSON_DEPTH, maxNodes = MAX_JSON_NODES) {
  let nodeCount = 0;
  const stack = [{ value: root, depth: 0 }];
  while (stack.length > 0) {
    const { value, depth } = stack.pop();
    if (depth > maxDepth) return { ok: false, reason: 'too_deep' };
    nodeCount += 1;
    if (nodeCount > maxNodes) return { ok: false, reason: 'too_complex' };

    if (Array.isArray(value)) {
      for (let i = 0; i < value.length; i += 1) {
        const item = value[i];
        if (item && typeof item === 'object') {
          stack.push({ value: item, depth: depth + 1 });
        }
      }
    } else if (value && typeof value === 'object') {
      const keys = Object.keys(value);
      for (let i = 0; i < keys.length; i += 1) {
        const key = keys[i];
        if (FORBIDDEN_KEYS.has(key)) return { ok: false, reason: 'forbidden_key' };
        const child = value[key];
        if (child && typeof child === 'object') {
          stack.push({ value: child, depth: depth + 1 });
        }
      }
    }
  }
  return { ok: true };
}

function parseJsonSafely(rawText, { rejectForbidden = true } = {}) {
  let sawForbiddenKey = false;
  let parsed;
  try {
    parsed = JSON.parse(rawText, (key, value) => {
      if (FORBIDDEN_KEYS.has(key)) {
        sawForbiddenKey = true;
        return undefined;
      }
      return value;
    });
  } catch {
    return { ok: false, reason: 'syntax' };
  }

  if (rejectForbidden && sawForbiddenKey) {
    return { ok: false, reason: 'forbidden_key' };
  }

  const treeCheck = inspectJsonTree(parsed);
  if (!treeCheck.ok) {
    return { ok: false, reason: treeCheck.reason };
  }

  return { ok: true, value: parsed };
}

async function readBodyWithLimit(request, maxBytes) {
  const contentLengthHeader = request.headers.get('content-length');
  if (contentLengthHeader !== null) {
    if (!/^\d{1,12}$/.test(contentLengthHeader.trim())) {
      return { ok: false, status: 400, error: 'Invalid Content-Length header' };
    }
    const declaredBytes = Number(contentLengthHeader.trim());
    if (!Number.isSafeInteger(declaredBytes) || declaredBytes < 0) {
      return { ok: false, status: 400, error: 'Invalid Content-Length header' };
    }
    if (declaredBytes > maxBytes) {
      return { ok: false, status: 413, error: 'Payload too large (max 1.8 MB)' };
    }
  }

  if (request.body && typeof request.body.getReader === 'function') {
    const reader = request.body.getReader();
    const chunks = [];
    let totalBytes = 0;
    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (value) {
          totalBytes += value.byteLength;
          if (totalBytes > maxBytes) {
            try {
              await reader.cancel();
            } catch {
              // Ignore stream cancel errors
            }
            return { ok: false, status: 413, error: 'Payload too large (max 1.8 MB)' };
          }
          chunks.push(value);
        }
      }
    } finally {
      try {
        reader.releaseLock();
      } catch {
        // Ignore lock release errors
      }
    }
    const merged = new Uint8Array(totalBytes);
    let offset = 0;
    for (const chunk of chunks) {
      merged.set(chunk, offset);
      offset += chunk.byteLength;
    }
    const text = new TextDecoder('utf-8', { fatal: false }).decode(merged);
    return { ok: true, text, bytes: totalBytes };
  }

  const text = await request.text();
  const bytes = utf8ByteLength(text);
  if (bytes > maxBytes) {
    return { ok: false, status: 413, error: 'Payload too large (max 1.8 MB)' };
  }
  return { ok: true, text, bytes };
}

function validateSyncPayload(payload) {
  if (!isPlainObject(payload) || !Array.isArray(payload.inventory)) {
    return false;
  }
  if (payload.inventory.length > 2_000) return false;
  if (payload.brewLogs !== undefined && (!Array.isArray(payload.brewLogs) || payload.brewLogs.length > 20_000)) {
    return false;
  }
  if (payload.wishlist !== undefined && (!Array.isArray(payload.wishlist) || payload.wishlist.length > 2_000)) {
    return false;
  }
  if (payload.notes !== undefined && (!Array.isArray(payload.notes) || payload.notes.length > 1_000)) {
    return false;
  }
  if (payload.photos !== undefined && (!Array.isArray(payload.photos) || payload.photos.length > 50)) {
    return false;
  }
  if (payload.recipes !== undefined && payload.recipes !== null && (!Array.isArray(payload.recipes) || payload.recipes.length > 500)) {
    return false;
  }
  if (payload.settings !== undefined && payload.settings !== null && !isPlainObject(payload.settings)) {
    return false;
  }
  if (payload.favorites !== undefined && payload.favorites !== null && !isPlainObject(payload.favorites)) {
    return false;
  }
  return true;
}

async function readVault(pathname) {
  const redis = getRedis();
  const raw = await redis.get(pathname);
  if (!raw) return null;
  const text = typeof raw === 'string' ? raw : JSON.stringify(raw);
  const parsed = parseJsonSafely(text, { rejectForbidden: false });
  if (!parsed.ok || !isPlainObject(parsed.value)) return null;
  return parsed.value;
}

export async function GET(request) {
  const startedAt = performance.now();
  let outcome = 'error';
  try {
    if (request.method !== 'GET') {
      outcome = 'method_not_allowed';
      return jsonResp({ error: 'Method not allowed' }, 405, { Allow: 'GET, POST' });
    }

    const clientIp = getClientIp(request);
    const generalLimit = checkRateLimit(requestBuckets, clientIp, RATE_LIMIT_MAX_REQUESTS);
    if (!generalLimit.allowed) {
      outcome = 'rate_limited';
      return jsonResp(
        { error: 'Too many requests, please retry later' },
        429,
        { 'Retry-After': String(generalLimit.retryAfterSec) }
      );
    }

    const authLimit = isAuthRateLimited(clientIp);
    if (!authLimit.allowed) {
      outcome = 'rate_limited';
      return jsonResp(
        { error: 'Too many invalid sync attempts, please retry later' },
        429,
        { 'Retry-After': String(authLimit.retryAfterSec) }
      );
    }

    const codeCheck = validateAndNormalizeSyncCode(request.headers.get('x-sync-code'));
    if (!codeCheck.ok) {
      recordAuthFailure(clientIp);
      outcome = 'invalid';
      return jsonResp({ error: codeCheck.error }, 400);
    }

    const vault = await readVault(vaultPathForCode(codeCheck.code));
    if (!vault) {
      outcome = 'not_found';
      return jsonResp({ found: false, revision: 0, updatedAt: null, payload: null }, 200);
    }

    const parsedRev = Number(vault.revision);
    const safeRevision = Number.isSafeInteger(parsedRev) && parsedRev > 0 ? parsedRev : 1;
    outcome = 'success';
    return jsonResp(
      {
        found: true,
        revision: safeRevision,
        updatedAt: typeof vault.updatedAt === 'string' ? vault.updatedAt : null,
        payload: isPlainObject(vault.payload) ? vault.payload : null
      },
      200
    );
  } catch (err) {
    outcome = 'error';
    console.error('[api/sync] GET failed:', err?.name || 'Error');
    return jsonResp({ error: 'Sync read failed' }, 500);
  } finally {
    safeMetric('matcha.sync.read', 1, { outcome });
    safeMetric('matcha.sync.latency_ms', Math.round(performance.now() - startedAt), { op: 'read', outcome });
  }
}

export async function POST(request) {
  const startedAt = performance.now();
  let outcome = 'error';
  try {
    if (request.method !== 'POST') {
      outcome = 'method_not_allowed';
      return jsonResp({ error: 'Method not allowed' }, 405, { Allow: 'GET, POST' });
    }

    const clientIp = getClientIp(request);
    const generalLimit = checkRateLimit(requestBuckets, clientIp, RATE_LIMIT_MAX_REQUESTS);
    if (!generalLimit.allowed) {
      outcome = 'rate_limited';
      return jsonResp(
        { error: 'Too many requests, please retry later' },
        429,
        { 'Retry-After': String(generalLimit.retryAfterSec) }
      );
    }

    const authLimit = isAuthRateLimited(clientIp);
    if (!authLimit.allowed) {
      outcome = 'rate_limited';
      return jsonResp(
        { error: 'Too many invalid sync attempts, please retry later' },
        429,
        { 'Retry-After': String(authLimit.retryAfterSec) }
      );
    }

    if (!isJsonContentType(request)) {
      outcome = 'unsupported_media_type';
      return jsonResp({ error: 'Content-Type must be application/json' }, 415);
    }

    const codeCheck = validateAndNormalizeSyncCode(request.headers.get('x-sync-code'));
    if (!codeCheck.ok) {
      recordAuthFailure(clientIp);
      outcome = 'invalid';
      return jsonResp({ error: codeCheck.error }, 400);
    }

    const bodyRead = await readBodyWithLimit(request, MAX_BODY_BYTES);
    if (!bodyRead.ok) {
      outcome = bodyRead.status === 413 ? 'too_large' : 'invalid';
      return jsonResp({ error: bodyRead.error }, bodyRead.status);
    }

    const parsed = parseJsonSafely(bodyRead.text, { rejectForbidden: true });
    if (!parsed.ok || !isPlainObject(parsed.value)) {
      outcome = 'invalid';
      const errMsg =
        parsed.reason === 'forbidden_key'
          ? 'Forbidden property name in JSON body'
          : parsed.reason === 'too_deep' || parsed.reason === 'too_complex'
            ? 'JSON payload structure exceeds safety limits'
            : 'Invalid JSON body';
      return jsonResp({ error: errMsg }, 400);
    }

    const body = parsed.value;
    const payload = body.payload;
    if (!validateSyncPayload(payload)) {
      outcome = 'invalid';
      return jsonResp({ error: 'Invalid matcha backup payload' }, 400);
    }

    if (body.force !== undefined && typeof body.force !== 'boolean') {
      outcome = 'invalid';
      return jsonResp({ error: 'Invalid force flag' }, 400);
    }

    let baseRev = 0;
    if (body.baseRevision !== undefined && body.baseRevision !== null) {
      const rawBase = body.baseRevision;
      if (typeof rawBase !== 'number' && typeof rawBase !== 'string') {
        outcome = 'invalid';
        return jsonResp({ error: 'Invalid baseRevision' }, 400);
      }
      if (typeof rawBase === 'string' && rawBase.trim() === '') {
        outcome = 'invalid';
        return jsonResp({ error: 'Invalid baseRevision' }, 400);
      }
      const numBase = Number(rawBase);
      if (!Number.isSafeInteger(numBase) || numBase < 0) {
        outcome = 'invalid';
        return jsonResp({ error: 'Invalid baseRevision' }, 400);
      }
      baseRev = numBase;
    }

    const pathname = vaultPathForCode(codeCheck.code);
    const existing = await readVault(pathname);
    const rawPrevRev = Number(existing?.revision);
    const prevRev = Number.isSafeInteger(rawPrevRev) && rawPrevRev > 0 ? rawPrevRev : 0;
    const force = Boolean(body.force);

    if (existing && !force && prevRev > baseRev) {
      outcome = 'conflict';
      return jsonResp(
        {
          conflict: true,
          revision: prevRev,
          updatedAt: typeof existing.updatedAt === 'string' ? existing.updatedAt : null,
          payload: isPlainObject(existing.payload) ? existing.payload : null
        },
        409
      );
    }

    const nextRev = prevRev + 1;
    const updatedAt = new Date().toISOString();
    const record = {
      revision: nextRev,
      updatedAt,
      payload
    };

    const serializedRecord = JSON.stringify(record);
    if (utf8ByteLength(serializedRecord) > MAX_BODY_BYTES + 4096) {
      outcome = 'too_large';
      return jsonResp({ error: 'Payload too large (max 1.8 MB)' }, 413);
    }

    await getRedis().set(pathname, serializedRecord);

    outcome = 'success';
    return jsonResp({ ok: true, revision: nextRev, updatedAt }, 200);
  } catch (err) {
    outcome = 'error';
    console.error('[api/sync] POST failed:', err?.name || 'Error');
    return jsonResp({ error: 'Sync write failed' }, 500);
  } finally {
    safeMetric('matcha.sync.write', 1, { outcome });
    safeMetric('matcha.sync.latency_ms', Math.round(performance.now() - startedAt), { op: 'write', outcome });
  }
}
