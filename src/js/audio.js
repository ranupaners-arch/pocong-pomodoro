// Scare sound. Synthesized with Web Audio, so there is no asset file to ship or license.
// Browsers only allow audio after a user gesture: call prime() from a click (Start).
// If audio is unavailable, playSting() returns false and the visual scare still runs.

export const STING_SECONDS = 1.1;

export function createAudio(win = window) {
  let ctx = null;

  function prime() {
    try {
      const Ctx = win.AudioContext || win.webkitAudioContext;
      if (!Ctx) return;
      ctx ??= new Ctx();
      if (ctx.state === 'suspended') ctx.resume();
    } catch {
      ctx = null;
    }
  }

  function playSting() {
    if (!ctx || ctx.state !== 'running') return false;
    try {
      const t = ctx.currentTime;
      const end = t + STING_SECONDS;

      const master = ctx.createGain();
      master.gain.setValueAtTime(0.0001, t);
      master.gain.exponentialRampToValueAtTime(0.28, t + 0.03);
      master.gain.exponentialRampToValueAtTime(0.0001, end);
      master.connect(ctx.destination);

      // Low falling growl
      const growl = ctx.createOscillator();
      growl.type = 'sawtooth';
      growl.frequency.setValueAtTime(220, t);
      growl.frequency.exponentialRampToValueAtTime(48, end);
      const lowpass = ctx.createBiquadFilter();
      lowpass.type = 'lowpass';
      lowpass.frequency.value = 700;
      growl.connect(lowpass).connect(master);

      // Thin eerie shriek on top, shorter
      const shriek = ctx.createOscillator();
      shriek.type = 'sine';
      shriek.frequency.setValueAtTime(900, t);
      shriek.frequency.exponentialRampToValueAtTime(380, t + 0.5);
      const shriekGain = ctx.createGain();
      shriekGain.gain.setValueAtTime(0.35, t);
      shriekGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);
      shriek.connect(shriekGain).connect(master);

      growl.start(t);
      shriek.start(t);
      growl.stop(end);
      shriek.stop(end);
      return true;
    } catch {
      return false;
    }
  }

  return { prime, playSting };
}
