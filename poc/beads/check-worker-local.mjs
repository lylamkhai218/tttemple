// Bounded D1 integration check. Hard-coded localhost and synthetic operation IDs only.
import assert from 'node:assert/strict';

const base = process.env.BEADS_URL || 'http://127.0.0.1:8797';
const origin = 'http://127.0.0.1:5173';
const endpoint = `${base}/api/beads`;

const forbidden = await fetch(endpoint, { headers: { Origin: 'https://untrusted.example' } });
assert.equal(forbidden.status, 403, 'foreign origins must be rejected');

const beforeResponse = await fetch(endpoint, { headers: { Origin: origin } });
assert.equal(beforeResponse.status, 200);
const before = await beforeResponse.json();

const operationId = `poc-bead-local-${crypto.randomUUID()}`;
async function record() {
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { Origin: origin, 'Content-Type': 'application/json' },
    body: JSON.stringify({ operationId }),
  });
  assert.equal(response.status, 200);
  return response.json();
}

const first = await record();
const replay = await record();
assert.equal(first.inserted, true);
assert.equal(replay.inserted, false);
assert.equal(first.total, before.total + 1);
assert.equal(replay.total, first.total);
assert.equal(replay.today, first.today);

const oversizedBody = new ReadableStream({
  start(controller) {
    controller.enqueue(new TextEncoder().encode(`{"operationId":"${'x'.repeat(300)}"}`));
    controller.close();
  },
});
const oversized = await fetch(endpoint, {
  method: 'POST',
  headers: { Origin: origin, 'Content-Type': 'application/json' },
  body: oversizedBody,
  duplex: 'half',
});
assert.equal(oversized.status, 400, 'streamed body over the byte limit must be rejected');
const afterInvalidResponse = await fetch(endpoint, { headers: { Origin: origin } });
assert.equal(afterInvalidResponse.status, 200);
const afterInvalid = await afterInvalidResponse.json();
assert.equal(afterInvalid.total, replay.total, 'invalid input must not write a bead');

console.log(JSON.stringify({
  environment: 'localhost-only',
  foreign_origin_rejected: true,
  one_bead_recorded: true,
  repeated_operation_id_not_counted: true,
  streamed_oversized_body_rejected_without_write: true,
  total_before: before.total,
  total_after: afterInvalid.total,
}));
