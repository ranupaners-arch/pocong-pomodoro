// Wires the UI to the timer engine and settings. Later tasks add visibility and the pocong.
import {
  createState,
  start,
  pause,
  resume,
  reset,
  tick,
  formatTime,
  applyDurations,
} from './timer.js';
import { watchAway } from './visibility.js';
import { loadDurations, saveDurations, loadCounts, saveCounts, parseDurations } from './settings.js';

const storage = window.localStorage;
let durations = loadDurations(storage);
let counts = loadCounts(storage);

const el = {
  digits: document.getElementById('digits'),
  status: document.getElementById('status'),
  primary: document.getElementById('btn-primary'),
  reset: document.getElementById('btn-reset'),
  phases: document.querySelectorAll('.phases__item'),
  phaseLabel: document.getElementById('phase-label'),
  successful: document.querySelector('[data-count="successful"]'),
  disturbed: document.querySelector('[data-count="disturbed"]'),
  form: document.getElementById('settings-form'),
  message: document.getElementById('settings-message'),
  resetCounts: document.getElementById('btn-reset-counts'),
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
  el.successful.textContent = counts.successful;
  el.disturbed.textContent = counts.disturbed;
  el.phases.forEach((item) => {
    const current = item.dataset.phase === state.phase;
    item.classList.toggle('is-current', current);
    if (current) item.setAttribute('aria-current', 'true');
    else item.removeAttribute('aria-current');
  });
  document.title = state.status === 'stopped' ? 'Pocong Pomodoro' : `${time} · ${PHASE_LABEL[state.phase]}`;
}

function update(next) {
  // A focus session finished without the pocong arriving: count it once, on the transition.
  if (next.event === 'focusCompleted' && state.event !== 'focusCompleted') {
    counts = { ...counts, successful: counts.successful + 1 };
    saveCounts(storage, counts);
  }
  state = next;
  render();
}

function fillForm() {
  for (const field of Object.keys(durations)) el.form.elements[field].value = durations[field];
}

function showMessage(text, kind) {
  el.message.textContent = text;
  el.message.dataset.kind = kind;
}

el.form.addEventListener('submit', (event) => {
  event.preventDefault();
  const input = Object.fromEntries(new FormData(el.form));
  const result = parseDurations(input);
  if (!result.ok) {
    fillForm(); // keep the last valid values
    showMessage('Isi menit sebagai angka bulat 1 sampai 180.', 'error');
    return;
  }
  durations = result.durations;
  saveDurations(storage, durations);
  const idle = state.status === 'stopped';
  update(applyDurations(state, durations));
  showMessage(idle ? 'Tersimpan.' : 'Tersimpan. Berlaku mulai sesi berikutnya.', 'ok');
});

el.resetCounts.addEventListener('click', () => {
  if (!window.confirm('Reset hitungan berhasil dan terganggu?')) return;
  counts = { successful: 0, disturbed: 0 };
  saveCounts(storage, counts);
  render();
});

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

// Away signal. The pocong module (task 5) will consume this; for now it is exposed for CSS and debugging.
const presence = watchAway({
  onChange: (away) => {
    document.body.dataset.away = String(away);
  },
});
document.body.dataset.away = String(presence.isAway());

fillForm();
render();
