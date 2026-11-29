// "Niat": the one thing the user plans to work on in a focus session.
// The original Pomodoro technique starts by choosing a single task, so the app asks for it.
// It is optional: leaving it empty never blocks Start.

export const MAX_LENGTH = 80;

export function normalizeIntention(value) {
  if (typeof value !== 'string') return '';
  const collapsed = value.replace(/\s+/g, ' ').trim();
  return [...collapsed].slice(0, MAX_LENGTH).join(''); // spread keeps emoji and other surrogate pairs whole
}
