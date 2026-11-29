import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MAX_LENGTH, normalizeIntention } from '../src/js/intention.js';

test('trims and collapses whitespace', () => {
  assert.equal(normalizeIntention('  latihan   soal \n integral  '), 'latihan soal integral');
});

test('empty and non-string input become an empty intention', () => {
  assert.equal(normalizeIntention(''), '');
  assert.equal(normalizeIntention('   '), '');
  assert.equal(normalizeIntention(null), '');
  assert.equal(normalizeIntention(undefined), '');
  assert.equal(normalizeIntention(42), '');
});

test('limits length without splitting characters', () => {
  assert.equal(normalizeIntention('a'.repeat(200)).length, MAX_LENGTH);
  const out = normalizeIntention('👻'.repeat(100));
  assert.equal([...out].length, MAX_LENGTH);
  assert.ok([...out].every((c) => c === '👻'));
});

test('markup is kept as plain text (the UI renders it with textContent)', () => {
  assert.equal(normalizeIntention('<b>x</b>'), '<b>x</b>');
});
