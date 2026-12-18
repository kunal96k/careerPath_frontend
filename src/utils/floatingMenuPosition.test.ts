import assert from 'node:assert/strict';
import test from 'node:test';
import { computeFloatingMenuPosition } from './floatingMenuPosition';

test('computeFloatingMenuPosition opens downward and aligns right edge when ample space exists', () => {
  const pos = computeFloatingMenuPosition(
    { top: 180, bottom: 208, left: 1120, right: 1148 },
    { width: 208, height: 151 },
    { width: 1280, height: 800 }
  );

  assert.equal(pos.placement, 'bottom');
  assert.equal(pos.top, 214);
  assert.equal(pos.left, 940);
  assert.ok(pos.maxHeight >= 151);
});

test('computeFloatingMenuPosition flips upward when trigger is near bottom of viewport', () => {
  const pos = computeFloatingMenuPosition(
    { top: 690, bottom: 718, left: 1120, right: 1148 },
    { width: 208, height: 220 },
    { width: 1280, height: 760 }
  );

  assert.equal(pos.placement, 'top');
  assert.equal(pos.top, 464);
  assert.equal(pos.left, 940);
});

test('computeFloatingMenuPosition clamps left and top within viewport bounds', () => {
  const pos = computeFloatingMenuPosition(
    { top: 100, bottom: 128, left: 20, right: 48 },
    { width: 208, height: 180 },
    { width: 360, height: 640 }
  );

  assert.equal(pos.left, 12);
  assert.equal(pos.top, 134);
});

test('computeFloatingMenuPosition caps maxHeight cleanly on short viewports', () => {
  const pos = computeFloatingMenuPosition(
    { top: 140, bottom: 168, left: 800, right: 828 },
    { width: 208, height: 420 },
    { width: 1280, height: 340 }
  );

  assert.equal(pos.placement, 'bottom');
  assert.equal(pos.maxHeight, 154);
  assert.ok(pos.top >= 12);
  assert.ok(pos.top + Math.min(420, pos.maxHeight) <= 340 - 12);
});
