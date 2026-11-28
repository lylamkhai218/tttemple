// Local-only synthetic catalog. The static smoke key is deliberately not an auth design.
import { SyntheticAccountCatalog } from './account-catalog-do.mjs';

const SMOKE_ADMIN_CODE = 'local-demo-only';
const MAX_BODY_BYTES = 4096;

function json(value, status = 200) {
  return Response.json(value, { status, headers: { 'cache-control': 'no-store' } });
}

async function readBody(request) {
  const contentType = request.headers.get('content-type')?.split(';', 1)[0].trim().toLowerCase();
  if (contentType !== 'application/json') return null;
  const lengthHeader = request.headers.get('content-length');
  if (lengthHeader !== null) {
    const declaredLength = Number(lengthHeader);
    if (!Number.isSafeInteger(declaredLength) || declaredLength < 0 || declaredLength > MAX_BODY_BYTES) return null;
  }
  if (!request.body) return null;

  const reader = request.body.getReader();
  const decoder = new TextDecoder('utf-8', { fatal: true });
  const text = [];
  let totalBytes = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      totalBytes += value.byteLength;
      if (totalBytes > MAX_BODY_BYTES) {
        await reader.cancel();
        return null;
      }
      text.push(decoder.decode(value, { stream: true }));
    }
    text.push(decoder.decode());
    return JSON.parse(text.join(''));
  } catch {
    return null;
  } finally {
    reader.releaseLock();
  }
}

export { SyntheticAccountCatalog };

export default {
  async fetch(request, env) {
    if (env.POC_MODE !== '1') return new Response('Not found', { status: 404 });
    const url = new URL(request.url);
    if (!url.pathname.startsWith('/__smoke/')) return new Response('Not found', { status: 404 });
    if (request.headers.get('origin') !== env.POC_ORIGIN) return json({ ok: false, error: 'origin_rejected' }, 403);
    if (request.headers.get('x-poc-admin') !== SMOKE_ADMIN_CODE) return json({ ok: false, error: 'admin_rejected' }, 403);

    const catalogId = env.ACCOUNT_CATALOG.idFromName('synthetic-catalog-v1');
    const catalog = env.ACCOUNT_CATALOG.get(catalogId);
    if (request.method === 'GET' && url.pathname === '/__smoke/catalog/state') {
      return json({ ok: true, accounts: await catalog.listAccounts(), auditEvents: await catalog.listAuditEvents() });
    }
    if (request.method !== 'POST') return json({ ok: false, error: 'method_not_allowed' }, 405);
    const body = await readBody(request);
    if (!body || typeof body !== 'object' || Array.isArray(body)) return json({ ok: false, error: 'invalid_request' }, 400);

    if (url.pathname === '/__smoke/catalog/create') {
      return json(await catalog.createPlayer({
        actorAccountId: body.actorAccountId,
        username: body.username,
        companyId: body.companyId === undefined ? null : body.companyId,
        correlationId: body.correlationId,
      }));
    }
    if (url.pathname === '/__smoke/catalog/lock') {
      return json(await catalog.lockAccount({
        actorAccountId: body.actorAccountId,
        targetAccountId: body.targetAccountId,
        correlationId: body.correlationId,
      }));
    }
    if (url.pathname === '/__smoke/catalog/company') {
      return json(await catalog.changeCompany({
        actorAccountId: body.actorAccountId,
        targetAccountId: body.targetAccountId,
        companyId: body.companyId,
        correlationId: body.correlationId,
      }));
    }
    return new Response('Not found', { status: 404 });
  },
};
