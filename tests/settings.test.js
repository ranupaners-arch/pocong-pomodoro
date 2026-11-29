import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  KEYS,
  parseMinutes,
  parseDurations,
  loadDurations,
  saveDurations,
  loadCounts,
  saveCounts,
  loadInterruptions,
  saveInterruptions,
  PRESETS,
} from '../src/js/settings.js';

function fakeStorage(initial = {}) {
  const data = { ...initial };
  return {
    data,
    getItem: (k) => (k in data ? data[k] : null),
    setItem: (k, v) => {
      data[k] = v;
    },
  };
}

test('parseMinutes accepts whole minutes in range', () => {
  assert.equal(parseMinutes('25'), 25);
  assert.equal(parseMinutes(' 5 '), 5);
  assert.equal(parseMinutes(1), 1);
  assert.equal(parseMinutes(180), 180);
});

test('parseMinutes rejects non-positive, non-numeric, fractional, and huge values', () => {
  for (const bad of ['', 'abc', '0', '-5', 0, -1, '2.5', 2.5, 181, '9999', null, undefined, NaN]) {
    assert.equal(parseMinutes(bad), null, String(bad));
  }
});

test('parseDurations reports invalid fields and applies nothing partially', () => {
  const r = parseDurations({ focus: '30', shortBreak: '0', longBreak: 'x' });
  assert.equal(r.ok, false);
  assert.deepEqual(r.invalid, ['shortBreak', 'longBreak']);
  const good = parseDurations({ focus: '30', shortBreak: '6', longBreak: '20' });
  assert.deepEqual(good, { ok: true, durations: { focus: 30, shortBreak: 6, longBreak: 20 } });
});

test('durations round-trip through storage', () => {
  const s = fakeStorage();
  assert.equal(saveDurations(s, { focus: 50, shortBreak: 10, longBreak: 30 }), true);
  assert.deepEqual(loadDurations(s), { focus: 50, shortBreak: 10, longBreak: 30 });
});

test('empty, corrupted, wrong-version, or invalid stored durations fall back to defaults', () => {
  const defaults = { focus: 25, shortBreak: 5, longBreak: 15 };
  assert.deepEqual(loadDurations(fakeStorage()), defaults);
  assert.deepEqual(loadDurations(fakeStorage({ [KEYS.durations]: '{not json' })), defaults);
  assert.deepEqual(loadDurations(fakeStorage({ [KEYS.durations]: '{"v":99,"focus":50}' })), defaults);
  assert.deepEqual(
    loadDurations(fakeStorage({ [KEYS.durations]: '{"v":1,"focus":-1,"shortBreak":5,"longBreak":15}' })),
    defaults,
  );
});

test('counts round-trip and fall back on bad data', () => {
  const s = fakeStorage();
  saveCounts(s, { successful: 3, disturbed: 1 });
  assert.deepEqual(loadCounts(s), { successful: 3, disturbed: 1 });
  assert.deepEqual(loadCounts(fakeStorage({ [KEYS.counts]: '{"v":1,"successful":-2,"disturbed":0}' })), {
    successful: 0,
    disturbed: 0,
  });
  assert.deepEqual(loadCounts(fakeStorage({ [KEYS.counts]: 'null' })), { successful: 0, disturbed: 0 });
});

test('blocked storage does not throw', () => {
  const blocked = {
    getItem() {
      throw new Error('denied');
    },
    setItem() {
      throw new Error('denied');
    },
  };
  assert.equal(saveDurations(blocked, { focus: 1, shortBreak: 1, longBreak: 1 }), false);
  assert.deepEqual(loadCounts(blocked), { successful: 0, disturbed: 0 });
  assert.equal(loadDurations(blocked).focus, 25);
});

test('interruption tallies round-trip and fall back on bad data', () => {
  const s = fakeStorage();
  assert.deepEqual(loadInterruptions(s), { self: 0, external: 0 });
  saveInterruptions(s, { self: 4, external: 2 });
  assert.deepEqual(loadInterruptions(s), { self: 4, external: 2 });
  assert.deepEqual(loadInterruptions(fakeStorage({ [KEYS.interruptions]: '{"v":1,"self":"x","external":1}' })), {
    self: 0,
    external: 0,
  });
});

test('every preset is valid and has a unique id', () => {
  for (const preset of PRESETS) {
    assert.deepEqual(parseDurations(preset.durations), { ok: true, durations: preset.durations }, preset.id);
  }
  assert.equal(new Set(PRESETS.map((p) => p.id)).size, PRESETS.length);
});
