import test from 'node:test';
import assert from 'node:assert/strict';
import { createTempleRoof } from '../src/temple-roof.js';

test('roof eaves meet the sanctuary wall tops', () => {
  const roof = createTempleRoof();
  const eave = roof.getObjectByName('temple-roof-eave');

  assert.ok(eave);
  assert.equal(roof.position.y + eave.position.y, 4.9);
  assert.ok(roof.position.y + eave.position.y - eave.geometry.parameters.height / 2 < 4.9);
});
