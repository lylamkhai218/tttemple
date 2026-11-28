import test from 'node:test';
import assert from 'node:assert/strict';
import { validateRitual } from '../poc/multiplayer/ritual-rules.mjs';

test('ritual requests require a supported station, proximity and per-player cooldown', () => {
  assert.equal(validateRitual({ x: -4, z: 2 }, 'bell', undefined, 5000), null);
  assert.equal(validateRitual({ x: -4, z: 8 }, 'bell', undefined, 5000), 'too_far');
  assert.equal(validateRitual({ x: -4, z: 2 }, '__proto__', undefined, 5000), 'invalid');
  assert.equal(validateRitual({ x: -4, z: 2 }, 'bell', 4500, 5000), 'rate_limited');
  assert.equal(validateRitual({ x: -4, z: 2 }, 'bell', undefined, 4900), null);
  assert.equal(validateRitual({ x: -2.5, z: 0 }, 'incense', undefined, 5000), null);
  assert.equal(validateRitual({ x: 4, z: 2 }, 'fish', undefined, 5000), null);
});

test('different players may perform the same ritual at the same time', () => {
  const playerA = { x: -2.5, z: 0, lastRitualAt: undefined };
  const playerB = { x: -2.5, z: 0, lastRitualAt: undefined };
  assert.equal(validateRitual(playerA, 'incense', playerA.lastRitualAt, 5000), null);
  assert.equal(validateRitual(playerB, 'incense', playerB.lastRitualAt, 5000), null);
});
