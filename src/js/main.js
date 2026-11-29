// Wires the UI to the timer, settings, away signal, pocong, and the arrival scare.
import {
  createState,
  start,
  pause,
  resume,
  reset,
  tick,
  formatTime,
  formatDuration,
  applyDurations,
  markDisturbed,
  cycleProgress,
  CYCLE_SLOTS,
} from './timer.js';
import { createAudio } from './audio.js';
import { normalizeIntention } from './intention.js';
import { tabTitle, eyeLevel, eyeFaviconHref } from './tab.js';
import { watchAway } from './visibility.js';
import { GRACE_MS, createPocong, resetPocong, advance, setDirection, directionFor, quantize, hopPose } from './pocong.js';
import {
  loadDurations,
  saveDurations,
  loadCounts,
  saveCounts,
  loadInterruptions,
  saveInterruptions,
  parseDurations,
  PRESETS,
} from './settings.js';

const storage = window.localStorage;
let durations = loadDurations(storage);
let counts = loadCounts(storage);
let interruptions = loadInterruptions(storage);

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
  stage: document.querySelector('.stage'),
  timer: document.getElementById('timer'),
  scare: document.getElementById('scare'),
  intention: document.getElementById('intention'),
  ties: document.querySelectorAll('.ties__item'),
  tiesCaption: document.getElementById('ties-caption'),
  interrupt: document.getElementById('interrupt'),
  interruptText: document.getElementById('interrupt-text'),
  interruptions: document.getElementById('interruptions'),
};
const audio = createAudio();
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

const PHASE_LABEL = { focus: 'Fokus', shortBreak: 'Istirahat', longBreak: 'Istirahat panjang' };

let state = createState(durations);
let pocong = createPocong(Date.now());
let intention = ''; // chosen at Start, shown while the session runs

const focusRunning = (s) => s.status === 'running' && s.phase === 'focus';

function statusText(s) {
  if (s.status === 'disturbed') return 'Dia sampai. Terganggu.';
  if (s.event === 'focusCompleted') {
    return s.phase === 'longBreak'
      ? 'Semua ikatan terlepas. Istirahat panjang.'
      : 'Satu ikatan terlepas.';
  }
  if (s.event === 'breakEnded') return 'Istirahat habis.';
  if (s.status === 'paused') return 'Dijeda.';
  if (focusRunning(s) && presence.isAway() && pocong.direction === 'approach') {
    return 'Kamu pergi. Dia melompat.';
  }
  if (focusRunning(s) && pocong.proximity > 0) return 'Dia mundur.';
  if (s.status === 'running') {
    if (s.phase === 'focus' && intention) return `“${intention}”`;
    return s.phase === 'focus' ? 'Dia menunggu.' : 'Istirahat.';
  }
  return s.phase === 'focus' ? 'Tekan Mulai.' : 'Tekan Mulai.';
}

function primaryLabel(s) {
  if (s.status === 'running') return 'Jeda';
  if (s.status === 'paused') return 'Lanjut';
  if (s.status === 'disturbed') return 'Mulai lagi';
  return 'Mulai';
}

function renderTies() {
  const undone = cycleProgress(state);
  el.ties.forEach((item, i) => {
    const untied = i < undone;
    item.classList.toggle('is-untied', untied);
    item.querySelector('.ties__state').textContent = untied ? ' (terlepas)' : ' (terikat)';
  });
  el.tiesCaption.textContent =
    undone === CYCLE_SLOTS ? 'Semua ikatan terlepas. Pocong tenang.' : `${undone} dari ${CYCLE_SLOTS} ikatan terlepas.`;
}

// After a real absence (longer than the grace period) the user can say why they left.
let awayStartedAt = null;
let interruptTimer = null;

function hideInterruptPrompt() {
  clearTimeout(interruptTimer);
  el.interrupt.hidden = true;
}

function showInterruptPrompt(awayMs) {
  el.interruptText.textContent = `Pergi ${formatDuration(awayMs)}. Kenapa?`;
  el.interrupt.hidden = false;
  clearTimeout(interruptTimer);
  interruptTimer = setTimeout(hideInterruptPrompt, 12_000); // never nag: it goes away on its own
}

el.interrupt.addEventListener('click', (event) => {
  const kind = event.target instanceof Element ? event.target.closest('[data-kind]')?.dataset.kind : null;
  if (!kind) return;
  if (kind === 'self' || kind === 'external') {
    interruptions = { ...interruptions, [kind]: interruptions[kind] + 1 };
    saveInterruptions(storage, interruptions);
    render();
  }
  hideInterruptPrompt();
});

