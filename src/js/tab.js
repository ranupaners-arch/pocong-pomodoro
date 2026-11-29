// The browser tab is the only thing the user can see while they are away, so the pocong
// shows itself there: the title counts the hops left and the favicon turns into eyes that
// grow and redden as it gets closer. Pure functions; main.js applies them.

import { HOPS, hopPose } from './pocong.js';

// Hops the pocong has already finished (landed), 0..HOPS.
export function hopsDone(proximity) {
  return Math.floor(hopPose(proximity).position * HOPS + 1e-6);
}

export function hopsLeft(proximity) {
  return Math.max(0, HOPS - hopsDone(proximity));
}

// Most tabs show only the first ~15 characters, so the important part comes first.
export function tabTitle({ status, phaseLabel, away, focusRunning, proximity, time }) {
  if (status === 'disturbed') return 'Dia sampai. Terganggu.';
  if (focusRunning && away) {
    if (proximity <= 0) return `Kembali! ${time}`;
    const left = Math.max(1, hopsLeft(proximity));
    return `Kembali! ${left} lompatan lagi`;
  }
  if (status === 'stopped') return 'Pocong Pomodoro';
  return `${time} · ${phaseLabel}`;
}

// Eyes in the dark, 0..1. Quantized so the favicon only changes a few times.
export const EYE_LEVELS = 5;

export function eyeLevel(proximity) {
  const p = Math.min(1, Math.max(0, proximity));
  return Math.round(p * EYE_LEVELS) / EYE_LEVELS;
}

export function eyeFaviconSvg(level) {
  const l = Math.min(1, Math.max(0, level));
  const rx = (3 + l * 8).toFixed(1);
  const ry = (4 + l * 12).toFixed(1);
  const red = (l * 0.9).toFixed(2);
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">' +
    '<rect width="64" height="64" rx="14" fill="#0b0606"/>' +
    `<rect width="64" height="64" rx="14" fill="#7d1020" fill-opacity="${red}"/>` +
    `<ellipse cx="22" cy="31" rx="${rx}" ry="${ry}" fill="#fff4cf"/>` +
    `<ellipse cx="42" cy="31" rx="${rx}" ry="${ry}" fill="#fff4cf"/>` +
    `<ellipse cx="22" cy="33" rx="${(rx * 0.35).toFixed(1)}" ry="${(ry * 0.5).toFixed(1)}" fill="#0b0606"/>` +
    `<ellipse cx="42" cy="33" rx="${(rx * 0.35).toFixed(1)}" ry="${(ry * 0.5).toFixed(1)}" fill="#0b0606"/>` +
    '</svg>'
  );
}

export function eyeFaviconHref(level) {
  return `data:image/svg+xml,${encodeURIComponent(eyeFaviconSvg(level))}`;
}
