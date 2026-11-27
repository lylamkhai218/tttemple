import test from 'node:test';
import assert from 'node:assert/strict';
import { readLocalLoadProfile } from '../poc/multiplayer/load-profile.mjs';

test('uses the bounded 20-client, 5-round local smoke defaults', () => {
  assert.deepEqual(readLocalLoadProfile({}), { clients: 20, rounds: 5 });
});

test('allows a bounded longer load profile without exceeding room capacity', () => {
  assert.deepEqual(readLocalLoadProfile({ LOAD_CLIENTS: '20', LOAD_ROUNDS: '20' }), { clients: 20, rounds: 20 });
});

test('rejects invalid values and profiles above the documented local bounds', () => {
  for (const profile of [
    { LOAD_CLIENTS: '1' },
    { LOAD_CLIENTS: '21' },
    { LOAD_ROUNDS: '0' },
    { LOAD_ROUNDS: '51' },
    { LOAD_ROUNDS: '5.5' },
  ]) assert.throws(() => readLocalLoadProfile(profile), RangeError);
});
