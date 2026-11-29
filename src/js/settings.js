// Durations and session counts: validation and localStorage persistence.
// `storage` is injected (anything with getItem/setItem) so this stays testable without a browser.

import { DEFAULT_DURATIONS } from './timer.js';

export const KEYS = {
  durations: 'pocong-pomodoro.durations',
  counts: 'pocong-pomodoro.counts',
  interruptions: 'pocong-pomodoro.interruptions',
};
export const SCHEMA_VERSION = 1;
export const MIN_MINUTES = 1;
export const MAX_MINUTES = 180;
export const DEFAULT_COUNTS = { successful: 0, disturbed: 0 };
// Why the user left during focus, as in Cirillo's internal vs external interruptions.
export const DEFAULT_INTERRUPTIONS = { self: 0, external: 0 };

// Presets only fill the form. 25/5/15 is the classic rhythm; 50/10/20 suits longer, deeper work.
export const PRESETS = [
  { id: 'classic', label: 'Klasik 25 / 5 / 15', durations: { focus: 25, shortBreak: 5, longBreak: 15 } },
  { id: 'long', label: 'Panjang 50 / 10 / 20', durations: { focus: 50, shortBreak: 10, longBreak: 20 } },
];

const DURATION_FIELDS = ['focus', 'shortBreak', 'longBreak'];

// Returns an integer within range, or null when the value is not acceptable.
export function parseMinutes(value) {
  if (typeof value === 'string') {
    if (!/^\s*\d+\s*$/.test(value)) return null;
    value = Number(value);
  }
  if (typeof value !== 'number' || !Number.isInteger(value)) return null;
  return value >= MIN_MINUTES && value <= MAX_MINUTES ? value : null;
}

// Validates a whole form. Invalid fields are reported; valid ones are not applied partially.
export function parseDurations(input) {
  const durations = {};
  const invalid = [];
  for (const field of DURATION_FIELDS) {
    const minutes = parseMinutes(input[field]);
    if (minutes === null) invalid.push(field);
    else durations[field] = minutes;
  }
  return invalid.length ? { ok: false, invalid } : { ok: true, durations };
}

function read(storage, key) {
  try {
    const raw = storage.getItem(key);
    if (raw === null || raw === undefined) return null;
    const data = JSON.parse(raw);
    return data && data.v === SCHEMA_VERSION ? data : null;
  } catch {
    return null; // missing, corrupted, or storage blocked: fall back to defaults
  }
}

function write(storage, key, payload) {
  try {
    storage.setItem(key, JSON.stringify({ v: SCHEMA_VERSION, ...payload }));
    return true;
  } catch {
    return false; // quota or privacy mode: the app keeps working in memory
  }
}

export function loadDurations(storage) {
  const data = read(storage, KEYS.durations);
  const parsed = data ? parseDurations(data) : null;
  return parsed && parsed.ok ? parsed.durations : { ...DEFAULT_DURATIONS };
}

export function saveDurations(storage, durations) {
  return write(storage, KEYS.durations, durations);
}

const validCount = (n) => Number.isInteger(n) && n >= 0;

export function loadCounts(storage) {
  const data = read(storage, KEYS.counts);
  if (data && validCount(data.successful) && validCount(data.disturbed)) {
    return { successful: data.successful, disturbed: data.disturbed };
  }
  return { ...DEFAULT_COUNTS };
}

export function saveCounts(storage, counts) {
  return write(storage, KEYS.counts, counts);
}

export function loadInterruptions(storage) {
  const data = read(storage, KEYS.interruptions);
  if (data && validCount(data.self) && validCount(data.external)) {
    return { self: data.self, external: data.external };
  }
  return { ...DEFAULT_INTERRUPTIONS };
}

export function saveInterruptions(storage, interruptions) {
  return write(storage, KEYS.interruptions, interruptions);
}
