import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../poc/vite-preview/worker.mjs';

function event(overrides = {}) {
  return {
    event_id: 'event-123',
    event_name: 'client_error',
    schema_version: 1,
    occurred_at_utc: '2026-11-27T00:00:00.000Z',
    environment: 'production',
    app_version: '0.1.0',
    session_id: 'session-123',
    correlation_id: 'ref1234567890',
    result: 'failure',
    properties: { error_code: 'LOAD_ERROR', reference_id: 'ref1234567890' },
    ...overrides,
  };
}

function makeRequest({ method = 'POST', url = 'https://pilot.example/api/telemetry', origin = 'https://pilot.example', type = 'application/json', body = JSON.stringify(event()), cfCountry = 'VN', headers = {} } = {}) {
  const request = new Request(url, {
    method,
    headers: { Origin: origin, 'Content-Type': type, ...headers },
    body: method === 'GET' ? undefined : body,
  });
  Object.defineProperty(request, 'cf', { value: { country: cfCountry } });
  return request;
}

function makeEnv({ enabled = 'true', limiter = { async limit() { return { success: true }; } } } = {}) {
  return {
    TELEMETRY_ENABLED: enabled,
    CLIENT_ERROR_LIMITER: limiter,
    ASSETS: { async fetch() { return new Response('asset'); } },
  };
}

test('collector is disabled by default and does not call its limiter', async () => {
  let calls = 0;
  const response = await worker.fetch(makeRequest(), makeEnv({ enabled: 'false', limiter: { async limit() { calls++; return { success: true }; } } }));
  assert.equal(response.status, 404);
  assert.equal(calls, 0);
});

test('collector accepts only same-origin allowlisted events and logs the structured event', async () => {
  const calls = [];
  const originalLog = console.log;
  const logs = [];
  console.log = (...args) => logs.push(args);
  try {
    const response = await worker.fetch(makeRequest(), makeEnv({ limiter: { async limit(input) { calls.push(input); return { success: true }; } } }));
    assert.equal(response.status, 204);
    assert.deepEqual(calls, [{ key: 'client-error' }]);
    assert.equal(logs.length, 1);
    assert.equal(logs[0][0], '[TTTemple] client_error');
    assert.deepEqual(JSON.parse(logs[0][1]), event());
  } finally {
    console.log = originalLog;
  }
});

test('collector acknowledges a duplicate event ID without writing a duplicate log', async () => {
  const originalLog = console.log;
  const logs = [];
  console.log = (...args) => logs.push(args);
  try {
    const duplicateEvent = event({ event_id: 'event-duplicate-test' });
    const request = () => makeRequest({ body: JSON.stringify(duplicateEvent) });
    assert.equal((await worker.fetch(request(), makeEnv())).status, 204);
    assert.equal((await worker.fetch(request(), makeEnv())).status, 204);
    assert.equal(logs.length, 1);
    assert.deepEqual(JSON.parse(logs[0][1]), duplicateEvent);
  } finally {
    console.log = originalLog;
  }
});

test('invalid telemetry does not reserve its event ID before a valid retry', async () => {
  const originalLog = console.log;
  const logs = [];
  console.log = (...args) => logs.push(args);
  try {
    const retryableEvent = event({ event_id: 'event-invalid-then-valid' });
    const invalid = await worker.fetch(makeRequest({
      body: JSON.stringify({ ...retryableEvent, extra: 'not-allowlisted' }),
    }), makeEnv());
    const valid = await worker.fetch(makeRequest({ body: JSON.stringify(retryableEvent) }), makeEnv());

    assert.equal(invalid.status, 400);
    assert.equal(valid.status, 204);
    assert.equal(logs.length, 1);
  } finally {
    console.log = originalLog;
  }
});

test('collector rejects other origins, media types, country and methods', async () => {
  assert.equal((await worker.fetch(makeRequest({ origin: 'https://untrusted.example' }), makeEnv())).status, 403);
  assert.equal((await worker.fetch(makeRequest({ type: 'application/json; charset=utf-8' }), makeEnv())).status, 415);
  assert.equal((await worker.fetch(makeRequest({ cfCountry: 'US' }), makeEnv())).status, 403);
  assert.equal((await worker.fetch(makeRequest({ method: 'GET' }), makeEnv())).status, 405);
});

test('collector rejects oversized and extra-field payloads before logging', async () => {
  const originalLog = console.log;
  let logCount = 0;
  console.log = () => { logCount++; };
  try {
    const oversized = await worker.fetch(makeRequest({ body: 'x'.repeat(4097), headers: { 'Content-Length': '4097' } }), makeEnv());
    assert.equal(oversized.status, 413);
    const unapproved = await worker.fetch(makeRequest({ body: JSON.stringify({ ...event(), username: 'must-not-log' }) }), makeEnv());
    assert.equal(unapproved.status, 400);
    assert.equal(logCount, 0);
  } finally {
    console.log = originalLog;
  }
});

test('collector handles a denied or unavailable rate limiter', async () => {
  assert.equal((await worker.fetch(makeRequest(), makeEnv({ limiter: { async limit() { return { success: false }; } } }))).status, 429);
  assert.equal((await worker.fetch(makeRequest(), makeEnv({ limiter: { async limit() { throw new Error('synthetic'); } } }))).status, 503);
  assert.equal((await worker.fetch(makeRequest(), makeEnv({ limiter: null }))).status, 503);
});
