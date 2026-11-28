import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_PLAYER_KIND, normalizePlayerKind } from '../poc/multiplayer/player-kind.mjs';

test('accepts the two supported character kinds and defaults new room players to sư thầy', () => {
  assert.equal(DEFAULT_PLAYER_KIND, 'thay');
  assert.equal(normalizePlayerKind('thay'), 'thay');
  assert.equal(normalizePlayerKind('co'), 'co');
});

test('rejects unsupported character kinds instead of trusting arbitrary profile data', () => {
  assert.equal(normalizePlayerKind('admin'), null);
  assert.equal(normalizePlayerKind(null), null);
});
