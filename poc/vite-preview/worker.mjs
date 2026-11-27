import { validateEvent } from '../../src/telemetry/contract.js';
import { createEventIdDeduplicator } from './event-id-dedupe.mjs';

const TELEMETRY_PATH = '/api/telemetry';
const TELEMETRY_MAX_BYTES = 4096;
const CLIENT_ERROR_FIELDS = [
  'event_id', 'event_name', 'schema_version', 'occurred_at_utc', 'environment',
  'app_version', 'session_id', 'correlation_id', 'result', 'properties',
];
// Best-effort isolate cache of validated random event IDs only; it stores no request objects or payloads.
const recentEventIds = createEventIdDeduplicator();

function jsonResponse(status, body) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });
}

async function readBoundedJson(request) {
  const contentLength = request.headers.get('content-length');
  if (contentLength !== null) {
    if (!/^\d+$/.test(contentLength)) return { kind: 'invalid' };
    if (Number(contentLength) > TELEMETRY_MAX_BYTES) return { kind: 'too_large' };
  }
  if (!request.body) return { kind: 'invalid' };

  const reader = request.body.getReader();
  const chunks = [];
  let byteLength = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      byteLength += value.byteLength;
      if (byteLength > TELEMETRY_MAX_BYTES) {
        await reader.cancel();
        return { kind: 'too_large' };
      }
      chunks.push(value);
    }
  } catch {
    return { kind: 'invalid' };
  }

  const bytes = new Uint8Array(byteLength);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  try {
    return { kind: 'ok', value: JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes)) };
  } catch {
    return { kind: 'invalid' };
  }
}

function isClientErrorEvent(event) {
  if (!validateEvent(event) || event.event_name !== 'client_error' || event.result !== 'failure') return false;
  if (Object.keys(event).length !== CLIENT_ERROR_FIELDS.length || Object.keys(event).some(key => !CLIENT_ERROR_FIELDS.includes(key))) return false;
  const properties = event.properties;
  return Object.keys(properties).length === 2
    && Object.hasOwn(properties, 'error_code')
    && Object.hasOwn(properties, 'reference_id')
    && event.correlation_id === properties.reference_id;
}

async function receiveTelemetry(request, env) {
  if (env.TELEMETRY_ENABLED !== 'true') return jsonResponse(404, { error: 'not_found' });
  if (request.method !== 'POST') {
    return new Response(null, { status: 405, headers: { allow: 'POST', 'cache-control': 'no-store' } });
  }
  if (request.headers.get('origin') !== new URL(request.url).origin) return jsonResponse(403, { error: 'forbidden' });
  if (request.headers.get('content-type') !== 'application/json') return jsonResponse(415, { error: 'unsupported_media_type' });

  let rateLimit;
  try {
    if (typeof env.CLIENT_ERROR_LIMITER?.limit !== 'function') return jsonResponse(503, { error: 'collector_unavailable' });
    rateLimit = await env.CLIENT_ERROR_LIMITER.limit({ key: 'client-error' });
  } catch {
    return jsonResponse(503, { error: 'collector_unavailable' });
  }
  if (!rateLimit?.success) return jsonResponse(429, { error: 'rate_limited' });

  const parsed = await readBoundedJson(request);
  if (parsed.kind === 'too_large') return jsonResponse(413, { error: 'payload_too_large' });
  if (parsed.kind !== 'ok' || !isClientErrorEvent(parsed.value)) return jsonResponse(400, { error: 'invalid_event' });
  if (!recentEventIds.accept(parsed.value.event_id)) {
    return new Response(null, { status: 204, headers: { 'cache-control': 'no-store' } });
  }

  // Log only the allowlisted event, never request headers or client supplied text.
  console.log('[TTTemple] client_error', JSON.stringify(parsed.value));
  return new Response(null, { status: 204, headers: { 'cache-control': 'no-store' } });
}

// Limit the public prototype by Cloudflare's IP geolocation on every request.
export default {
  async fetch(request, env) {
    if (request.cf?.country !== 'VN') {
      return new Response('Bản thử chỉ dành cho kết nối có IP được xác định tại Việt Nam.', {
        status: 403,
        headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' },
      });
    }
    const url = new URL(request.url);
    if (url.pathname === TELEMETRY_PATH) return receiveTelemetry(request, env);
    return env.ASSETS.fetch(request);
  },
};
