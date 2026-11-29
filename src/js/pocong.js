// Pocong proximity model. Pure: time is injected, nothing touches the DOM here.
// proximity: 0 = resting in the corner, 1 = arrived.
//
// It integrates over timestamps, not frames. requestAnimationFrame stops in a hidden tab,
// so the value is brought up to date from the elapsed time whenever something calls advance().

export const GRACE_MS = 2_000;    // away this long before the approach begins
export const APPROACH_MS = 30_000; // 0 -> 1 while away
export const RETREAT_MS = 12_000;  // 1 -> 0 while on the page (faster than approach)

// direction: 'approach' | 'retreat' | 'hold'
export function createPocong(now) {
  return { proximity: 0, direction: 'retreat', graceLeftMs: GRACE_MS, t: now, arrived: false, arrivedAt: null };
}

export function resetPocong(now) {
  return createPocong(now);
}

// Bring the model up to `now` using the current direction.
export function advance(m, now) {
  let dt = Math.max(0, now - m.t);
  if (dt === 0) return m;
  const next = { ...m, t: now };
  if (m.arrived || m.direction === 'hold') return next;

  if (m.direction === 'retreat') {
    next.proximity = Math.max(0, m.proximity - dt / RETREAT_MS);
    return next;
  }

  // approach: spend the grace period first
  const graced = Math.min(dt, m.graceLeftMs);
  next.graceLeftMs = m.graceLeftMs - graced;
  dt -= graced;
  const needMs = (1 - m.proximity) * APPROACH_MS;
  if (dt >= needMs) {
    next.proximity = 1;
    next.arrived = true;
    next.arrivedAt = m.t + graced + needMs;
  } else {
    next.proximity = m.proximity + dt / APPROACH_MS;
  }
  return next;
}

export function setDirection(m, direction, now) {
  const base = advance(m, now);
  if (base.arrived || base.direction === direction) return base;
  // A new leave (coming from retreat) gets a fresh grace period. Pause/resume does not.
  const graceLeftMs = direction === 'approach' && base.direction === 'retreat' ? GRACE_MS : base.graceLeftMs;
  return { ...base, direction, graceLeftMs };
}

// Maps the timer state and away signal to a direction.
// Approach only happens while a focus session is running and the user is away.
export function directionFor(timerState, away) {
  if (timerState.status === 'disturbed') return 'hold';
  if (timerState.phase === 'focus') {
    if (timerState.status === 'running') return away ? 'approach' : 'retreat';
    if (timerState.status === 'paused') return 'hold';
  }
  return 'retreat';
}

// Reduced motion: report proximity in coarse steps instead of continuously.
export function quantize(proximity, steps = 4) {
  return Math.round(proximity * steps) / steps;
}
