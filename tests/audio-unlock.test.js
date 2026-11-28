import test from 'node:test';
import assert from 'node:assert/strict';
import { resumeAudioContext } from '../src/audio-unlock.js';

test('resumes a suspended audio context from the user-gesture path', async () => {
  const calls = [];
  const context = { state: 'suspended', async resume() { calls.push('resume'); this.state = 'running'; } };
  assert.equal(await resumeAudioContext(context), true);
  assert.deepEqual(calls, ['resume']);
});

test('does not resume a running context and safely reports blocked audio', async () => {
  const running = { state: 'running', resume() { throw new Error('should not run'); } };
  const blocked = { state: 'suspended', async resume() { throw new Error('autoplay blocked'); } };
  assert.equal(await resumeAudioContext(running), false);
  assert.equal(await resumeAudioContext(blocked), false);
});
