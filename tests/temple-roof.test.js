import test from 'node:test';
import assert from 'node:assert/strict';
import { createTempleRoof } from '../src/temple-roof.js';

test('roof eaves meet the sanctuary wall tops', () => {
  const roof = createTempleRoof();
  const eave = roof.getObjectByName('temple-roof-eave');
  const surface = roof.children.find(child => child.geometry?.getAttribute('position'));

  assert.ok(eave);
  assert.ok(surface);
  const eaveCenter = roof.position.y + eave.position.y;
  const eaveTop = eaveCenter + eave.geometry.parameters.height / 2;
  assert.ok(eaveCenter < 4.9, `eave center must overlap the wall top: ${eaveCenter}`);
  assert.ok(eaveTop > 4.9, `eave beam must cover the wall top: ${eaveTop}`);

  const positions = surface.geometry.getAttribute('position');
  const wallLineHeights = [];
  for (let index = 0; index < positions.count; index++) {
    if (Math.abs(Math.abs(positions.getX(index)) - 7.2) < 0.001) wallLineHeights.push(roof.position.y + positions.getY(index));
  }
  assert.equal(wallLineHeights.length, 10);
  assert.ok(wallLineHeights.every(height => height <= 4.9), `roof/wall seam rises above wall: ${wallLineHeights}`);
});
