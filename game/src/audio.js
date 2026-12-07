// Lamplight at Gull Rock — tiny synthesized sounds: a click, a success chime and the
// win arpeggio. No audio files, no network: every note is an oscillator.

let audioContext = null;

function context() {
  if (audioContext) return audioContext;
  try {
    const Ctor = window.AudioContext ?? window.webkitAudioContext;
    if (!Ctor) return null;
    audioContext = new Ctor();
  } catch {
    return null;
  }
  return audioContext;
}

function tone(frequency, startAt, duration, volume) {
  const ctx = context();
  if (!ctx || ctx.state === 'suspended') return;
  try {
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.type = 'sine';
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(volume, ctx.currentTime + startAt);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + startAt + duration);
    oscillator.connect(gain);
    gain.connect(ctx.destination);
    oscillator.start(ctx.currentTime + startAt);
    oscillator.stop(ctx.currentTime + startAt + duration);
  } catch {
    // A browser that refuses sound never breaks the game.
  }
}

/** A soft wooden click for any hotspot. */
export function playClick() {
  tone(620, 0, 0.07, 0.08);
}

/** A warm two-note chime when a puzzle step lands. */
export function playSuccess() {
  tone(523.25, 0, 0.18, 0.12);
  tone(783.99, 0.09, 0.28, 0.12);
}

/** The lamp catching: a rising third. */
export function playIgnite() {
  tone(392, 0, 0.15, 0.12);
  tone(493.88, 0.1, 0.15, 0.12);
  tone(587.33, 0.2, 0.35, 0.14);
}

/** The win arpeggio: the light is back. */
export function playWin() {
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((note, index) => tone(note, index * 0.12, 0.4, 0.13));
}
