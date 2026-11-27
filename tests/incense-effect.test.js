import test from 'node:test';
import assert from 'node:assert/strict';
import { createIncenseSmokeProfile, getSmokeEvictionCount, getSmokeParticleLimit, MAX_INCENSE_SMOKE_PARTICLES } from '../src/incense-effect.js';

test('incense smoke is visible to every room client with motion enabled', () => {
  const profile = createIncenseSmokeProfile(false);

  assert.equal(profile.length, 9);
  assert.ok(profile.every(particle => particle.animate));
  assert.ok(profile.every(particle => particle.scale >= 0.3 && particle.scale <= 1.1));
  assert.ok(profile[0].opacity > 0.6);
  assert.ok(profile.every((particle, index) => index === 0 || particle.phase > profile[index - 1].phase));
});

test('reduced motion keeps a clear, still incense plume', () => {
  const profile = createIncenseSmokeProfile(true);

  assert.equal(profile.length, 5);
  assert.ok(profile.every(particle => !particle.animate));
  assert.ok(profile.every(particle => particle.scale >= 0.52));
  assert.ok(profile.every(particle => particle.opacity >= 0.34));
  assert.ok(profile.every((particle, index) => index === 0 || particle.phase > profile[index - 1].phase));
});

test('incense smoke evicts only the oldest overflow to keep the scene bounded', () => {
  assert.equal(MAX_INCENSE_SMOKE_PARTICLES, 90);
  assert.equal(getSmokeEvictionCount(0, 9), 0);
  assert.equal(getSmokeEvictionCount(81, 9), 0);
  assert.equal(getSmokeEvictionCount(90, 9), 9);
  assert.equal(getSmokeEvictionCount(89, 5), 4);
  assert.throws(() => getSmokeEvictionCount(0, 91), RangeError);
});

test('incense smoke budget scales down for touch, low-memory and data-saving devices', () => {
  assert.equal(getSmokeParticleLimit(), 90);
  assert.equal(getSmokeParticleLimit({ isCoarsePointer: true }), 54);
  assert.equal(getSmokeParticleLimit({ deviceMemoryGb: 4 }), 36);
  assert.equal(getSmokeParticleLimit({ saveData: true }), 36);
  assert.equal(getSmokeEvictionCount(54, 9, getSmokeParticleLimit({ isCoarsePointer: true })), 9);
});
