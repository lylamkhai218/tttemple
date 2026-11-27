import test from 'node:test';
import assert from 'node:assert/strict';
import { FIRST_PERSON_STRIKE_MS, getFirstPersonMalletPose, getStrikeSwing } from '../src/ritual-animation.js';

test('first-person strike stays visible long enough and swings through a clear arc', () => {
  const startedAt = 1000;
  const endsAt = startedAt + FIRST_PERSON_STRIKE_MS;

  assert.equal(FIRST_PERSON_STRIKE_MS, 900);
  assert.equal(getStrikeSwing(startedAt, endsAt), 0);
  assert.equal(getStrikeSwing(startedAt + FIRST_PERSON_STRIKE_MS / 2, endsAt), 1);
  assert.ok(getStrikeSwing(endsAt - 1, endsAt) > 0);
  assert.equal(getStrikeSwing(endsAt, endsAt), 0);

  const ready = getFirstPersonMalletPose(0);
  const impact = getFirstPersonMalletPose(1);
  assert.ok(impact.rotationZ - ready.rotationZ > 1.5);
  assert.ok(impact.y < ready.y);
  assert.ok(impact.x > ready.x);
});

test('reduced motion keeps a steady first-person mallet pose', () => {
  assert.equal(getStrikeSwing(1450, 1900, true), 0);
  assert.deepEqual(getFirstPersonMalletPose(getStrikeSwing(1450, 1900, true)), {
    x: 0.45,
    y: -0.45,
    rotationZ: -0.48,
  });
});