function render() {
  const time = formatTime(state.remainingMs);
  el.digits.textContent = time;
  el.status.textContent = statusText(state);
  el.primary.textContent = primaryLabel(state);
  el.phaseLabel.textContent = state.status === 'disturbed' ? 'Terganggu' : PHASE_LABEL[state.phase];
  renderTies();
  el.interruptions.textContent =
    interruptions.self + interruptions.external === 0
      ? ''
      : `Gangguan: diri ${interruptions.self} · luar ${interruptions.external}`;
  el.timer.classList.toggle('is-disturbed', state.status === 'disturbed');
  // Editable only when no session is in progress (a disturbed task can be retried as is).
  el.intention.disabled = state.status === 'running' || state.status === 'paused';
  el.successful.textContent = counts.successful;
  el.disturbed.textContent = counts.disturbed;
  el.phases.forEach((item) => {
    const current = item.dataset.phase === state.phase;
    item.classList.toggle('is-current', current);
    if (current) item.setAttribute('aria-current', 'true');
    else item.removeAttribute('aria-current');
  });
  renderTab(time);
}

// While the user is away the tab is all they see: the title counts hops and the favicon
// becomes eyes that grow and redden. When they are back, the normal icon returns.
const favicon = document.getElementById('favicon');
const normalFavicon = favicon.getAttribute('href');
let shownFavicon = normalFavicon;

function renderTab(time) {
  const away = presence.isAway();
  document.title = tabTitle({
    status: state.status,
    phaseLabel: PHASE_LABEL[state.phase],
    away,
    focusRunning: focusRunning(state),
    proximity: pocong.proximity,
    time,
  });
  const haunted = state.status === 'disturbed' || (focusRunning(state) && away);
  const href = haunted ? eyeFaviconHref(state.status === 'disturbed' ? 1 : eyeLevel(pocong.proximity)) : normalFavicon;
  if (href !== shownFavicon) {
    shownFavicon = href;
    favicon.setAttribute('href', href);
    favicon.setAttribute('type', 'image/svg+xml');
  }
}

// Direction depends on timer state and the away signal; call this whenever either changes.
function syncPocong(now = Date.now()) {
  pocong = setDirection(pocong, directionFor(state, presence.isAway()), now);
}

let lastCreep = '';

function paintPocong() {
  // Reduced motion: coarse steps, no leaping. Otherwise the pocong hops toward the user.
  const pose = reducedMotion.matches ? { position: quantize(pocong.proximity), lift: 0 } : hopPose(pocong.proximity);
  el.stage.style.setProperty('--proximity', pose.position.toFixed(3));
  // The whole page reacts too: blood creeps down and the edges darken (see base.css).
  const creep = pose.position.toFixed(3);
  if (creep !== lastCreep) {
    lastCreep = creep;
    document.documentElement.style.setProperty('--creep', creep);
  }
  el.stage.style.setProperty('--lift', pose.lift.toFixed(3));
}

// Scare plays only while the page is visible. If the pocong arrived in a hidden tab,
// the session is already disturbed and the scare waits until the user returns.
let pendingScare = false;
let scareTimer = null;

function playScare() {
  pendingScare = false;
  el.scare.hidden = false;
  el.scare.classList.remove('is-playing');
  void el.scare.offsetWidth; // restart the CSS animation
  el.scare.classList.add('is-playing');
  audio.playSting(); // returns false if audio is blocked; the visual and the label still show
  clearTimeout(scareTimer);
  scareTimer = setTimeout(() => {
    el.scare.hidden = true;
    el.scare.classList.remove('is-playing');
  }, reducedMotion.matches ? 2500 : 1400);
}

function triggerScare() {
  if (document.hidden) pendingScare = true;
  else playScare();
}

// Called whenever the pocong may have moved. Runs once per session: the state becomes
// 'disturbed', which is not a running focus, so it cannot retrigger.
function checkArrival(now) {
  if (!pocong.arrived || !focusRunning(state) || pocong.arrivedAt >= state.endAt) return;
  // Freeze the clock at the moment of arrival, which may be earlier than `now` in a throttled tab.
  hideInterruptPrompt();
  state = markDisturbed(tick(state, durations, pocong.arrivedAt));
  counts = { ...counts, disturbed: counts.disturbed + 1 };
  saveCounts(storage, counts);
  syncPocong(now);
  render();
  triggerScare();
}

