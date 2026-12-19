/* Web Audio API synthesizer for tactile physics SFX (zero external audio files) */

let audioCtx = null;
let muted = false;

export function setMuted(val) {
  muted = Boolean(val);
}

export function isMuted() {
  return muted;
}

function getCtx() {
  if (muted) return null;
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    audioCtx = new AC();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function tone(freq, dur, type = "sine", vol = 0.12, slideTo = null) {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (slideTo !== null) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + dur);
  }
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(vol, now + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + dur + 0.02);
}

export function playClick() {
  tone(520, 0.055, "triangle", 0.07, 420);
}

export function playBounce(intensity = 0.6) {
  const vol = Math.min(0.14, 0.04 + intensity * 0.08);
  tone(220 + intensity * 240, 0.09, "triangle", vol, 140);
}

export function playBeatTick(accent = false) {
  tone(accent ? 880 : 620, 0.04, "sine", accent ? 0.055 : 0.03);
}

const PENTATONIC = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];

export function playChime(index = 0) {
  const f = PENTATONIC[Math.abs(index) % PENTATONIC.length];
  tone(f, 0.55, "sine", 0.13);
  tone(f * 2, 0.35, "triangle", 0.045);
}

export function playLaserHit() {
  tone(784, 0.14, "sine", 0.09, 1175);
}

export function playLaunch() {
  tone(180, 0.24, "sawtooth", 0.06, 520);
}

export function playSnap() {
  tone(190, 0.14, "sawtooth", 0.12, 48);
  tone(920, 0.05, "square", 0.04, 180);
}

export function playFail() {
  tone(300, 0.16, "triangle", 0.1, 210);
  setTimeout(() => tone(210, 0.24, "triangle", 0.09, 130), 120);
}

export function playWin() {
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((n, idx) => {
    setTimeout(() => tone(n, 0.38, "triangle", 0.11), idx * 95);
  });
}
