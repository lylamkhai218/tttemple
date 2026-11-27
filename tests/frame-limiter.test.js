import test from 'node:test';
import assert from 'node:assert/strict';
import { createFrameLimiter } from '../src/renderer-quality.js';

test('limits render work to about 60 frames per second across common refresh rates', () => {
  for (const refreshRate of [60, 90, 120, 144]) {
    const limiter = createFrameLimiter(60);
    let renders = 0;
    for (let frame = 0; frame <= refreshRate; frame++) {
      if (limiter.shouldRender(frame * 1000 / refreshRate)) renders++;
    }
    assert.ok(renders >= 59 && renders <= 62, `${refreshRate} Hz produced ${renders} renders`);
  }
});

test('renders immediately after a restart and drops invalid timestamps', () => {
  const limiter = createFrameLimiter(60);
  assert.equal(limiter.shouldRender(0), true);
  assert.equal(limiter.shouldRender(Number.NaN), false);
  assert.equal(limiter.shouldRender(8), false);
  limiter.reset();
  assert.equal(limiter.shouldRender(5000), true);
  assert.equal(limiter.shouldRender(5017), true);
});

test('rejects a non-positive or non-finite frame limit', () => {
  assert.throws(() => createFrameLimiter(0), RangeError);
  assert.throws(() => createFrameLimiter(Number.POSITIVE_INFINITY), RangeError);
});
