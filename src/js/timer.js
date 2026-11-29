// Pomodoro state machine. Pure: no DOM, no clock. Callers pass `now` (ms).
// Remaining time derives from an end timestamp, so background throttling cannot drift it.

export const DEFAULT_DURATIONS = { focus: 25, shortBreak: 5, longBreak: 15 }; // minutes
export const FOCUS_BEFORE_LONG_BREAK = 4;
export const CYCLE_SLOTS = FOCUS_BEFORE_LONG_BREAK; // three ties (head, neck, feet) and the shroud itself

const toMs = (minutes) => Math.round(minutes * 60_000);

export function durationMs(durations, phase) {
  return toMs(durations[phase]);
}

// phase: 'focus' | 'shortBreak' | 'longBreak'
// status: 'stopped' | 'running' | 'paused' | 'disturbed'
// event (latest, until the next user action): null | 'focusCompleted' | 'breakEnded'
export function createState(durations = DEFAULT_DURATIONS) {
  return {
    phase: 'focus',
    status: 'stopped',
    remainingMs: durationMs(durations, 'focus'),
    endAt: null,
    successStreak: 0,
    event: null,
  };
}

function begin(state, phase, durations, now, extra = {}) {
  const remainingMs = durationMs(durations, phase);
  return { ...state, ...extra, phase, status: 'running', remainingMs, endAt: now + remainingMs, event: extra.event ?? null };
}

// Start the current phase from its full duration (stopped), or begin a fresh focus (disturbed).
export function start(state, durations, now) {
  if (state.status === 'running' || state.status === 'paused') return state;
  const phase = state.status === 'disturbed' ? 'focus' : state.phase;
  return begin(state, phase, durations, now);
}

export function pause(state, now) {
  if (state.status !== 'running') return state;
  return { ...state, status: 'paused', remainingMs: Math.max(0, state.endAt - now), endAt: null, event: null };
}

export function resume(state, now) {
  if (state.status !== 'paused') return state;
  return { ...state, status: 'running', endAt: now + state.remainingMs, event: null };
}

// Back to the full duration of the current phase, inactive.
export function reset(state, durations) {
  const phase = state.status === 'disturbed' ? 'focus' : state.phase;
  return { ...state, phase, status: 'stopped', remainingMs: durationMs(durations, phase), endAt: null, event: null };
}

// Keep the idle display in sync after a duration change. Running or paused sessions are untouched.
export function applyDurations(state, durations) {
  if (state.status !== 'stopped') return state;
  return { ...state, remainingMs: durationMs(durations, state.phase) };
}

// Called on every UI tick and when the tab becomes visible again.
export function tick(state, durations, now) {
  if (state.status !== 'running') return state;
  const remainingMs = Math.max(0, state.endAt - now);
  if (remainingMs > 0) return { ...state, remainingMs };

  if (state.phase === 'focus') {
    const streak = state.successStreak + 1;
    const longBreak = streak >= FOCUS_BEFORE_LONG_BREAK;
    return begin(state, longBreak ? 'longBreak' : 'shortBreak', durations, now, {
      successStreak: longBreak ? 0 : streak,
      event: 'focusCompleted',
    });
  }
  // A break ended: ready for the next focus, not auto-started.
  return {
    ...state,
    phase: 'focus',
    status: 'stopped',
    remainingMs: durationMs(durations, 'focus'),
    endAt: null,
    event: 'breakEnded',
  };
}

// Used by the pocong module (later task). Does not touch the success streak.
export function markDisturbed(state) {
  if (state.status !== 'running' || state.phase !== 'focus') return state;
  return { ...state, status: 'disturbed', endAt: null, event: null };
}

export function formatTime(ms) {
  const totalSeconds = Math.ceil(ms / 1000);
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

// How many of the cycle's ties are undone, 0..CYCLE_SLOTS. Each successful focus undoes one.
// The fourth frees the shroud and opens the long break, which is when the streak resets.
// A disturbed session never changes this.
export function cycleProgress(state) {
  return state.phase === 'longBreak' ? CYCLE_SLOTS : state.successStreak;
}

// Spoken-style duration for short spans: "14 detik", "1 menit", "2 menit 5 detik".
export function formatDuration(ms) {
  const total = Math.max(0, Math.round(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  if (m === 0) return `${s} detik`;
  return s === 0 ? `${m} menit` : `${m} menit ${s} detik`;
}
