import test from 'node:test';
import assert from 'node:assert/strict';
import { attachWebGLContextLifecycle } from '../src/renderer-lifecycle.js';

class FakeCanvas {
  #listeners = new Map();

  addEventListener(type, listener) {
    const listeners = this.#listeners.get(type) ?? new Set();
    listeners.add(listener);
    this.#listeners.set(type, listeners);
  }

  removeEventListener(type, listener) {
    this.#listeners.get(type)?.delete(listener);
  }

  dispatch(type, event = {}) {
    for (const listener of this.#listeners.get(type) ?? []) listener(event);
  }
}

test('lost WebGL context is made recoverable and pauses the renderer', () => {
  const canvas = new FakeCanvas();
  let prevented = false;
  let pauses = 0;
  attachWebGLContextLifecycle(canvas, {
    onLost: () => pauses++,
  });

  canvas.dispatch('webglcontextlost', { preventDefault: () => { prevented = true; } });

  assert.equal(prevented, true);
  assert.equal(pauses, 1);
});

test('restored WebGL context resumes the renderer', () => {
  const canvas = new FakeCanvas();
  let resumes = 0;
  attachWebGLContextLifecycle(canvas, {
    onRestored: () => resumes++,
  });

  canvas.dispatch('webglcontextrestored');

  assert.equal(resumes, 1);
});

test('cleanup removes both context listeners', () => {
  const canvas = new FakeCanvas();
  let calls = 0;
  const detach = attachWebGLContextLifecycle(canvas, {
    onLost: () => calls++,
    onRestored: () => calls++,
  });
  detach();

  canvas.dispatch('webglcontextlost', { preventDefault() {} });
  canvas.dispatch('webglcontextrestored');

  assert.equal(calls, 0);
});

test('rejects values that cannot manage renderer context events', () => {
  assert.throws(() => attachWebGLContextLifecycle(null), TypeError);
});
