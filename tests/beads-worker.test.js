import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../poc/beads/worker-local.mjs';

const ALLOWED_ORIGIN = 'http://127.0.0.1:5173';

function createDb() {
  let calls = 0;
  return {
    get calls() { return calls; },
    prepare() {
      calls++;
      return { async run() { return {}; } };
    },
  };
}

test('rejects an oversized streamed bead request before touching D1', async () => {
  const db = createDb();
  const body = new ReadableStream({
    start(controller) {
      controller.enqueue(new TextEncoder().encode(`{"operationId":"${'x'.repeat(300)}"}`));
      controller.close();
    },
  });
  const response = await worker.fetch(new Request('http://local.test/api/beads', {
    method: 'POST',
    headers: { Origin: ALLOWED_ORIGIN, 'Content-Type': 'application/json' },
    body,
    duplex: 'half',
  }), { DB: db });

  assert.equal(response.status, 400);
  assert.equal(db.calls, 0);
});

test('rejects a non-JSON bead request before touching D1', async () => {
  const db = createDb();
  const response = await worker.fetch(new Request('http://local.test/api/beads', {
    method: 'POST',
    headers: { Origin: ALLOWED_ORIGIN, 'Content-Type': 'text/plain' },
    body: '{"operationId":"synthetic"}',
  }), { DB: db });

  assert.equal(response.status, 400);
  assert.equal(db.calls, 0);
});

test('does not misreport a D1 initialization failure as invalid client input', async () => {
  const request = new Request('http://local.test/api/beads', {
    method: 'POST',
    headers: { Origin: ALLOWED_ORIGIN, 'Content-Type': 'application/json' },
    body: JSON.stringify({ operationId: 'synthetic-operation' }),
  });
  const DB = { prepare() { return { async run() { throw new Error('d1_unavailable'); } }; } };

  await assert.rejects(worker.fetch(request, { DB }), /d1_unavailable/);
});
