import crypto from 'node:crypto';
import { del, get, put } from '@vercel/blob';
import { metric } from '@vercel/functions';

const MAX_PHOTOS = 24;
const MAX_DATA_URL_CHARS = 400_000; // ~300 KB base64 image ceiling
const MAX_BODY_BYTES = 520_000; // ~520 KB UTF-8 request ceiling
const MAX_RAW_SYNC_HEADER_LEN = 128;
const MAX_JSON_DEPTH = 6;
const MAX_JSON_NODES = 1_000;

const PHOTO_ID_RE = /^[a-zA-Z0-9_-]{3,64}$/;
const DATA_URL_RE = /^data:image\/(jpeg|webp|png);base64,([A-Za-z0-9+/]{16,}={0,2})$/i;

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

function vaultHashForCode(code) {
  return crypto.createHash('sha256').update(`eve-matcha-v1:${code}`).digest('hex');
}

function photosIndexPath(hash) {
  return `vaults/${hash}/photos-index.json`;
}

function photoBlobPath(hash, photoId) {
  return `vaults/${hash}/photos/${photoId}.json`;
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

function sanitizeText(raw, maxLen, fallback = '') {
  if (typeof raw !== 'string') return fallback;
  const cleaned = raw.replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/g, '').trim();
  return cleaned ? cleaned.slice(0, maxLen) : fallback;
}

function isValidPhotoId(id) {
  return typeof id === 'string' && PHOTO_ID_RE.test(id) && !FORBIDDEN_KEYS.has(id);
}

function validateDataUrl(raw) {
  if (typeof raw !== 'string') {
    return { ok: false, status: 400, error: 'Invalid photo dataUrl' };
  }
  if (raw.length > MAX_DATA_URL_CHARS) {
    return { ok: false, status: 413, error: 'Photo dataUrl too large (max 400,000 chars)' };
  }
  if (!DATA_URL_RE.test(raw)) {
    return { ok: false, status: 400, error: 'Unsupported photo format (must be base64 JPEG, WebP, or PNG)' };
  }
  return { ok: true, value: raw };
}

function sanitizePhotoInput(raw) {
  if (!isPlainObject(raw)) {
    return { ok: false, status: 400, error: 'Missing photo object' };
  }
  if (!isValidPhotoId(raw.id)) {
    return { ok: false, status: 400, error: 'Invalid photo id (3-64 alphanumeric, _ or - chars)' };
  }
  const dataUrlCheck = validateDataUrl(raw.dataUrl);
  if (!dataUrlCheck.ok) {
    return dataUrlCheck;
  }

  const rawCreatedAt = Number(raw.createdAt);
  const createdAt = Number.isFinite(rawCreatedAt) && rawCreatedAt > 0
    ? Math.floor(rawCreatedAt)
    : Date.now();
  const defaultDate = new Date(createdAt).toISOString().slice(0, 10);

  return {
    ok: true,
    photo: {
      id: raw.id,
      createdAt,
      date: sanitizeText(raw.date, 32, defaultDate),
      matchaId: sanitizeText(raw.matchaId, 128, ''),
      matchaName: sanitizeText(raw.matchaName, 160, 'Matcha'),
      caption: sanitizeText(raw.caption, 500, ''),
      dataUrl: dataUrlCheck.value
    }
  };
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
      return { ok: false, status: 413, error: 'Request payload too large' };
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
            return { ok: false, status: 413, error: 'Request payload too large' };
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
    return { ok: false, status: 413, error: 'Request payload too large' };
  }
  return { ok: true, text, bytes };
}

function isNotFoundError(err) {
  const msg = String(err?.message || err || '');
  return err?.status === 404 || /not\s*found|BlobNotFoundError/i.test(msg);
}

async function readJsonBlob(pathname) {
  try {
    const res = await get(pathname, { access: 'private', useCache: false });
    if (!res || res.statusCode !== 200 || !res.stream) return null;
    const text = await new Response(res.stream).text();
    if (!text) return null;
    const parsed = parseJsonSafely(text, { rejectForbidden: false });
    if (!parsed.ok || !isPlainObject(parsed.value)) return null;
    return parsed.value;
  } catch (err) {
    if (isNotFoundError(err)) return null;
    throw err;
  }
}

async function writeJsonBlob(pathname, data) {
  await put(pathname, JSON.stringify(data), {
    access: 'private',
    allowOverwrite: true,
    addRandomSuffix: false,
    contentType: 'application/json'
  });
}

