import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_DURATIONS as D,
  createState,
  start,
  pause,
  resume,
  reset,
  tick,
  markDisturbed,
  applyDurations,
  formatTime,
  cycleProgress,
  CYCLE_SLOTS,
  formatDuration,
} from '../src/js/timer.js';

const MIN = 60_000;

// Runs one focus to completion starting at `t`, returns state and the new time.
function completeFocus(s, t) {
  s = start(s, D, t);
  t += 25 * MIN;
  return [tick(s, D, t), t];
}

test('defaults are 25/5/15 and initial state is stopped focus', () => {
  const s = createState();
  assert.deepEqual(D, { focus: 25, shortBreak: 5, longBreak: 15 });
  assert.equal(s.phase, 'focus');
  assert.equal(s.status, 'stopped');
  assert.equal(s.remainingMs, 25 * MIN);
});

test('start counts down from an end timestamp', () => {
  let s = start(createState(), D, 1000);
  assert.equal(s.status, 'running');
  s = tick(s, D, 1000 + 10 * MIN);
  assert.equal(s.remainingMs, 15 * MIN);
});

test('long gaps between ticks (background throttling) do not drift', () => {
  let s = start(createState(), D, 0);
  s = tick(s, D, 20 * MIN); // one tick after 20 minutes
  assert.equal(s.remainingMs, 5 * MIN);
});

test('pause freezes remaining time; resume continues from it', () => {
  let s = start(createState(), D, 0);
  s = pause(s, 10 * MIN);
  assert.equal(s.status, 'paused');
  assert.equal(s.remainingMs, 15 * MIN);
  s = tick(s, D, 99 * MIN);
  assert.equal(s.remainingMs, 15 * MIN);
  s = resume(s, 50 * MIN);
  s = tick(s, D, 55 * MIN);
  assert.equal(s.remainingMs, 10 * MIN);
});

test('reset restores full duration and stops', () => {
  let s = start(createState(), D, 0);
  s = reset(tick(s, D, 7 * MIN), D);
  assert.equal(s.status, 'stopped');
  assert.equal(s.remainingMs, 25 * MIN);
});

test('focus completion starts a short break', () => {
  const [s] = completeFocus(createState(), 0);
  assert.equal(s.phase, 'shortBreak');
  assert.equal(s.status, 'running');
  assert.equal(s.event, 'focusCompleted');
  assert.equal(s.remainingMs, 5 * MIN);
});

test('break end returns to a stopped focus and reports it', () => {
  let [s, t] = completeFocus(createState(), 0);
  s = tick(s, D, t + 5 * MIN);
  assert.equal(s.phase, 'focus');
  assert.equal(s.status, 'stopped');
  assert.equal(s.event, 'breakEnded');
  assert.equal(s.remainingMs, 25 * MIN);
});

test('long break after 4 successful focuses, then streak restarts', () => {
  let s = createState();
  let t = 0;
  for (let i = 1; i <= 4; i++) {
    [s, t] = completeFocus(s, t);
    if (i < 4) {
      assert.equal(s.phase, 'shortBreak');
      s = tick(s, D, (t += 5 * MIN));
    }
  }
  assert.equal(s.phase, 'longBreak');
  assert.equal(s.remainingMs, 15 * MIN);
  assert.equal(s.successStreak, 0);
  s = tick(s, D, (t += 15 * MIN));
  [s] = completeFocus(s, t);
  assert.equal(s.phase, 'shortBreak');
});

test('a disturbed focus does not count toward the long break', () => {
  let s = createState();
  let t = 0;
  [s, t] = completeFocus(s, t); // streak 1
  s = tick(s, D, (t += 5 * MIN));
  s = start(s, D, t);
  s = markDisturbed(tick(s, D, (t += 3 * MIN)));
  assert.equal(s.status, 'disturbed');
  assert.equal(s.successStreak, 1);
  s = start(s, D, t); // fresh focus
  assert.equal(s.phase, 'focus');
  assert.equal(s.status, 'running');
  assert.equal(s.successStreak, 1);
});

test('markDisturbed only applies to a running focus', () => {
  const stopped = createState();
  assert.equal(markDisturbed(stopped), stopped);
  let [s] = completeFocus(createState(), 0); // now in a break
  assert.equal(markDisturbed(s), s);
});

test('reset from disturbed returns to a stopped focus', () => {
  let s = markDisturbed(start(createState(), D, 0));
  s = reset(s, D);
  assert.equal(s.status, 'stopped');
  assert.equal(s.phase, 'focus');
});

test('new durations apply from the next start; running sessions are untouched', () => {
  const next = { focus: 50, shortBreak: 10, longBreak: 30 };
  const idle = applyDurations(createState(), next);
  assert.equal(idle.remainingMs, 50 * MIN);
  const running = start(createState(), D, 0);
  assert.equal(applyDurations(running, next), running);
});

test('start is ignored while running or paused', () => {
  const running = start(createState(), D, 0);
  assert.equal(start(running, D, 5 * MIN), running);
  const paused = pause(running, MIN);
  assert.equal(start(paused, D, 5 * MIN), paused);
});

test('formatTime rounds up to whole seconds', () => {
  assert.equal(formatTime(25 * MIN), '25:00');
  assert.equal(formatTime(1), '00:01');
  assert.equal(formatTime(0), '00:00');
  assert.equal(formatTime(61_000), '01:01');
});

test('cycleProgress: one tie per successful focus, all freed during the long break', () => {
  let s = createState();
  let t = 0;
  assert.equal(cycleProgress(s), 0);
  const seen = [];
  for (let i = 1; i <= 4; i++) {
    [s, t] = completeFocus(s, t);
    seen.push(cycleProgress(s));
    if (i < 4) s = tick(s, D, (t += 5 * MIN));
  }
  assert.deepEqual(seen, [1, 2, 3, CYCLE_SLOTS]);
  s = reset(s, D); // resetting inside the long break keeps it freed
  assert.equal(cycleProgress(s), CYCLE_SLOTS);
  s = start(s, D, t);
  s = tick(s, D, (t += 15 * MIN)); // long break ends, new cycle
  assert.equal(s.phase, 'focus');
  assert.equal(cycleProgress(s), 0);
});

test('cycleProgress: a disturbed focus leaves the ties as they were', () => {
  let [s, t] = completeFocus(createState(), 0);
  s = tick(s, D, (t += 5 * MIN));
  s = markDisturbed(start(s, D, t));
  assert.equal(cycleProgress(s), 1);
});

test('formatDuration reads naturally', () => {
  assert.equal(formatDuration(14_000), '14 detik');
  assert.equal(formatDuration(0), '0 detik');
  assert.equal(formatDuration(60_000), '1 menit');
  assert.equal(formatDuration(125_000), '2 menit 5 detik');
  assert.equal(formatDuration(-5), '0 detik');
});
