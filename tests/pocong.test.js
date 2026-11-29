import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  GRACE_MS,
  APPROACH_MS,
  RETREAT_MS,
  createPocong,
  resetPocong,
  advance,
  setDirection,
  directionFor,
  quantize,
  hopPose,
  HOPS,
  AIR_FRACTION,
} from '../src/js/pocong.js';

const near = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) < eps, `${a} != ${b}`);

test('retreat is faster than approach', () => {
  assert.ok(RETREAT_MS < APPROACH_MS);
});

test('nothing happens during the grace period', () => {
  let m = setDirection(createPocong(0), 'approach', 0);
  m = advance(m, GRACE_MS - 1);
  assert.equal(m.proximity, 0);
});

test('approach rises linearly after the grace period', () => {
  let m = setDirection(createPocong(0), 'approach', 0);
  m = advance(m, GRACE_MS + APPROACH_MS / 2);
  near(m.proximity, 0.5);
});

test('arrival latches at 1 with the exact arrival time', () => {
  let m = setDirection(createPocong(0), 'approach', 0);
  m = advance(m, 10 * 60_000); // one huge step, like a throttled hidden tab
  assert.equal(m.proximity, 1);
  assert.equal(m.arrived, true);
  assert.equal(m.arrivedAt, GRACE_MS + APPROACH_MS);
  // later events cannot undo it
  m = setDirection(m, 'retreat', 11 * 60_000);
  assert.equal(m.proximity, 1);
  assert.equal(m.direction, 'approach');
});

test('returning before arrival retreats, faster, never below 0', () => {
  let m = setDirection(createPocong(0), 'approach', 0);
  m = setDirection(m, 'retreat', GRACE_MS + APPROACH_MS / 2); // at 0.5
  m = advance(m, GRACE_MS + APPROACH_MS / 2 + RETREAT_MS / 4);
  near(m.proximity, 0.25);
  m = advance(m, 10 * 60_000);
  assert.equal(m.proximity, 0);
});

test('a brief leave inside the grace period has no effect', () => {
  let m = setDirection(createPocong(0), 'approach', 0);
  m = setDirection(m, 'retreat', 1_000);
  m = advance(m, 5_000);
  assert.equal(m.proximity, 0);
});

test('each new leave gets a fresh grace period', () => {
  let m = setDirection(createPocong(0), 'approach', 0);
  m = setDirection(m, 'retreat', 1_500); // used 1.5 s of grace
  m = setDirection(m, 'approach', 2_000); // new leave
  m = advance(m, 2_000 + GRACE_MS - 1);
  assert.equal(m.proximity, 0);
});

test('hold freezes proximity; resuming while away does not re-grant grace', () => {
  let m = setDirection(createPocong(0), 'approach', 0);
  m = setDirection(m, 'hold', GRACE_MS + APPROACH_MS / 2);
  const frozen = m.proximity;
  m = advance(m, 5 * 60_000);
  assert.equal(m.proximity, frozen);
  m = setDirection(m, 'approach', 5 * 60_000);
  m = advance(m, 5 * 60_000 + APPROACH_MS / 2);
  near(m.proximity, 1); // 0.5 + 0.5, no extra grace
});

test('reset returns to the resting position and clears arrival', () => {
  let m = advance(setDirection(createPocong(0), 'approach', 0), 99 * 60_000);
  assert.equal(m.arrived, true);
  m = resetPocong(100);
  assert.equal(m.proximity, 0);
  assert.equal(m.arrived, false);
});

test('directionFor: approach only for a running focus while away', () => {
  const focusRunning = { phase: 'focus', status: 'running' };
  assert.equal(directionFor(focusRunning, true), 'approach');
  assert.equal(directionFor(focusRunning, false), 'retreat');
  assert.equal(directionFor({ phase: 'focus', status: 'paused' }, true), 'hold');
  assert.equal(directionFor({ phase: 'focus', status: 'stopped' }, true), 'retreat');
  assert.equal(directionFor({ phase: 'shortBreak', status: 'running' }, true), 'retreat');
  assert.equal(directionFor({ phase: 'longBreak', status: 'running' }, true), 'retreat');
  assert.equal(directionFor({ phase: 'focus', status: 'disturbed' }, false), 'hold');
});

test('quantize snaps to coarse steps', () => {
  assert.equal(quantize(0), 0);
  assert.equal(quantize(0.3), 0.25);
  assert.equal(quantize(0.9), 1);
});

test('hopPose: endpoints are exact and have no lift', () => {
  assert.deepEqual(hopPose(0), { position: 0, lift: 0 });
  assert.deepEqual(hopPose(1), { position: 1, lift: 0 });
  assert.deepEqual(hopPose(-0.2), { position: 0, lift: 0 });
});

test('hopPose: position never goes backwards as proximity rises, and stays within 0..1', () => {
  let last = 0;
  for (let i = 0; i <= 2000; i++) {
    const { position, lift } = hopPose(i / 2000);
    assert.ok(position >= last - 1e-12, `regressed at ${i}`);
    assert.ok(position >= 0 && position <= 1);
    assert.ok(lift >= 0 && lift <= 1);
    last = position;
  }
});

test('hopPose: it holds still between leaps', () => {
  // just after a leap ends, within the same step, position is constant and lift is 0
  const stepStart = 3 / HOPS;
  const a = hopPose(stepStart + (AIR_FRACTION + 0.1) / HOPS);
  const b = hopPose(stepStart + 0.95 / HOPS);
  assert.equal(a.position, b.position);
  assert.ok(Math.abs(a.position - 4 / HOPS) < 1e-9);
  assert.ok(a.lift < 1e-9 && b.lift < 1e-9);
});

test('hopPose: it lifts mid-leap and lands exactly on the next step', () => {
  const mid = hopPose((2 + AIR_FRACTION / 2) / HOPS);
  assert.ok(mid.lift > 0.99);
  assert.ok(mid.position > 2 / HOPS && mid.position < 3 / HOPS);
  const landed = hopPose((2 + AIR_FRACTION) / HOPS);
  assert.ok(Math.abs(landed.position - 3 / HOPS) < 1e-9);
});

test('hopPose: it makes HOPS leaps from 0 to 1', () => {
  let leaps = 0;
  let wasAir = false;
  for (let i = 1; i < 10000; i++) {
    const air = hopPose(i / 10000).lift > 0.001;
    if (air && !wasAir) leaps++;
    wasAir = air;
  }
  assert.equal(leaps, HOPS);
});
