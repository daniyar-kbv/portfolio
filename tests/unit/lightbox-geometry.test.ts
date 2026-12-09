import assert from 'node:assert/strict';
import { test } from 'node:test';
import { clampPanOffset, nextZoomScale } from '../../src/scripts/project-media/lightbox-geometry';

test('zoom steps stay between 1× and 4× and retain two-decimal precision', () => {
  assert.equal(nextZoomScale(1, 0.25), 1.25);
  assert.equal(nextZoomScale(1.25, -0.25), 1);
  assert.equal(nextZoomScale(1, -0.25), 1);
  assert.equal(nextZoomScale(4, 0.25), 4);
  assert.equal(nextZoomScale(1.23, 0.124), 1.35);
});

test('pan stays within half the extra image extent on each axis', () => {
  assert.equal(clampPanOffset(40, 200, 2), 40);
  assert.equal(clampPanOffset(110, 200, 2), 100);
  assert.equal(clampPanOffset(-110, 80, 2), -40);
  assert.equal(clampPanOffset(40, 200, 1.25), 25);
  assert.equal(Math.abs(clampPanOffset(-40, 200, 1)), 0);
});
