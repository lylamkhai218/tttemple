import test from 'node:test';
import assert from 'node:assert/strict';
import { createEventIdDeduplicator } from '../poc/vite-preview/event-id-dedupe.mjs';

test('deduplicator accepts first delivery and expires IDs after its retention window', () => {
  let currentTime = 1000;
  const dedupe = createEventIdDeduplicator({ retentionMs: 100, now: () => currentTime });

  assert.equal(dedupe.accept('event-a'), true);
  assert.equal(dedupe.accept('event-a'), false);
  currentTime += 100;
  assert.equal(dedupe.accept('event-a'), true);
});

test('deduplicator stays bounded and evicts the oldest live ID at capacity', () => {
  const dedupe = createEventIdDeduplicator({ maxEntries: 2, retentionMs: 1000, now: () => 500 });

  assert.equal(dedupe.accept('event-a'), true);
  assert.equal(dedupe.accept('event-b'), true);
  assert.equal(dedupe.accept('event-c'), true);
  assert.equal(dedupe.accept('event-a'), true);
});

test('deduplicator rejects unsafe configuration and event IDs', () => {
  assert.throws(() => createEventIdDeduplicator({ maxEntries: 0 }), /capacity/);
  assert.throws(() => createEventIdDeduplicator({ retentionMs: Number.POSITIVE_INFINITY }), /retention/);
  const dedupe = createEventIdDeduplicator();
  assert.throws(() => dedupe.accept(''), /non-empty/);
  assert.throws(() => createEventIdDeduplicator({ now: () => Number.NaN }).accept('event-a'), /finite timestamp/);
});
