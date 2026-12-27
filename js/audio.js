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

// ============================================================
// 5. ECHO PULSE — Dark sonar & resonant bell SFX
// ============================================================
export function playEchoFire() {
  tone(880, 0.24, "sine", 0.14, 420);
  tone(880, 0.22, "sine", 0.06, 420, 0.14);
  tone(880, 0.18, "sine", 0.03, 420, 0.28);
}
export function playEchoBounce(idx = 0) {
  const f = Math.max(320, 740 - idx * 55);
  tone(f, 0.12, "sine", 0.09, f * 0.85);
}
export function playFoamAbsorb() {
  tone(160, 0.14, "triangle", 0.08, 80);
  noiseBurst(0.1, 0.04, 380, "lowpass");
}
export function playBellWin() {
  [783.99, 1174.66, 1567.98].forEach((n, i) => {
    tone(n, 0.72, "sine", 0.14, null, i * 0.07);
    tone(n * 2, 0.45, "triangle", 0.04, null, i * 0.07);
  });
}

// ============================================================
// 6. MAGNET SHIFT — Polarity hums & field shift SFX
// ============================================================
export function playMagnetToggle(mode) {
  if (mode === "N") tone(220, 0.18, "triangle", 0.12, 330);
  else if (mode === "S") tone(330, 0.18, "sawtooth", 0.08, 175);
  else tone(180, 0.07, "sine", 0.06, 130);
}
export function playMagnetHazard() {
  tone(140, 0.28, "sawtooth", 0.12, 48);
  noiseBurst(0.22, 0.1, 600, "lowpass");
}
export function playMagnetLaunch() {
  tone(260, 0.15, "triangle", 0.1, 480);
}

// ============================================================
// 7. PAPER GLIDER & FAN — Wind whoosh & fan SFX
// ============================================================
export function playWindWhoosh() {
  noiseBurst(0.36, 0.11, 950, "bandpass");
}
export function playFanAdjust() {
  noiseBurst(0.09, 0.06, 1100, "bandpass");
  tone(420, 0.05, "sine", 0.05, 520);
}
export function playGliderLaunch() {
  noiseBurst(0.28, 0.12, 700, "lowpass");
  tone(320, 0.18, "sine", 0.07, 640);
}

// ============================================================
// 8. CHAIN REACTION BOX — Dominoes, springs & switch SFX
// ============================================================
export function playDominoClick(idx = 0) {
  const f = 460 + (idx % 6) * 65;
  tone(f, 0.055, "square", 0.06, f * 0.72);
  noiseBurst(0.035, 0.06, 2200, "bandpass");
}
export function playSpringBoing() {
  tone(190, 0.32, "sine", 0.14, 620);
  tone(290, 0.24, "triangle", 0.06, 510, 0.04);
}
export function playSwitchWin() {
  [523.25, 659.25, 783.99, 1046.5].forEach((n, i) => {
    tone(n, 0.38, "triangle", 0.12, null, i * 0.08);
  });
}

// ============================================================
// 9 & 10. RACING SFX — Engine RPM, Coins, Fuel, Flips, Crash
// ============================================================
let engineOsc = null;
let engineGain = null;

export function setEngineRpm(rpm = 0.2, active = true) {
  if (muted || !active) { stopEngine(); return; }
  const c = getCtx();
  if (!c) return;
  if (!engineOsc) {
    engineOsc = c.createOscillator();
    engineGain = c.createGain();
    const filter = c.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 380;
    engineOsc.type = "sawtooth";
    engineOsc.frequency.value = 58;
    engineGain.gain.value = 0.0001;
    engineOsc.connect(filter);
    filter.connect(engineGain);
    engineGain.connect(c.destination);
    engineOsc.start();
  }
  const targetFreq = 52 + Math.max(0, Math.min(1, rpm)) * 125;
  engineOsc.frequency.setTargetAtTime(targetFreq, c.currentTime, 0.05);
  engineGain.gain.setTargetAtTime(0.055, c.currentTime, 0.06);
}

