import { recordWithRetry } from '../poc/beads/retry-local.mjs';

const ENDPOINT = 'http://127.0.0.1:8797/api/beads';
const PENDING_PREFIX = 'tttemple:poc-bead-pending:';
const RECOVERY_CURSOR_KEY = `${PENDING_PREFIX}recovery-cursor`;
const MAX_PENDING_RECOVERY = 10;
const OPERATION_ID = /^[a-z0-9-]{1,80}$/u;

function getLocalStorage() {
  try { return globalThis.localStorage; } catch { return null; }
}

async function request(fetchImpl, method, body) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const response = await fetchImpl(ENDPOINT, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });
    let data;
    try { data = await response.json(); } catch { data = null; }
    if (!response.ok) throw Object.assign(new Error(data?.error || 'Local bead request failed'), { code: 'HTTP_ERROR' });
    if (!data || !Number.isSafeInteger(data.total) || !Number.isSafeInteger(data.today)) throw Object.assign(new Error('Invalid local bead response'), { code: 'HTTP_ERROR' });
    return data;
  } catch (error) {
    if (error?.code) throw error;
    throw Object.assign(new Error('Local bead request timed out'), { code: 'SYNTHETIC_TIMEOUT' });
  } finally { clearTimeout(timer); }
}

export function createLocalBeadStore({ storage = getLocalStorage(), fetchImpl = globalThis.fetch } = {}) {

  function pendingKey(operationId) { return `${PENDING_PREFIX}${operationId}`; }

  function removePending(key, operationId) {
    if (!storage) return;
    try {
      if (storage.getItem(key) === operationId) storage.removeItem(key);
    } catch { /* Browser storage can be unavailable or full. */ }
  }

  async function send(operationId, maxAttempts = 3) {
    return recordWithRetry(id => request(fetchImpl, 'POST', { operationId: id }), operationId, maxAttempts);
  }

  return {
    count() { return request(fetchImpl, 'GET'); },
    async record(operationId) {
      if (typeof operationId !== 'string' || !OPERATION_ID.test(operationId)) throw new Error('Invalid operation');
      const key = pendingKey(operationId);
      try { storage?.setItem(key, operationId); } catch { /* Keep in-memory retry behavior when persistence is unavailable. */ }
      const result = await send(operationId);
      removePending(key, operationId);
      return result;
    },
    async recoverPending() {
      if (!storage) return { settled: 0, unresolved: 0 };
      let entries = [];
      let cursor = null;
      try {
        cursor = storage.getItem(RECOVERY_CURSOR_KEY);
        for (let index = 0; index < storage.length; index += 1) {
          const key = storage.key(index);
          if (!key?.startsWith(PENDING_PREFIX) || key === RECOVERY_CURSOR_KEY) continue;
          const operationId = storage.getItem(key);
          if (!operationId || !OPERATION_ID.test(operationId)) {
            storage.removeItem(key);
            index -= 1;
            continue;
          }
          entries.push({ key, operationId });
        }
      } catch { return { settled: 0, unresolved: 0 }; }

      if (entries.length === 0) {
        try { storage.removeItem(RECOVERY_CURSOR_KEY); } catch { /* Cursor is only a fairness hint. */ }
        return { settled: 0, unresolved: 0 };
      }
      const cursorIndex = entries.findIndex(({ operationId }) => operationId === cursor);
      const orderedEntries = cursorIndex > 0
        ? [...entries.slice(cursorIndex), ...entries.slice(0, cursorIndex)]
        : entries;
      const pending = orderedEntries.slice(0, MAX_PENDING_RECOVERY);
      try {
        if (orderedEntries.length > pending.length) storage.setItem(RECOVERY_CURSOR_KEY, orderedEntries[pending.length].operationId);
        else storage.removeItem(RECOVERY_CURSOR_KEY);
      } catch { /* Recovery still works if the optional fairness cursor cannot be stored. */ }
      const results = await Promise.all(pending.map(async ({ key, operationId }) => {
        try {
          await send(operationId, 1);
          removePending(key, operationId);
          return true;
        } catch { return false; }
      }));
      const settled = results.filter(Boolean).length;
      return { settled, unresolved: entries.length - settled };
    },
  };
}
