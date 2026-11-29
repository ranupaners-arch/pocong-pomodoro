// Wires the UI to the timer engine. Later tasks add settings, visibility, and the pocong.
import {
  DEFAULT_DURATIONS,
  createState,
  start,
  pause,
  resume,
  reset,
  tick,
  formatTime,
} from './timer.js';

const durations = DEFAULT_DURATIONS; // task 3 replaces this with saved settings

const el = {
  digits: document.getElementById('digits'),
  status: document.getElementById('status'),
  primary: document.getElementById('btn-primary'),
  reset: document.getElementById('btn-reset'),
  phases: document.querySelectorAll('.phases__item'),
  phaseLabel: document.getElementById('phase-label'),
};

const PHASE_LABEL = { focus: 'Fokus', shortBreak: 'Istirahat', longBreak: 'Istirahat panjang' };

let state = createState(durations);

function statusText(s) {
  if (s.event === 'focusCompleted') return 'Sesi selesai. Pocong pulang. Istirahat dulu.';
  if (s.event === 'breakEnded') return 'Istirahat selesai. Siap fokus lagi?';
  if (s.status === 'paused') return 'Dijeda.';
  if (s.status === 'running') {
    return s.phase === 'focus' ? 'Fokus. Pocong menunggu di sudut.' : 'Istirahat dulu. Pocong tidak ikut.';
  }
  return s.phase === 'focus' ? 'Siap fokus? Tekan Mulai.' : 'Siap istirahat? Tekan Mulai.';
}

function primaryLabel(s) {
  if (s.status === 'running') return 'Jeda';
  if (s.status === 'paused') return 'Lanjut';
  return 'Mulai';
}

function render() {
  const time = formatTime(state.remainingMs);
  el.digits.textContent = time;
  el.status.textContent = statusText(state);
  el.primary.textContent = primaryLabel(state);
  el.phaseLabel.textContent = PHASE_LABEL[state.phase];
  el.phases.forEach((item) => {
    const current = item.dataset.phase === state.phase;
    item.classList.toggle('is-current', current);
    if (current) item.setAttribute('aria-current', 'true');
    else item.removeAttribute('aria-current');
  });
  document.title = state.status === 'stopped' ? 'Pocong Pomodoro' : `${time} · ${PHASE_LABEL[state.phase]}`;
}

function update(next) {
  state = next;
  render();
}

el.primary.addEventListener('click', () => {
  const now = Date.now();
  if (state.status === 'running') update(pause(state, now));
  else if (state.status === 'paused') update(resume(state, now));
  else update(start(state, durations, now));
});

el.reset.addEventListener('click', () => update(reset(state, durations)));

// The tick only reads the end timestamp, so a throttled interval cannot drift the clock.
setInterval(() => update(tick(state, durations, Date.now())), 250);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) update(tick(state, durations, Date.now()));
});

render();