async function safeDeleteBlobs(pathnames) {
  const list = Array.isArray(pathnames) ? pathnames.filter(Boolean) : [pathnames].filter(Boolean);
  if (list.length === 0) return;
  try {
    await del(list.length === 1 ? list[0] : list);
  } catch (err) {
    if (!isNotFoundError(err)) {
      console.error('[api/photos] Blob delete failed:', err?.name || 'Error');
    }
  }
}

function sortPhotoEntries(items) {
  return items.sort(
    (a, b) =>
      (Number(b.createdAt) || 0) - (Number(a.createdAt) || 0) ||
      String(b.id || '').localeCompare(String(a.id || ''))
  );
}

function normalizeIndexItems(indexDoc) {
  const rawItems = Array.isArray(indexDoc?.items) ? indexDoc.items : [];
  const seen = new Set();
  const clean = [];
  for (const item of rawItems) {
    if (!isPlainObject(item) || !isValidPhotoId(item.id) || seen.has(item.id)) continue;
    seen.add(item.id);
    const createdAt = Number.isFinite(Number(item.createdAt)) && Number(item.createdAt) > 0
      ? Math.floor(Number(item.createdAt))
      : 0;
    clean.push({
      id: item.id,
      createdAt,
      date: sanitizeText(item.date, 32, ''),
      matchaId: sanitizeText(item.matchaId, 128, ''),
      matchaName: sanitizeText(item.matchaName, 160, 'Matcha'),
      caption: sanitizeText(item.caption, 500, '')
    });
  }
  return sortPhotoEntries(clean);
}

function authenticateRequest(request) {
  const clientIp = getClientIp(request);
  const generalLimit = checkRateLimit(requestBuckets, clientIp, RATE_LIMIT_MAX_REQUESTS);
  if (!generalLimit.allowed) {
    return {
      ok: false,
      outcome: 'rate_limited',
      response: jsonResp(
        { error: 'Too many requests, please retry later' },
        429,
        { 'Retry-After': String(generalLimit.retryAfterSec) }
      )
    };
  }

  const authLimit = isAuthRateLimited(clientIp);
  if (!authLimit.allowed) {
    return {
      ok: false,
      outcome: 'rate_limited',
      response: jsonResp(
        { error: 'Too many invalid sync attempts, please retry later' },
        429,
        { 'Retry-After': String(authLimit.retryAfterSec) }
      )
    };
  }

  const codeCheck = validateAndNormalizeSyncCode(request.headers.get('x-sync-code'));
  if (!codeCheck.ok) {
    recordAuthFailure(clientIp);
    return {
      ok: false,
      outcome: 'invalid',
      response: jsonResp({ error: codeCheck.error }, 400)
    };
  }

  return { ok: true, hash: vaultHashForCode(codeCheck.code) };
}

export async function GET(request) {
  let outcome = 'error';
  try {
    if (request.method !== 'GET') {
      outcome = 'method_not_allowed';
      return jsonResp({ error: 'Method not allowed' }, 405, { Allow: 'GET, POST, DELETE' });
    }

    const auth = authenticateRequest(request);
    if (!auth.ok) {
      outcome = auth.outcome;
      return auth.response;
    }

    const indexDoc = await readJsonBlob(photosIndexPath(auth.hash));
    const entries = normalizeIndexItems(indexDoc).slice(0, MAX_PHOTOS);
    if (entries.length === 0) {
      outcome = 'success';
      return jsonResp({ photos: [] }, 200);
    }

    const loaded = await Promise.all(
      entries.map(async (entry) => {
        try {
          const blob = await readJsonBlob(photoBlobPath(auth.hash, entry.id));
          if (!blob) return null;
          const sanitized = sanitizePhotoInput({
            ...entry,
            ...blob,
            id: entry.id
          });
          return sanitized.ok ? sanitized.photo : null;
        } catch {
          return null;
        }
      })
    );

    const photos = sortPhotoEntries(loaded.filter(Boolean)).slice(0, MAX_PHOTOS);
    outcome = 'success';
    return jsonResp({ photos }, 200);
  } catch (err) {
    outcome = 'error';
    console.error('[api/photos] GET failed:', err?.name || 'Error');
    return jsonResp({ error: 'Photo sync read failed' }, 500);
  } finally {
    safeMetric('matcha.photos.sync', 1, { op: 'read', outcome });
  }
}

