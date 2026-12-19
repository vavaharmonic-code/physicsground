/* Web Audio API synthesizer — unique sound palettes strictly inside each game */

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

function tone(freq, dur, type = "sine", vol = 0.12, slideTo = null, delay = 0) {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(Math.max(20, freq), now);
  if (slideTo !== null) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + dur);
  }
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(vol, now + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + dur + 0.02);
}

function noiseBurst(dur = 0.12, vol = 0.08, cutoffHz = 1200, filterType = "bandpass", delay = 0) {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;

  const src = ctx.createBufferSource();
  src.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = filterType;
  filter.frequency.setValueAtTime(cutoffHz, now);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(vol, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

  src.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  src.start(now);
  src.stop(now + dur + 0.02);
}

// ============================================================
// Generic fallback / test chime (hub buttons stay silent)
// ============================================================
export function playClick() {
  tone(500, 0.04, "triangle", 0.05, 420);
}

// ============================================================
// 1. LENS & BEAM — Crystalline glass & optical synth palette
// ============================================================
export function playOpticsRotate() {
  tone(1040, 0.032, "sine", 0.045, 920);
}

export function playOpticsPlace() {
  tone(740, 0.08, "sine", 0.07, 980);
}

export function playGemPing(index = 0) {
  const notes = [1046.5, 1318.5, 1567.98, 1760];
  const f = notes[Math.abs(index) % notes.length];
  tone(f, 0.34, "sine", 0.11);
  tone(f * 1.5, 0.22, "triangle", 0.04);
}

export function playLaserLock() {
  tone(660, 0.16, "sine", 0.08, 1320);
}

export function playOpticsWin() {
  [659.25, 987.77, 1318.5, 1567.98].forEach((n, i) => {
    tone(n, 0.42, "sine", 0.1, null, i * 0.085);
    tone(n * 2, 0.24, "triangle", 0.025, null, i * 0.085);
  });
}

// ============================================================
// 2. GRAVITY WELL — Deep space synth & thruster palette
// ============================================================
export function playProbeLaunch() {
  tone(110, 0.3, "sawtooth", 0.075, 440);
  noiseBurst(0.24, 0.075, 700, "lowpass");
}

export function playOrbitCheckpoint(index = 0) {
  const notes = [392.0, 493.88, 587.33, 783.99];
  const f = notes[Math.abs(index) % notes.length];
  tone(f, 0.45, "sine", 0.12);
  tone(f * 0.5, 0.5, "triangle", 0.06);
}

export function playSlingshotWhoosh() {
  tone(220, 0.18, "sine", 0.05, 520);
}

export function playProbeCrash() {
  tone(150, 0.26, "sawtooth", 0.1, 42);
  noiseBurst(0.28, 0.11, 520, "lowpass");
}

export function playOrbitWin() {
  [261.63, 392.0, 523.25, 659.25, 783.99].forEach((n, i) => {
    tone(n, 0.52, "sine", 0.09, null, i * 0.08);
  });
}

// ============================================================
// 3. PENDULUM RHYTHM — Marimba, cradle click & harmonic chimes
// ============================================================
const PENTATONIC = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];

export function playBeatTick(accent = false) {
  tone(accent ? 820 : 540, 0.042, "triangle", accent ? 0.06 : 0.032, accent ? 620 : 440);
}

export function playPendulumRelease() {
  tone(420, 0.07, "sine", 0.07, 260);
}

export function playCradleStrike() {
  tone(1420, 0.045, "square", 0.045, 760);
  tone(280, 0.08, "triangle", 0.08, 160);
}

export function playChime(index = 0, perfect = false) {
  const f = PENTATONIC[Math.abs(index) % PENTATONIC.length];
  tone(f, perfect ? 0.65 : 0.45, "sine", perfect ? 0.14 : 0.11);
  tone(f * 2, perfect ? 0.42 : 0.28, "triangle", perfect ? 0.06 : 0.035);
  if (perfect) tone(f * 3, 0.24, "sine", 0.03, null, 0.02);
}

export function playRhythmMiss() {
  tone(235, 0.18, "triangle", 0.085, 145);
}

export function playRhythmWin() {
  [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((n, i) => {
    tone(n, 0.46, "sine", 0.1, null, i * 0.075);
  });
}

// ============================================================
// 4. BRIDGE SNAP — Rivets, stress creaks, metallic snap & truck
// ============================================================
export function playBeamPlace(mat = "steel") {
  if (mat === "road") {
    tone(180, 0.08, "triangle", 0.1, 110);
    noiseBurst(0.05, 0.05, 600, "lowpass");
  } else {
    tone(620, 0.065, "triangle", 0.075, 480);
    tone(1240, 0.035, "sine", 0.04);
  }
}

export function playBeamErase() {
  tone(320, 0.06, "triangle", 0.06, 190);
}

export function playTruckStart() {
  tone(95, 0.22, "sawtooth", 0.065, 130);
  noiseBurst(0.18, 0.05, 420, "lowpass");
}

export function playStressCreak() {
  tone(260, 0.09, "sawtooth", 0.032, 185);
}

export function playSnap() {
  tone(240, 0.14, "sawtooth", 0.14, 48);
  tone(1100, 0.06, "square", 0.06, 220);
  noiseBurst(0.14, 0.13, 1800, "bandpass");
}

export function playBridgeCollapse() {
  tone(120, 0.3, "sawtooth", 0.11, 38);
  noiseBurst(0.32, 0.12, 380, "lowpass", 0.04);
}

export function playBridgeWin() {
  [392.0, 493.88, 587.33, 783.99].forEach((n, i) => {
    tone(n, 0.36, "triangle", 0.11, null, i * 0.09);
  });
}

// Legacy aliases (keep safe imports)
export function playBounce(intensity = 0.6) {
  tone(200 + intensity * 220, 0.08, "triangle", 0.07, 130);
}
export function playLaserHit() { playGemPing(0); }
export function playLaunch() { playProbeLaunch(); }
export function playFail() { playRhythmMiss(); }
export function playWin() { playOpticsWin(); }