export function stopEngine() {
  if (engineOsc) {
    try { engineOsc.stop(); engineOsc.disconnect(); } catch {}
    engineOsc = null;
    engineGain = null;
  }
}

export function playCoinPickup() {
  tone(987.77, 0.1, "sine", 0.11);
  tone(1318.5, 0.16, "sine", 0.11, null, 0.055);
}

export function playFuelPickup() {
  tone(392, 0.1, "triangle", 0.1, 523.25);
  tone(587.33, 0.14, "triangle", 0.1, 783.99, 0.07);
}

export function playNitroBoost() {
  noiseBurst(0.28, 0.12, 950, "bandpass");
  tone(140, 0.26, "sawtooth", 0.08, 480);
}

export function playLandingThud() {
  tone(110, 0.12, "triangle", 0.11, 48);
}

export function playFlipBonus() {
  [523.25, 659.25, 783.99, 1046.5].forEach((n, i) => tone(n, 0.22, "sine", 0.11, null, i * 0.05));
}

export function playVehicleCrash() {
  tone(125, 0.28, "sawtooth", 0.14, 36);
  noiseBurst(0.3, 0.14, 580, "lowpass");
}

// ============================================================
// 11–16. COMEDY PHYSICS SFX
// ============================================================
export function playCartoonBonk(intensity = 0.6) {
  tone(180 + intensity * 190, 0.11, "triangle", 0.12 + intensity * 0.04, 72);
  noiseBurst(0.06, 0.08, 1200, "bandpass");
}
export function playSlowMoBoom() {
  tone(110, 0.55, "sawtooth", 0.15, 28);
  tone(55, 0.65, "sine", 0.18, 22);
}
export function playScreamGasp() {
  tone(780, 0.26, "sine", 0.09, 260);
  tone(640, 0.18, "triangle", 0.06, 320, 0.06);
}
export function playPopDetach() {
  tone(420, 0.09, "sine", 0.14, 1080);
  noiseBurst(0.06, 0.08, 2400, "bandpass");
}
export function playArrowTwang() {
  tone(290, 0.14, "sawtooth", 0.08, 145);
  tone(580, 0.08, "triangle", 0.05, 420);
}
export function playWaterSplash() {
  noiseBurst(0.24, 0.11, 1450, "bandpass");
  tone(320, 0.12, "sine", 0.07, 560);
}
export function playBottleClink() {
  tone(920, 0.09, "sine", 0.11, 780);
  tone(1840, 0.06, "triangle", 0.05);
}
export function playCupCrash() {
  for (let i = 0; i < 4; i++) {
    tone(480 + Math.random() * 640, 0.07, "square", 0.055, 210, i * 0.045);
    noiseBurst(0.045, 0.065, 2600, "bandpass", i * 0.045);
  }
}
export function playHammerClang() {
  tone(820, 0.14, "square", 0.065, 360);
  tone(1640, 0.12, "sine", 0.05, 1120);
}
export function playAyyoFall() {
  tone(680, 0.55, "sine", 0.12, 110);
  tone(95, 0.25, "sawtooth", 0.13, 32, 0.45);
  noiseBurst(0.2, 0.12, 420, "lowpass", 0.45);
}

// ============================================================
// 17–21. NEW PHYSICS ARCADE SFX
// ============================================================
export function playSwitchClick() {
  tone(520, 0.08, "triangle", 0.11, 1040);
  tone(1040, 0.12, "sine", 0.08, 1320, 0.05);
}
export function playGravFlip(dir = 1) {
  tone(dir > 0 ? 440 : 220, 0.14, "sine", 0.11, dir > 0 ? 220 : 520);
  noiseBurst(0.08, 0.06, 1200, "bandpass");
}
export function playLiquidPour() {
  noiseBurst(0.26, 0.1, 780, "bandpass");
  tone(260, 0.18, "sine", 0.06, 460);
}
export function playRopeLatch() {
  tone(360, 0.07, "square", 0.06, 620);
  tone(780, 0.09, "sine", 0.08, 520);
}

