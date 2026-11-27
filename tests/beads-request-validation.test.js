import test from 'node:test';
import assert from 'node:assert/strict';
import { readBoundedJson } from '../poc/beads/request-validation.mjs';

function streamRequest(bytes, headers = {}) {
  return new Request('https://local.example/api/beads', {
    method: 'POST',
    headers,
    body: new ReadableStream({
      start(controller) {
        controller.enqueue(bytes);
        controller.close();
      },
    }),
    duplex: 'half',
  });
}

test('reads bounded application/json including its charset parameter', async () => {
  const request = new Request('https://local.example/api/beads', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ operationId: 'synthetic-op' }),
  });
  assert.deepEqual(await readBoundedJson(request, 64), { operationId: 'synthetic-op' });
});

test('rejects streamed content above the byte limit when Content-Length is absent', async () => {
  const request = streamRequest(new TextEncoder().encode('{"operationId":"' + 'x'.repeat(40) + '"}'), {
    'Content-Type': 'application/json',
  });
  await assert.rejects(readBoundedJson(request, 32), /invalid_request/);
});

test('rejects a declared oversized body before reading it', async () => {
  const request = streamRequest(new TextEncoder().encode('{"ok":true}'), {
    'Content-Type': 'application/json',
    'Content-Length': '100',
  });
  await assert.rejects(readBoundedJson(request, 32), /invalid_request/);
});

test('rejects unexpected media types, malformed UTF-8 and malformed JSON', async () => {
  const mediaTypeRequest = streamRequest(new TextEncoder().encode('{}'), { 'Content-Type': 'text/plain' });
  const invalidUtf8Request = streamRequest(new Uint8Array([0xc3, 0x28]), { 'Content-Type': 'application/json' });
  const invalidJsonRequest = streamRequest(new TextEncoder().encode('{'), { 'Content-Type': 'application/json' });
  await assert.rejects(readBoundedJson(mediaTypeRequest, 32), /invalid_request/);
  await assert.rejects(readBoundedJson(invalidUtf8Request, 32), /encoded data/);
  await assert.rejects(readBoundedJson(invalidJsonRequest, 32), SyntaxError);
});