export async function POST(request) {
  let outcome = 'error';
  try {
    if (request.method !== 'POST') {
      outcome = 'method_not_allowed';
      return jsonResp({ error: 'Method not allowed' }, 405, { Allow: 'GET, POST, DELETE' });
    }

    const auth = authenticateRequest(request);
    if (!auth.ok) {
      outcome = auth.outcome;
      return auth.response;
    }

    if (!isJsonContentType(request)) {
      outcome = 'unsupported_media_type';
      return jsonResp({ error: 'Content-Type must be application/json' }, 415);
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

    const photoCheck = sanitizePhotoInput(parsed.value.photo);
    if (!photoCheck.ok) {
      outcome = photoCheck.status === 413 ? 'too_large' : 'invalid';
      return jsonResp({ error: photoCheck.error }, photoCheck.status);
    }

    const photo = photoCheck.photo;
    const indexPath = photosIndexPath(auth.hash);
    const existingIndex = await readJsonBlob(indexPath);
    const normalizedExisting = normalizeIndexItems(existingIndex);
    const hadExistingPhoto = normalizedExisting.some((item) => item.id === photo.id);
    const existingItems = normalizedExisting.filter((item) => item.id !== photo.id);

    const metaEntry = {
      id: photo.id,
      createdAt: photo.createdAt,
      date: photo.date,
      matchaId: photo.matchaId,
      matchaName: photo.matchaName,
      caption: photo.caption
    };

    const merged = sortPhotoEntries([metaEntry, ...existingItems]);
    const kept = merged.slice(0, MAX_PHOTOS);
    const pruned = merged.slice(MAX_PHOTOS);

    const photoIsKept = kept.some((item) => item.id === photo.id);
    if (photoIsKept) {
      // Write photo blob before updating index so index never references a missing blob
      await writeJsonBlob(photoBlobPath(auth.hash, photo.id), photo);
      await writeJsonBlob(indexPath, {
        updatedAt: new Date().toISOString(),
        items: kept
      });

      const prunedPaths = pruned
        .filter((item) => item.id !== photo.id)
        .map((item) => photoBlobPath(auth.hash, item.id));
      if (prunedPaths.length > 0) {
        await safeDeleteBlobs(prunedPaths);
      }
    } else if (hadExistingPhoto || normalizedExisting.length > MAX_PHOTOS) {
      await writeJsonBlob(indexPath, {
        updatedAt: new Date().toISOString(),
        items: kept
      });
      const prunedPaths = pruned.map((item) => photoBlobPath(auth.hash, item.id));
      if (prunedPaths.length > 0) {
        await safeDeleteBlobs(prunedPaths);
      }
    }

    outcome = 'success';
    return jsonResp({ ok: true, count: kept.length }, 200);
  } catch (err) {
    outcome = 'error';
    console.error('[api/photos] POST failed:', err?.name || 'Error');
    return jsonResp({ error: 'Photo sync write failed' }, 500);
  } finally {
    safeMetric('matcha.photos.sync', 1, { op: 'write', outcome });
  }
}

export async function DELETE(request) {
  let outcome = 'error';
  try {
    if (request.method !== 'DELETE') {
      outcome = 'method_not_allowed';
      return jsonResp({ error: 'Method not allowed' }, 405, { Allow: 'GET, POST, DELETE' });
    }

    const auth = authenticateRequest(request);
    if (!auth.ok) {
      outcome = auth.outcome;
      return auth.response;
    }

    let photoId = '';
    try {
      if (typeof request.url !== 'string' || !request.url) {
        throw new Error('Missing URL');
      }
      const url = new URL(request.url, 'http://localhost');
      photoId = url.searchParams.get('id') || '';
    } catch {
      outcome = 'invalid';
      return jsonResp({ error: 'Invalid request URL' }, 400);
    }

    if (!isValidPhotoId(photoId)) {
      outcome = 'invalid';
      return jsonResp({ error: 'Invalid photo id' }, 400);
    }

    const indexPath = photosIndexPath(auth.hash);
    const existingIndex = await readJsonBlob(indexPath);
    if (existingIndex) {
      const existingItems = normalizeIndexItems(existingIndex);
      const nextItems = existingItems.filter((item) => item.id !== photoId);
      if (nextItems.length !== existingItems.length) {
        await writeJsonBlob(indexPath, {
          updatedAt: new Date().toISOString(),
          items: nextItems
        });
      }
    }

    await safeDeleteBlobs(photoBlobPath(auth.hash, photoId));

    outcome = 'success';
    return jsonResp({ ok: true }, 200);
  } catch (err) {
    outcome = 'error';
    console.error('[api/photos] DELETE failed:', err?.name || 'Error');
    return jsonResp({ error: 'Photo sync delete failed' }, 500);
  } finally {
    safeMetric('matcha.photos.sync', 1, { op: 'delete', outcome });
  }
}
