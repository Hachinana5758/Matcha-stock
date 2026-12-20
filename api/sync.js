import crypto from 'node:crypto';
import { get, put } from '@vercel/blob';
import { metric } from '@vercel/functions';

const MAX_BODY_BYTES = 1_800_000; // ~1.8 MB safety ceiling

function normalizeSyncCode(raw) {
  return String(raw || '')
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, '');
}

function vaultPathForCode(code) {
  const hash = crypto.createHash('sha256').update(`eve-matcha-v1:${code}`).digest('hex');
  return `vaults/${hash}.json`;
}

function jsonResp(data, status = 200) {
  return Response.json(data, {
    status,
    headers: {
      'Cache-Control': 'no-store, max-age=0'
    }
  });
}

async function readVault(pathname) {
  try {
    const res = await get(pathname, { access: 'private', useCache: false });
    if (!res || res.statusCode !== 200 || !res.stream) return null;
    const text = await new Response(res.stream).text();
    if (!text) return null;
    return JSON.parse(text);
  } catch (err) {
    const msg = String(err?.message || err || '');
    if (err?.status === 404 || /not\s*found|BlobNotFoundError/i.test(msg)) {
      return null;
    }
    throw err;
  }
}

export async function GET(request) {
  const startedAt = performance.now();
  let outcome = 'error';
  try {
    const code = normalizeSyncCode(request.headers.get('x-sync-code'));
    if (code.length < 10 || code.length > 64) {
      outcome = 'invalid';
      return jsonResp({ error: 'Invalid sync code (min 10 characters)' }, 400);
    }

    const vault = await readVault(vaultPathForCode(code));
    if (!vault) {
      outcome = 'not_found';
      return jsonResp({ found: false, revision: 0, updatedAt: null, payload: null }, 200);
    }

    outcome = 'success';
    return jsonResp({
      found: true,
      revision: Number(vault.revision) || 1,
      updatedAt: vault.updatedAt || null,
      payload: vault.payload || null
    }, 200);
  } catch (err) {
    outcome = 'error';
    return jsonResp({ error: 'Sync read failed', detail: String(err?.message || 'unknown') }, 500);
  } finally {
    metric('matcha.sync.read', 1, { outcome });
    metric('matcha.sync.latency_ms', Math.round(performance.now() - startedAt), { op: 'read', outcome });
  }
}

export async function POST(request) {
  const startedAt = performance.now();
  let outcome = 'error';
  try {
    const code = normalizeSyncCode(request.headers.get('x-sync-code'));
    if (code.length < 10 || code.length > 64) {
      outcome = 'invalid';
      return jsonResp({ error: 'Invalid sync code (min 10 characters)' }, 400);
    }

    const rawText = await request.text();
    if (rawText.length > MAX_BODY_BYTES) {
      outcome = 'too_large';
      return jsonResp({ error: 'Payload too large (max 1.8 MB)' }, 413);
    }

    let body;
    try {
      body = JSON.parse(rawText);
    } catch {
      outcome = 'invalid';
      return jsonResp({ error: 'Invalid JSON body' }, 400);
    }

    const payload = body?.payload;
    if (!payload || typeof payload !== 'object' || !Array.isArray(payload.inventory)) {
      outcome = 'invalid';
      return jsonResp({ error: 'Invalid matcha backup payload' }, 400);
    }

    const pathname = vaultPathForCode(code);
    const existing = await readVault(pathname);
    const prevRev = Number(existing?.revision) || 0;
    const baseRev = Number(body?.baseRevision) || 0;
    const force = Boolean(body?.force);

    if (existing && !force && prevRev > baseRev) {
      outcome = 'conflict';
      return jsonResp({
        conflict: true,
        revision: prevRev,
        updatedAt: existing.updatedAt || null,
        payload: existing.payload || null
      }, 409);
    }

    const nextRev = prevRev + 1;
    const updatedAt = new Date().toISOString();
    const record = {
      revision: nextRev,
      updatedAt,
      payload
    };

    await put(pathname, JSON.stringify(record), {
      access: 'private',
      allowOverwrite: true,
      addRandomSuffix: false,
      contentType: 'application/json'
    });

    outcome = 'success';
    return jsonResp({ ok: true, revision: nextRev, updatedAt }, 200);
  } catch (err) {
    outcome = 'error';
    return jsonResp({ error: 'Sync write failed', detail: String(err?.message || 'unknown') }, 500);
  } finally {
    metric('matcha.sync.write', 1, { outcome });
    metric('matcha.sync.latency_ms', Math.round(performance.now() - startedAt), { op: 'write', outcome });
  }
}
