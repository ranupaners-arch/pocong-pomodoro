import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isAway, watchAway } from '../src/js/visibility.js';

function fakeEnv({ hidden = false, focused = true } = {}) {
  const make = () => {
    const t = new EventTarget();
    return t;
  };
  const doc = Object.assign(make(), { hidden, hasFocus: () => env.focused });
  const win = make();
  const env = { doc, win, focused };
  // helpers that change state, then fire the events a browser would fire
  env.hideTab = () => {
    doc.hidden = true;
    env.focused = false;
    doc.dispatchEvent(new Event('visibilitychange'));
    win.dispatchEvent(new Event('blur')); // browsers often fire both
  };
  env.showTab = () => {
    doc.hidden = false;
    env.focused = true;
    doc.dispatchEvent(new Event('visibilitychange'));
    win.dispatchEvent(new Event('focus'));
  };
  env.blurWindow = () => {
    env.focused = false;
    win.dispatchEvent(new Event('blur'));
  };
  env.focusWindow = () => {
    env.focused = true;
    win.dispatchEvent(new Event('focus'));
  };
  return env;
}

test('isAway is true when hidden or unfocused', () => {
  assert.equal(isAway({ hidden: false, hasFocus: () => true }), false);
  assert.equal(isAway({ hidden: true, hasFocus: () => true }), true);
  assert.equal(isAway({ hidden: false, hasFocus: () => false }), true);
});

test('hiding the tab reports one leave even though two events fire', () => {
  const env = fakeEnv();
  const calls = [];
  watchAway({ ...env, onChange: (a, t) => calls.push([a, t]), now: () => 42 });
  env.hideTab();
  assert.deepEqual(calls, [[true, 42]]);
});

test('returning to the tab reports one return', () => {
  const env = fakeEnv();
  const calls = [];
  watchAway({ ...env, onChange: (a) => calls.push(a) });
  env.hideTab();
  env.showTab();
  assert.deepEqual(calls, [true, false]);
});

test('window blur without hiding the tab counts as away', () => {
  const env = fakeEnv();
  const calls = [];
  const w = watchAway({ ...env, onChange: (a) => calls.push(a) });
  env.blurWindow();
  assert.equal(w.isAway(), true);
  env.focusWindow();
  assert.deepEqual(calls, [true, false]);
  assert.equal(w.isAway(), false);
});

test('events that do not change the state are ignored', () => {
  const env = fakeEnv();
  const calls = [];
  watchAway({ ...env, onChange: (a) => calls.push(a) });
  env.win.dispatchEvent(new Event('focus'));
  env.doc.dispatchEvent(new Event('visibilitychange'));
  assert.deepEqual(calls, []);
});

test('starting while already away reports the right initial state', () => {
  const env = fakeEnv({ hidden: true, focused: false });
  const w = watchAway({ ...env, onChange: () => {} });
  assert.equal(w.isAway(), true);
});

test('stop removes listeners', () => {
  const env = fakeEnv();
  const calls = [];
  const w = watchAway({ ...env, onChange: (a) => calls.push(a) });
  w.stop();
  env.hideTab();
  assert.deepEqual(calls, []);
});
