import test from 'node:test';
import assert from 'node:assert/strict';
import { chooseRendererPixelRatio, shouldUseRendererAntialias } from '../src/renderer-quality.js';

test('caps high-DPI touch rendering to reduce mobile GPU pixel work', () => {
  assert.equal(chooseRendererPixelRatio({ devicePixelRatio: 3, isCoarsePointer: true }), 1.25);
});

test('uses a lower cap for low-memory devices and data-saving mode', () => {
  assert.equal(chooseRendererPixelRatio({ devicePixelRatio: 2, isCoarsePointer: true, deviceMemoryGb: 4 }), 1);
  assert.equal(chooseRendererPixelRatio({ devicePixelRatio: 2, saveData: true }), 1);
});

test('keeps the existing desktop cap and respects lower requested ratios', () => {
  assert.equal(chooseRendererPixelRatio({ devicePixelRatio: 2 }), 1.5);
  assert.equal(chooseRendererPixelRatio({ devicePixelRatio: 1.25 }), 1.25);
  assert.equal(chooseRendererPixelRatio({ devicePixelRatio: Number.NaN }), 1);
});

test('disables multisample antialiasing for touch, low-memory or data-saving profiles', () => {
  assert.equal(shouldUseRendererAntialias({ isCoarsePointer: true }), false);
  assert.equal(shouldUseRendererAntialias({ deviceMemoryGb: 4 }), false);
  assert.equal(shouldUseRendererAntialias({ saveData: true }), false);
  assert.equal(shouldUseRendererAntialias({ deviceMemoryGb: 8 }), true);
  assert.equal(shouldUseRendererAntialias({}), true);
});