// ============================================================
// PROCEDURAL BACKGROUND MUSIC — Unique Soundtrack per Game
// Uses a warm DynamicsCompressor + soft echo/delay reverb bus
// ============================================================
let musicTimer = null;
let musicBus = null;
let activeMusicGame = null;
let musicStep = 0;

function ensureMusicBus() {
  const ctx = getCtx();
  if (!ctx) return null;
  if (!musicBus) {
    const master = ctx.createGain();
    master.gain.value = 0.88;

    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -12;
    comp.knee.value = 18;
    comp.ratio.value = 4;

    const delay = ctx.createDelay(0.6);
    delay.delayTime.value = 0.28;
    const fb = ctx.createGain();
    fb.gain.value = 0.28;
    const wet = ctx.createGain();
    wet.gain.value = 0.24;

    const dry = ctx.createGain();
    dry.gain.value = 0.9;

    master.connect(dry);
    master.connect(delay);
    delay.connect(fb);
    fb.connect(delay);
    delay.connect(wet);
    dry.connect(comp);
    wet.connect(comp);
    comp.connect(ctx.destination);

    musicBus = { ctx, input: master, gain: master };
  }
  return musicBus;
}

function mNote(freq, dur, type = "sine", vol = 0.14, attack = 0.02, cutoff = 2800) {
  const bus = ensureMusicBus();
  if (!bus || muted) return;
  const ctx = bus.ctx;
  const now = ctx.currentTime;

  const osc = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const g = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);

  filter.type = "lowpass";
  filter.frequency.setValueAtTime(cutoff, now);

  g.gain.setValueAtTime(0.0001, now);
  g.gain.linearRampToValueAtTime(vol, now + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(attack + 0.04, dur));

  osc.connect(filter);
  filter.connect(g);
  g.connect(bus.input);

  osc.start(now);
  osc.stop(now + dur + 0.05);
}

function mChord(freqs, dur, type = "triangle", vol = 0.045, cutoff = 1100) {
  freqs.forEach((f) => mNote(f, dur, type, vol, 0.22, cutoff));
}

function mTick(freq = 1800, dur = 0.035, vol = 0.025) {
  const bus = ensureMusicBus();
  if (!bus || muted) return;
  const ctx = bus.ctx;
  const now = ctx.currentTime;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const filter = ctx.createBiquadFilter();
  filter.type = "highpass";
  filter.frequency.value = freq;
  const g = ctx.createGain();
  g.gain.setValueAtTime(vol, now);
  g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
  src.connect(filter);
  filter.connect(g);
  g.connect(bus.input);
  src.start(now);
  src.stop(now + dur + 0.02);
}