function update(next) {
  // A focus session finished without the pocong arriving: count it once, on the transition.
  if (next.event === 'focusCompleted' && state.event !== 'focusCompleted') {
    counts = { ...counts, successful: counts.successful + 1 };
    saveCounts(storage, counts);
    if (pocong.arrived) pocong = resetPocong(Date.now()); // the timer ended before the pocong got there
    el.intention.value = ''; // the next pomodoro gets a new task
    intention = '';
  }
  state = next;
  syncPocong();
  render();
}

function fillForm() {
  for (const field of Object.keys(durations)) el.form.elements[field].value = durations[field];
}

function showMessage(text, kind) {
  el.message.textContent = text;
  el.message.dataset.kind = kind;
}

// Presets fill the fields; nothing changes until the user presses Simpan.
const presetsBox = document.getElementById('presets');
for (const preset of PRESETS) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'btn btn--small';
  button.textContent = preset.label;
  button.addEventListener('click', () => {
    for (const [field, minutes] of Object.entries(preset.durations)) el.form.elements[field].value = minutes;
    showMessage('Terisi. Tekan Simpan.', 'ok');
  });
  presetsBox.append(button);
}

// Settings live in a dialog, so the main screen never needs to scroll to reach them.
const settingsDialog = document.getElementById('settings-dialog');
document.getElementById('btn-settings').addEventListener('click', () => {
  showMessage('', 'ok');
  fillForm(); // always start from the saved values
  settingsDialog.showModal();
});
document.getElementById('btn-settings-close').addEventListener('click', () => settingsDialog.close());
settingsDialog.addEventListener('click', (event) => {
  if (event.target === settingsDialog) settingsDialog.close(); // click on the backdrop
});

el.form.addEventListener('submit', (event) => {
  event.preventDefault();
  const input = Object.fromEntries(new FormData(el.form));
  const result = parseDurations(input);
  if (!result.ok) {
    fillForm(); // keep the last valid values
    showMessage('Isi angka bulat 1 sampai 180.', 'error');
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
  interruptions = { self: 0, external: 0 };
  saveCounts(storage, counts);
  saveInterruptions(storage, interruptions);
  render();
});

el.primary.addEventListener('click', () => {
  const now = Date.now();
  if (state.status === 'running') update(pause(state, now));
  else if (state.status === 'paused') update(resume(state, now));
  else {
    audio.prime(); // user gesture: allowed to start audio
    if (state.phase === 'focus') {
      intention = normalizeIntention(el.intention.value);
      el.intention.value = intention;
    }
    pocong = resetPocong(now); // a new session always starts with the pocong at rest
    paintPocong();
    update(start(state, durations, now));
  }
});

el.reset.addEventListener('click', () => {
  hideInterruptPrompt();
  pocong = resetPocong(Date.now());
  paintPocong();
  update(reset(state, durations));
});

// The tick only reads the end timestamp, so a throttled interval cannot drift the clock.
setInterval(() => {
  const now = Date.now();
  pocong = advance(pocong, now);
  checkArrival(now);
  paintPocong(); // rAF is paused in hidden tabs; this keeps the value current
  update(tick(state, durations, now));
}, 250);
document.addEventListener('visibilitychange', () => {
  const now = Date.now();
  pocong = advance(pocong, now); // catch up before the away signal flips the direction
  checkArrival(now);
  if (!document.hidden) {
    update(tick(state, durations, now));
    if (pendingScare) playScare();
  }
});

// Away signal: feeds the pocong direction and is exposed on body[data-away] for CSS and debugging.
const presence = watchAway({
  onChange: (away, now) => {
    document.body.dataset.away = String(away);
    if (away) {
      awayStartedAt = focusRunning(state) ? now : null;
    } else {
      const awayMs = awayStartedAt === null ? 0 : now - awayStartedAt;
      awayStartedAt = null;
      // Ask only if the pocong really started moving and the session is still going.
      if (awayMs > GRACE_MS && focusRunning(state)) showInterruptPrompt(awayMs);
    }
    syncPocong(now);
    checkArrival(now);
    render();
  },
});
document.body.dataset.away = String(presence.isAway());

function frame() {
  const now = Date.now();
  pocong = advance(pocong, now);
  checkArrival(now);
  paintPocong();
  requestAnimationFrame(frame);
}

fillForm();
syncPocong();
render();
requestAnimationFrame(frame);
