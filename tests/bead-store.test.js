import test from 'node:test';
import assert from 'node:assert/strict';
import { createLocalBeadStore } from '../src/beads-local.js';

const PREFIX = 'tttemple:poc-bead-pending:';
const keyFor = operationId => `${PREFIX}${operationId}`;

class MemoryStorage {
  #values = new Map();
  get length() { return this.#values.size; }
  key(index) { return [...this.#values.keys()][index] ?? null; }
  getItem(key) { return this.#values.get(key) ?? null; }
  setItem(key, value) { this.#values.set(String(key), String(value)); }
  removeItem(key) { this.#values.delete(String(key)); }
  entries() { return [...this.#values.entries()]; }
}

function success(total = 1) {
  return { ok: true, async json() { return { total, today: total }; } };
}

test('record stores before sending, retries the same ID, then clears only after confirmation', async () => {
  const storage = new MemoryStorage();
  const requests = [];
  const store = createLocalBeadStore({
    storage,
    async fetchImpl(url, options) {
      const body = JSON.parse(options.body);
      requests.push({ url, method: options.method, operationId: body.operationId });
      assert.equal(storage.getItem(keyFor(body.operationId)), body.operationId);
      if (requests.length === 1) throw new TypeError('temporary network failure');
      return success();
    },
  });

  const result = await store.record('operation-1');

  assert.deepEqual(result, { total: 1, today: 1 });
  assert.equal(requests.length, 2);
  assert.equal(requests[0].method, 'POST');
  assert.equal(requests[0].url, 'http://127.0.0.1:8797/api/beads');
  assert.deepEqual(requests.map(item => item.operationId), ['operation-1', 'operation-1']);
  assert.equal(storage.getItem(keyFor('operation-1')), null);
});

test('recovery removes malformed records, settles confirmed IDs, and retains unresolved IDs', async () => {
  const storage = new MemoryStorage();
  storage.setItem(keyFor('confirmed-1'), 'confirmed-1');
  storage.setItem(keyFor('unresolved-1'), 'unresolved-1');
  storage.setItem(keyFor('corrupt-1'), '../not-an-operation');
  const sent = [];
  const store = createLocalBeadStore({
    storage,
    async fetchImpl(_url, options) {
      const { operationId } = JSON.parse(options.body);
      sent.push(operationId);
      if (operationId === 'confirmed-1') return success(2);
      throw new TypeError('network still unavailable');
    },
  });

  const result = await store.recoverPending();

  assert.deepEqual(result, { settled: 1, unresolved: 1 });
  assert.deepEqual(sent.sort(), ['confirmed-1', 'unresolved-1']);
  assert.equal(storage.getItem(keyFor('confirmed-1')), null);
  assert.equal(storage.getItem(keyFor('unresolved-1')), 'unresolved-1');
  assert.equal(storage.getItem(keyFor('corrupt-1')), null);
});

test('recovery rotates batches so pending IDs after the limit are not starved', async () => {
  const storage = new MemoryStorage();
  const operationIds = Array.from({ length: 11 }, (_, index) => `pending-${String(index).padStart(2, '0')}`);
  for (const operationId of operationIds) storage.setItem(keyFor(operationId), operationId);
  const attempted = [];
  const makeStore = () => createLocalBeadStore({
    storage,
    async fetchImpl(_url, options) {
      attempted.push(JSON.parse(options.body).operationId);
      throw new TypeError('network unavailable');
    },
  });

  const first = await makeStore().recoverPending();
  const second = await makeStore().recoverPending();

  assert.deepEqual(first, { settled: 0, unresolved: 11 });
  assert.deepEqual(second, { settled: 0, unresolved: 11 });
  assert.equal(attempted.length, 20);
  assert.equal(new Set(attempted.slice(0, 10)).size, 10);
  assert.ok(attempted.slice(0, 10).includes(operationIds[0]));
  assert.ok(attempted.slice(10).includes(operationIds[10]));
  assert.equal(storage.getItem(`${PREFIX}recovery-cursor`), operationIds[9]);
  assert.equal(storage.length, 12);
});

test('recovery cursor is removed when every pending ID fits in one batch', async () => {
  const storage = new MemoryStorage();
  storage.setItem(keyFor('pending-1'), 'pending-1');
  storage.setItem(`${PREFIX}recovery-cursor`, 'pending-1');
  const store = createLocalBeadStore({ storage, async fetchImpl() { return success(); } });

  assert.deepEqual(await store.recoverPending(), { settled: 1, unresolved: 0 });
  assert.equal(storage.length, 0);
});