const SOUNDTRACKS = {
  // 1. Lens & Beam — Dreamy Crystalline Lydian Ambient (86 BPM)
  lens: {
    stepMs: 348,
    play(step) {
      const bar = Math.floor(step / 8) % 4;
      const beat = step % 8;
      const chords = [
        [174.61, 220.0, 261.63, 329.63], // Fmaj7
        [164.81, 196.0, 246.94, 293.66], // Em7
        [146.83, 174.61, 220.0, 261.63], // Dm7
        [130.81, 164.81, 196.0, 246.94], // Cmaj7
      ];
      const arps = [
        [523.25, 659.25, 783.99, 698.46, 523.25, 659.25, 987.77, 783.99],
        [493.88, 587.33, 659.25, 783.99, 587.33, 493.88, 659.25, 739.99],
        [440.0, 523.25, 659.25, 587.33, 440.0, 523.25, 698.46, 659.25],
        [392.0, 493.88, 523.25, 659.25, 493.88, 392.0, 659.25, 523.25],
      ];
      if (beat === 0) {
        mChord(chords[bar], 2.75, "sine", 0.055, 900);
        mNote(chords[bar][0] / 2, 2.5, "sine", 0.1, 0.18, 420);
      }
      if (beat % 2 === 0 || beat === 5 || beat === 7) {
        mNote(arps[bar][beat], 0.85, "sine", 0.068, 0.015, 3200);
      }
      if (beat === 3) {
        mNote(arps[bar][6] * 1.5, 0.65, "triangle", 0.025, 0.01, 4000);
      }
    },
  },

  // 2. Gravity Well — Deep Ethereal Space Synth (68 BPM)
  gravity: {
    stepMs: 440,
    play(step) {
      const bar = Math.floor(step / 8) % 4;
      const beat = step % 8;
      const chords = [
        [110.0, 164.81, 220.0, 261.63], // Am
        [87.31, 130.81, 174.61, 220.0], // F
        [130.81, 196.0, 261.63, 329.63], // C
        [98.0, 146.83, 196.0, 246.94],  // G
      ];
      const pings = [
        [440.0, 523.25, 659.25, 523.25],
        [349.23, 440.0, 523.25, 659.25],
        [523.25, 659.25, 783.99, 659.25],
        [392.0, 493.88, 587.33, 493.88],
      ];
      if (beat === 0) {
        mChord(chords[bar], 3.5, "sawtooth", 0.028, 520);
        mNote(chords[bar][0] / 2, 3.3, "sine", 0.13, 0.4, 240);
      }
      if (beat === 2 || beat === 5 || beat === 7) {
        const idx = beat === 2 ? 0 : beat === 5 ? 1 : 2;
        mNote(pings[bar][idx], 1.25, "sine", 0.055, 0.04, 2400);
      }
      if (beat === 4) {
        mNote(pings[bar][3] * 1.5, 1.4, "triangle", 0.028, 0.06, 2200);
      }
    },
  },

  // 3. Pendulum Rhythm — Warm Kalimba / Marimba Groove (100 BPM)
  pendulum: {
    stepMs: 300,
    play(step) {
      const bar = Math.floor(step / 8) % 4;
      const beat = step % 8;
      const bass = [130.81, 110.0, 174.61, 196.0]; // C A F G
      const melody = [
        [523.25, 0, 659.25, 587.33, 0, 783.99, 659.25, 0],
        [440.0, 0, 523.25, 659.25, 0, 523.25, 440.0, 0],
        [349.23, 440.0, 0, 523.25, 659.25, 0, 523.25, 440.0],
        [392.0, 0, 493.88, 587.33, 0, 659.25, 587.33, 493.88],
      ];
      if (beat === 0 || beat === 4) {
        mNote(bass[bar], 0.42, "triangle", 0.11, 0.01, 700);
      }
      if (beat === 2 || beat === 6) {
        mNote(bass[bar] * 1.5, 0.25, "sine", 0.05, 0.01, 900);
      }
      const n = melody[bar][beat];
      if (n > 0) {
        mNote(n, 0.34, "sine", 0.075, 0.008, 2800);
        mNote(n * 2, 0.16, "triangle", 0.02, 0.006, 3600);
      }
      if (beat % 2 === 1) mTick(3400, 0.025, 0.018);
    },
  },

  // 4. Bridge Snap — Cheerful Acoustic Workshop Groove (108 BPM)
  bridge: {
    stepMs: 278,
    play(step) {
      const bar = Math.floor(step / 8) % 4;
      const beat = step % 8;
      const chords = [
        [196.0, 246.94, 293.66], // G
        [146.83, 220.0, 293.66], // D
        [164.81, 196.0, 246.94], // Em
        [130.81, 196.0, 261.63], // C
      ];
      const bassWalk = [
        [98.0, 123.47, 146.83, 123.47],
        [73.42, 110.0, 146.83, 110.0],
        [82.41, 98.0, 123.47, 98.0],
        [65.41, 98.0, 130.81, 98.0],
      ];
      if (beat % 2 === 0) {
        mNote(bassWalk[bar][beat / 2], 0.34, "triangle", 0.115, 0.01, 620);
      }
      if (beat === 1 || beat === 3 || beat === 6) {
        mChord(chords[bar], 0.24, "triangle", 0.042, 1600);
      }
      if (beat === 0 || beat === 4) {
        mNote(chords[bar][2] * 2, 0.28, "sine", 0.055, 0.01, 2600);
      }
      if (beat === 2 || beat === 6) {
        mTick(2400, 0.032, 0.025);
      } else {
        mTick(4200, 0.018, 0.012);
      }
    },
  },

  // 5. Echo Pulse — Deep Midnight Sonar Ambient (76 BPM)
  echo: {
    stepMs: 394,
    play(step) {
      const bar = Math.floor(step / 8) % 4;
      const beat = step % 8;
      const chords = [
        [146.83, 220.0, 261.63, 349.23], // Dm7
        [130.81, 196.0, 246.94, 329.63], // Cmaj7
        [116.54, 174.61, 220.0, 293.66], // Bbmaj7
        [110.0, 164.81, 220.0, 261.63],  // Am7
      ];
      const sonar = [587.33, 523.25, 440.0, 659.25];
      if (beat === 0) {
        mChord(chords[bar], 3.1, "sine", 0.06, 760);
        mNote(chords[bar][0] / 2, 2.9, "sine", 0.13, 0.25, 280);
      }
      if (beat === 3 || beat === 6) {
        mNote(sonar[bar], 0.9, "sine", 0.085, 0.012, 2800);
      }
      if (beat === 4) {
        mNote(sonar[bar] * 1.5, 0.75, "triangle", 0.03, 0.02, 3400);
      }
    },
  },

  // 6. Magnet Shift — Pulsing Electro-Lab Synth (112 BPM)
  magnet: {
    stepMs: 268,
    play(step) {
      const bar = Math.floor(step / 8) % 4;
      const beat = step % 8;
      const roots = [110.0, 130.81, 146.83, 98.0]; // A C D G
      const arp = [
        [220.0, 329.63, 440.0, 329.63],
        [261.63, 392.0, 523.25, 392.0],
        [293.66, 440.0, 587.33, 440.0],
        [196.0, 293.66, 392.0, 293.66],
      ];
      mNote(roots[bar] / 2, 0.22, "sawtooth", 0.065, 0.01, 480);
      mNote(arp[bar][beat % 4], 0.26, "triangle", 0.065, 0.01, 2200);
      if (beat % 2 === 1) mTick(3200, 0.025, 0.02);
    },
  },

  // 7. Paper Glider & Fan — Breezy Sky Kalimba Waltz (92 BPM)
  glider: {
    stepMs: 326,
    play(step) {
      const bar = Math.floor(step / 8) % 4;
      const beat = step % 8;
      const pads = [
        [261.63, 329.63, 392.0], // C
        [196.0, 246.94, 392.0],  // G/B
        [220.0, 261.63, 329.63], // Am
        [174.61, 220.0, 261.63], // F
      ];
      const breeze = [
        [523.25, 659.25, 783.99, 1046.5],
        [493.88, 587.33, 783.99, 987.77],
        [440.0, 523.25, 659.25, 880.0],
        [349.23, 440.0, 523.25, 698.46],
      ];
      if (beat === 0) mChord(pads[bar], 2.5, "sine", 0.052, 1300);
      if (beat % 2 === 0) mNote(breeze[bar][beat / 2], 0.72, "sine", 0.068, 0.02, 3400);
      if (beat === 5) mNote(breeze[bar][2] * 1.5, 0.45, "triangle", 0.025, 0.015, 3800);
    },
  },

  // 8. Chain Reaction Box — Playful Toy-Clockwork Groove (116 BPM)
  chain: {
    stepMs: 258,
    play(step) {
      const bar = Math.floor(step / 8) % 4;
      const beat = step % 8;
      const bass = [196.0, 146.83, 164.81, 130.81]; // G D Em C
      const mel = [
        [392.0, 493.88, 587.33, 493.88, 659.25, 587.33, 493.88, 392.0],
        [293.66, 369.99, 440.0, 587.33, 440.0, 369.99, 440.0, 493.88],
        [329.63, 392.0, 493.88, 659.25, 493.88, 392.0, 493.88, 587.33],
        [261.63, 329.63, 392.0, 523.25, 659.25, 523.25, 392.0, 329.63],
      ];
      if (beat % 2 === 0) mNote(bass[bar], 0.25, "triangle", 0.1, 0.01, 680);
      mNote(mel[bar][beat], 0.22, "sine", 0.068, 0.008, 3000);
      if (beat % 2 === 1) mTick(2900, 0.028, 0.026);
    },
  },

  // 9. Physics Car Race — Driving Country-Rock Bass Groove (124 BPM)
  car: {
    stepMs: 242,
    play(step) {
      const bar = Math.floor(step / 8) % 4;
      const beat = step % 8;
      const roots = [110.0, 146.83, 164.81, 130.81]; // A D E C
      const riffs = [
        [440.0, 0, 523.25, 440.0, 392.0, 0, 440.0, 523.25],
        [587.33, 0, 659.25, 587.33, 523.25, 0, 440.0, 523.25],
        [659.25, 0, 587.33, 523.25, 493.88, 0, 523.25, 587.33],
        [523.25, 0, 392.0, 440.0, 523.25, 0, 493.88, 440.0],
      ];
      mNote(roots[bar] / (beat % 2 === 0 ? 2 : 1), 0.2, "triangle", 0.11, 0.01, 680);
      const r = riffs[bar][beat];
      if (r > 0) mNote(r, 0.22, "triangle", 0.07, 0.01, 2400);
      if (beat % 2 === 1) mTick(3100, 0.03, 0.028);
    },
  },

  // 10. Stunt Bike Race — High-Energy Stunt Synth Beat (132 BPM)
  bike: {
    stepMs: 227,
    play(step) {
      const bar = Math.floor(step / 8) % 4;
      const beat = step % 8;
      const roots = [164.81, 130.81, 196.0, 146.83]; // E C G D
      const lead = [659.25, 783.99, 659.25, 987.77, 880.0, 783.99, 659.25, 587.33];
      mNote(roots[bar] / 2, 0.19, "sawtooth", 0.08, 0.01, 560);
      if (beat % 2 === 0 || beat === 7) mNote(lead[beat], 0.18, "triangle", 0.072, 0.008, 2800);
      if (beat === 2 || beat === 6) mTick(2400, 0.038, 0.034);
      else mTick(4400, 0.018, 0.018);
    },
  },

  // 11. Ragdoll Dismount — Slapstick Funk Bounce (118 BPM)
  ragdoll: {
    stepMs: 254,
    play(step) {
      const bar = Math.floor(step / 8) % 4;
      const beat = step % 8;
      const bass = [146.83, 174.61, 130.81, 196.0];
      const lead = [587.33, 0, 698.46, 523.25, 659.25, 0, 587.33, 440.0];
      mNote(bass[bar] / (beat % 2 ? 1 : 2), 0.2, "sawtooth", 0.08, 0.01, 620);
      if (lead[beat]) mNote(lead[beat], 0.18, "triangle", 0.075, 0.008, 2800);
      if (beat % 2 === 1) mTick(2800, 0.03, 0.028);
    },
  },

  // 12. Wheel Chaos — Goofy Circus-Skate Punk (138 BPM)
  wheels: {
    stepMs: 217,
    play(step) {
      const bar = Math.floor(step / 8) % 4;
      const beat = step % 8;
      const roots = [130.81, 146.83, 164.81, 196.0];
      const mel = [523.25, 659.25, 783.99, 659.25, 587.33, 739.99, 880.0, 739.99];
      mNote(roots[bar] / 2, 0.16, "square", 0.055, 0.01, 700);
      if (beat % 2 === 0 || beat === 5) mNote(mel[beat], 0.15, "triangle", 0.068, 0.008, 2900);
      mTick(beat % 2 ? 2400 : 4200, 0.024, 0.024);
    },
  },

  // 13. Wobbly Battle — Epic Silly Medieval March (112 BPM)
  tabs: {
    stepMs: 268,
    play(step) {
      const bar = Math.floor(step / 8) % 4;
      const beat = step % 8;
      const chords = [
        [146.83, 220.0, 293.66],
        [130.81, 196.0, 261.63],
        [116.54, 174.61, 233.08],
        [130.81, 196.0, 261.63],
      ];
      if (beat % 4 === 0) mChord(chords[bar], 0.9, "sawtooth", 0.042, 850);
      if (beat === 0 || beat === 3 || beat === 6) mNote(chords[bar][0] / 2, 0.28, "triangle", 0.12, 0.01, 480);
      mNote(chords[bar][beat % 3] * 2, 0.18, "triangle", 0.06, 0.01, 2200);
      if (beat === 2 || beat === 6) mTick(1800, 0.04, 0.032);
    },
  },

  // 14. Bottle Flip Twist — Lo-fi Chill Bounce (96 BPM)
  bottle: {
    stepMs: 312,
    play(step) {
      const bar = Math.floor(step / 8) % 4;
      const beat = step % 8;
      const chords = [
        [220.0, 261.63, 329.63, 392.0],
        [174.61, 220.0, 261.63, 329.63],
        [196.0, 246.94, 293.66, 392.0],
        [164.81, 196.0, 246.94, 329.63],
      ];
      if (beat === 0) mChord(chords[bar], 2.2, "sine", 0.052, 1100);
      if (beat === 0 || beat === 5) mNote(chords[bar][0] / 2, 0.45, "sine", 0.12, 0.02, 360);
      if (beat % 2 === 1) mTick(3600, 0.022, 0.02);
    },
  },

  // 15. Cup Stack Fail — Tiptoe Suspense Pizzicato (104 BPM)
  cupstack: {
    stepMs: 288,
    play(step) {
      const beat = step % 8;
      const walk = [261.63, 0, 311.13, 0, 329.63, 349.23, 392.0, 0];
      if (walk[beat]) mNote(walk[beat], 0.18, "triangle", 0.085, 0.008, 2200);
      if (beat === 0 || beat === 4) mNote(130.81, 0.25, "sine", 0.1, 0.01, 480);
      mTick(3800, 0.02, 0.016);
    },
  },

  // 16. Hammer Climb — Determined Mountain Banjo Pulse (92 BPM)
  hammer: {
    stepMs: 326,
    play(step) {
      const bar = Math.floor(step / 8) % 4;
      const beat = step % 8;
      const roots = [110.0, 130.81, 146.83, 164.81];
      const pluck = [440.0, 523.25, 440.0, 392.0, 440.0, 659.25, 587.33, 523.25];
      if (beat % 2 === 0) mNote(roots[bar], 0.3, "triangle", 0.11, 0.01, 560);
      mNote(pluck[beat], 0.24, "sine", 0.068, 0.008, 2600);
      if (beat === 2 || beat === 6) mTick(2100, 0.032, 0.022);
    },
  },

  // 17. MagBot Lab — Clean Cyber Magnetic Pulse (114 BPM)
  magbot: {
    stepMs: 263,
    play(step) {
      const bar = Math.floor(step / 8) % 4;
      const beat = step % 8;
      const roots = [110.0, 146.83, 130.81, 98.0];
      const arp = [440.0, 523.25, 659.25, 523.25];
      mNote(roots[bar] / 2, 0.22, "sawtooth", 0.065, 0.01, 520);
      mNote(arp[beat % 4], 0.22, "sine", 0.065, 0.01, 2800);
      if (beat % 2 === 1) mTick(3400, 0.024, 0.022);
    },
  },

  // 18. Gravity Flip Run — Fast Synthwave Runner (142 BPM)
  gravrun: {
    stepMs: 211,
    play(step) {
      const bar = Math.floor(step / 8) % 4;
      const beat = step % 8;
      const roots = [130.81, 164.81, 196.0, 146.83];
      const lead = [523.25, 659.25, 783.99, 1046.5, 783.99, 659.25, 587.33, 659.25];
      mNote(roots[bar] / 2, 0.16, "sawtooth", 0.085, 0.008, 680);
      if (beat % 2 === 0 || beat === 7) mNote(lead[beat], 0.16, "triangle", 0.072, 0.008, 3200);
      mTick(beat % 2 ? 2600 : 4400, 0.022, 0.025);
    },
  },

  // 19. Density Tank — Underwater Glass Ambient (74 BPM)
  buoyancy: {
    stepMs: 405,
    play(step) {
      const bar = Math.floor(step / 8) % 4;
      const beat = step % 8;
      const chords = [
        [174.61, 220.0, 261.63],
        [146.83, 196.0, 220.0],
        [130.81, 164.81, 196.0],
        [164.81, 196.0, 246.94],
      ];
      if (beat === 0) mChord(chords[bar], 3.1, "sine", 0.06, 900);
      if (beat === 2 || beat === 5) mNote(chords[bar][beat % 3] * 2, 0.9, "sine", 0.06, 0.04, 2400);
    },
  },

  // 20. Pendulum Swing — Breezy Sky Momentum Groove (108 BPM)
  swing: {
    stepMs: 278,
    play(step) {
      const bar = Math.floor(step / 8) % 4;
      const beat = step % 8;
      const roots = [146.83, 110.0, 196.0, 130.81];
      const mel = [587.33, 0, 659.25, 783.99, 659.25, 0, 587.33, 493.88];
      if (beat % 2 === 0) mNote(roots[bar], 0.28, "triangle", 0.1, 0.01, 640);
      if (mel[beat]) mNote(mel[beat], 0.28, "sine", 0.072, 0.01, 2800);
      if (beat === 2 || beat === 6) mTick(2800, 0.028, 0.02);
    },
  },

  // 21. Prism & Shadow — Ethereal Crystal Refraction (82 BPM)
  prism: {
    stepMs: 365,
    play(step) {
      const bar = Math.floor(step / 8) % 4;
      const beat = step % 8;
      const chords = [
        [164.81, 196.0, 246.94, 329.63],
        [130.81, 164.81, 196.0, 261.63],
        [146.83, 174.61, 220.0, 293.66],
        [123.47, 146.83, 196.0, 246.94],
      ];
      if (beat === 0) mChord(chords[bar], 2.8, "sine", 0.055, 1100);
      if (beat % 2 === 0 || beat === 5) mNote(chords[bar][beat % 4] * 2, 0.85, "triangle", 0.052, 0.015, 3600);
    },
  },
};

export function startGameMusic(gameId) {
  stopGameMusic();
  const track = SOUNDTRACKS[gameId];
  if (!track) return;
  activeMusicGame = gameId;
  musicStep = 0;

  if (!muted) {
    ensureMusicBus();
    track.play(musicStep++);
  }

  musicTimer = setInterval(() => {
    if (muted || activeMusicGame !== gameId) return;
    track.play(musicStep++);
  }, track.stepMs);
}

export function stopGameMusic() {
  if (musicTimer !== null) {
    clearInterval(musicTimer);
    musicTimer = null;
  }
  activeMusicGame = null;
}

export function syncMusicMute(isMutedNow) {
  muted = Boolean(isMutedNow);
  if (musicBus && musicBus.ctx) {
    musicBus.gain.gain.setTargetAtTime(muted ? 0.0001 : 0.88, musicBus.ctx.currentTime, 0.06);
  }
}
