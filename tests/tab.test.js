import { test } from 'node:test';
import assert from 'node:assert/strict';
import { HOPS, AIR_FRACTION } from '../src/js/pocong.js';
import {
  hopsDone,
  hopsLeft,
  tabTitle,
  eyeLevel,
  eyeFaviconSvg,
  eyeFaviconHref,
  EYE_LEVELS,
} from '../src/js/tab.js';

const base = { status: 'running', phaseLabel: 'Fokus', away: false, focusRunning: true, proximity: 0, time: '24:10' };

test('hopsDone counts landed hops only', () => {
  assert.equal(hopsDone(0), 0);
  assert.equal(hopsDone((AIR_FRACTION / 2) / HOPS), 0); // mid-air on the first hop
  assert.equal(hopsDone((AIR_FRACTION + 0.01) / HOPS), 1); // landed
  assert.equal(hopsDone((3 + AIR_FRACTION + 0.05) / HOPS), 4);
  assert.equal(hopsDone(1), HOPS);
});

test('hopsLeft goes from HOPS to 0 as the pocong arrives', () => {
  assert.equal(hopsLeft(0), HOPS);
  assert.equal(hopsLeft(1), 0);
  let last = HOPS;
  for (let i = 0; i <= 1000; i++) {
    const left = hopsLeft(i / 1000);
    assert.ok(left <= last, 'never increases');
    last = left;
  }
});

test('title: normal states', () => {
  assert.equal(tabTitle({ ...base }), '24:10 · Fokus');
  assert.equal(tabTitle({ ...base, status: 'stopped', focusRunning: false }), 'Pocong Pomodoro');
});

test('title: away during focus shows the warning first, then the hop countdown', () => {
  assert.equal(tabTitle({ ...base, away: true, proximity: 0 }), 'Kembali! 24:10');
  const t = tabTitle({ ...base, away: true, proximity: (3 + AIR_FRACTION + 0.05) / HOPS });
  assert.equal(t, `Kembali! ${HOPS - 4} lompatan lagi`);
  assert.ok(t.startsWith('Kembali!'), 'the urgent part is within the first characters');
});

test('title: never says 0 hops left before arrival, and disturbed wins', () => {
  assert.equal(tabTitle({ ...base, away: true, proximity: 0.9999 }), 'Kembali! 1 lompatan lagi');
  assert.equal(tabTitle({ ...base, status: 'disturbed', focusRunning: false, away: true, proximity: 1 }), 'Dia sampai. Terganggu.');
});

test('away during a break or while paused does not use the warning title', () => {
  assert.equal(tabTitle({ ...base, away: true, focusRunning: false, phaseLabel: 'Istirahat' }), '24:10 · Istirahat');
});

test('eyeLevel is clamped and quantized', () => {
  assert.equal(eyeLevel(-1), 0);
  assert.equal(eyeLevel(2), 1);
  assert.equal(eyeLevel(0.51), 0.6);
  const levels = new Set();
  for (let i = 0; i <= 1000; i++) levels.add(eyeLevel(i / 1000));
  assert.equal(levels.size, EYE_LEVELS + 1);
});

test('favicon eyes grow and redden with the level', () => {
  const rx = (svg) => Number(/rx="([\d.]+)"/.exec(svg.split('<ellipse')[1])[1]);
  assert.ok(rx(eyeFaviconSvg(1)) > rx(eyeFaviconSvg(0.5)));
  assert.ok(rx(eyeFaviconSvg(0.5)) > rx(eyeFaviconSvg(0)));
  assert.ok(eyeFaviconSvg(1).includes('fill-opacity="0.90"'));
  assert.ok(eyeFaviconSvg(0).includes('fill-opacity="0.00"'));
});

test('favicon href is a self-contained, well-formed SVG data URL', () => {
  const href = eyeFaviconHref(0.6);
  assert.ok(href.startsWith('data:image/svg+xml,'));
  const svg = decodeURIComponent(href.slice('data:image/svg+xml,'.length));
  assert.ok(svg.startsWith('<svg') && svg.endsWith('</svg>'));
  assert.ok(!/<script|href=|javascript:/i.test(svg));
});
