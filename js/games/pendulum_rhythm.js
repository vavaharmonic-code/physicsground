/* Pendulum Rhythm — Momentum & beat-timing musical physics arcade */
import { playBeatTick, playChime, playCradleStrike, playPendulumRelease, playRhythmMiss, playRhythmWin } from "../audio.js";

const W = 360;
const H = 460;

export const PENDULUM_LEVELS = [
  {
    name: "First Chime",
    hint: "Tap anywhere when the swinging bob passes directly above the glowing teal target!",
    bpm: 78,
    hitsNeeded: 3,
    maxMisses: 4,
    length: 155,
    amp: 0.92,
    speed: 1.0,
    targetSpeed: 0,
    targetRadius: 30,
    cradle: false,
  },
  {
    name: "Momentum Strike",
    hint: "Time your tap so the dropping bob strikes the center cradle ball and sends it into the chime!",
    bpm: 90,
    hitsNeeded: 4,
    maxMisses: 4,
    length: 150,
    amp: 0.98,
    speed: 1.15,
    targetSpeed: 0,
    targetRadius: 28,
    cradle: true,
  },
  {
    name: "Moving Beat",
    hint: "The target glides with the rhythm — lead your release slightly ahead of it.",
    bpm: 96,
    hitsNeeded: 4,
    maxMisses: 4,
    length: 145,
    amp: 1.02,
    speed: 1.25,
    targetSpeed: 1.1,
    targetRadius: 27,
    cradle: false,
  },
  {
    name: "Fast Tempo",
    hint: "Higher BPM! Watch the pulsing beat ring and aim for consecutive PERFECT chimes.",
    bpm: 112,
    hitsNeeded: 5,
    maxMisses: 4,
    length: 138,
    amp: 1.06,
    speed: 1.48,
    targetSpeed: 1.45,
    targetRadius: 25,
    cradle: true,
  },
  {
    name: "Symphony Finale",
    hint: "Master swing momentum and fast target motion to ring all 6 harmonic chimes!",
    bpm: 120,
    hitsNeeded: 6,
    maxMisses: 5,
    length: 132,
    amp: 1.1,
    speed: 1.62,
    targetSpeed: 1.75,
    targetRadius: 24,
    cradle: true,
  },
];

// Expand to 15 escalating rhythm & momentum levels
const _PEND_NAMES = [
  "Echo Waltz", "Silver Swing", "Cradle Rush", "Pulse Drift", "Golden Beat",
  "Rapid Chime", "Arc Maestro", "Momentum Wave", "Tempo Storm", "Grand Carillon"
];
for (let i = 0; i < 10; i++) {
  PENDULUM_LEVELS.push({
    name: _PEND_NAMES[i],
    hint: "Listen to the beat pulse and release the swinging bob slightly ahead of the target!",
    bpm: 102 + i * 5,
    hitsNeeded: 5 + Math.floor(i / 2),
    maxMisses: i < 5 ? 5 : 4,
    length: Math.max(118, 146 - i * 2),
    amp: Math.min(1.22, 1.0 + i * 0.022),
    speed: +(1.25 + i * 0.08).toFixed(2),
    targetSpeed: +(1.1 + i * 0.14).toFixed(2),
    targetRadius: Math.max(20, 27 - Math.floor(i / 2)),
    cradle: i % 2 === 0 || i >= 6,
  });
}

export function createPendulumRhythmGame(ctx, api) {
  let levelIdx = 0;
  let sandbox = false;
  let level = null;
  let pivot = { x: W / 2, y: 58 };
  let theta = 0.85;
  let omega = 0;
  let bob = { x: 0, y: 0, vx: 0, vy: 0, released: false };
  let target = { x: W / 2, y: 378 };
  let cradleBob = { x: W / 2, y: 378, vx: 0, active: false };
  let hits = 0;
  let perfects = 0;
  let misses = 0;
  let score = 0;
  let time = 0;
  let beatTimer = 0;
  let beatIndex = 0;
  let beatPulse = 0;
  let won = false;
  let ripples = [];
  let floats = [];
  let gravityScale = 1.0;
  let sandboxBobs = [];

  function resetSwing() {
    bob.released = false;
    bob.vx = 0;
    bob.vy = 0;
    cradleBob.x = W / 2;
    cradleBob.vx = 0;
    cradleBob.active = false;
  }

  function loadLevel(idx, isSandbox = false) {
    sandbox = isSandbox;
    levelIdx = Math.max(0, Math.min(PENDULUM_LEVELS.length - 1, idx));
    if (sandbox) {
      level = {
        name: "Rhythm Sandbox",
        hint: "Tap to release musical pendulums and tweak gravity for hypnotic polyrhythms!",
        bpm: 96,
        hitsNeeded: 999,
        maxMisses: 999,
        length: 145,
        amp: 1.0,
        speed: 1.2,
        targetSpeed: 0.9,
        targetRadius: 30,
        cradle: true,
      };
    } else {
      level = PENDULUM_LEVELS[levelIdx];
    }
    theta = level.amp;
    omega = 0;
    hits = 0;
    perfects = 0;
    misses = 0;
    score = 0;
    beatTimer = 0;
    beatIndex = 0;
    won = false;
    ripples = [];
    floats = [];
    sandboxBobs = [];
    gravityScale = 1.0;
    resetSwing();
    updateUI();
  }

  function updateUI() {
    if (sandbox) {
      api.setBanner(
        `<span><strong>Rhythm Sandbox</strong></span><span>Chimes: ${hits} • Gravity: ${gravityScale.toFixed(1)}x</span>`
      );
      api.setControls(`
        <button class="ctrl-btn" data-act="grav-down">Gravity -</button>
        <button class="ctrl-btn primary" data-act="release">Strike!</button>
        <button class="ctrl-btn" data-act="grav-up">Gravity +</button>
      `, onControlClick);
    } else {
      api.setBanner(
        `<span><strong>${level.name}</strong></span><span>Hits: ${hits}/${level.hitsNeeded} • Miss: ${misses}/${level.maxMisses}</span>`
      );
      api.setControls(`
        <span class="ctrl-stat">Score: ${score}</span>
        <button class="ctrl-btn primary" data-act="release">Release Bob</button>
        <span class="ctrl-stat">${level.bpm} BPM</span>
      `, onControlClick);
    }
  }

  function triggerRelease() {
    if (won) return;
    if (bob.released) return;
    bob.released = true;
    // Tangential release velocity from pendulum angular velocity
    const len = level.length;
    bob.vx = omega * len * Math.cos(theta) * 0.72;
    bob.vy = -omega * len * Math.sin(theta) * 0.45 + 95;
    playPendulumRelease();
  }

  function onControlClick(act) {
    if (act === "release") triggerRelease();
    else if (act === "grav-down") {
      gravityScale = Math.max(0.5, +(gravityScale - 0.2).toFixed(1));
      updateUI();
    } else if (act === "grav-up") {
      gravityScale = Math.min(1.8, +(gravityScale + 0.2).toFixed(1));
      updateUI();
    }
  }

  function onPointerDown() {
    triggerRelease();
  }

  function onPointerMove() {}
  function onPointerUp() {}

  function spawnRipple(x, y, color = "#5EEAD4") {
    ripples.push({ x, y, r: 12, alpha: 1, color });
  }

  function spawnFloat(x, y, text, color) {
    floats.push({ x, y, text, color, life: 1 });
  }

  function registerHit(hitX, hitY) {
    const onBeat = beatPulse > 0.35;
    hits += 1;
    if (onBeat) {
      perfects += 1;
      score += 300;
      spawnFloat(hitX, hitY - 26, "PERFECT! +300", "#FEF08A");
      spawnRipple(hitX, hitY, "#FDE047");
    } else {
      score += 150;
      spawnFloat(hitX, hitY - 26, "GOOD! +150", "#CCFBF1");
      spawnRipple(hitX, hitY, "#5EEAD4");
    }
    playChime(hits, onBeat);

    if (!sandbox && hits >= level.hitsNeeded) {
      won = true;
      playRhythmWin();
      const stars = misses === 0 && perfects >= Math.ceil(level.hitsNeeded / 2)
        ? 3
        : misses <= 1
        ? 2
        : 1;
      api.onWin({ stars, score, title: stars === 3 ? "Harmonic Master!" : "Rhythm Cleared!" });
    }
    updateUI();
  }

  function registerMiss() {
    misses += 1;
    playRhythmMiss();
    spawnFloat(bob.x, Math.min(H - 50, bob.y - 16), "MISS", "#FCA5A5");
    if (!sandbox && misses >= level.maxMisses) {
      api.onLose({ message: "Out of misses! Watch the beat ring and release slightly earlier." });
      resetSwing();
      hits = 0;
      perfects = 0;
      misses = 0;
      score = 0;
    }
    updateUI();
  }

  function update(dt) {
    const clampedDt = Math.min(dt, 0.033);
    time += clampedDt;

    // Beat metronome
    const beatInterval = 60 / level.bpm;
    beatTimer += clampedDt;
    if (beatTimer >= beatInterval) {
      beatTimer -= beatInterval;
      beatPulse = 1;
      beatIndex += 1;
      playBeatTick(beatIndex % 4 === 0);
    } else {
      beatPulse = Math.max(0, beatPulse - clampedDt * 2.4);
    }

    // Pendulum swing physics: alpha = -(g/L)*sin(theta)
    const gAcc = 780 * gravityScale * level.speed;
    const alpha = -(gAcc / level.length) * Math.sin(theta);
    omega += alpha * clampedDt;
    theta += omega * clampedDt;
    // Keep swing amplitude lively
    const energy = 0.5 * omega * omega + (gAcc / level.length) * (1 - Math.cos(theta));
    const targetEnergy = (gAcc / level.length) * (1 - Math.cos(level.amp));
    if (energy < targetEnergy * 0.96) omega *= 1.015;
    if (energy > targetEnergy * 1.08) omega *= 0.985;

    const swingX = pivot.x + Math.sin(theta) * level.length;
    const swingY = pivot.y + Math.cos(theta) * level.length;

    // Target oscillation
    if (level.targetSpeed > 0) {
      target.x = W / 2 + Math.sin(time * level.targetSpeed) * 95;
    } else {
      target.x = W / 2;
    }

    // Update released bob
    if (bob.released) {
      bob.vy += 580 * gravityScale * clampedDt;
      bob.x += bob.vx * clampedDt;
      bob.y += bob.vy * clampedDt;

      // Cradle momentum transfer bounce
      if (level.cradle && !cradleBob.active && Math.hypot(bob.x - cradleBob.x, bob.y - cradleBob.y) <= 30) {
        cradleBob.active = true;
        cradleBob.vx = (bob.vx * 0.85) + (Math.abs(bob.vx) < 20 ? 150 : 0);
        playCradleStrike();
        spawnRipple(cradleBob.x, cradleBob.y, "#A7F3D0");
        registerHit(target.x, target.y);
        resetSwing();
      } else if (!level.cradle && Math.hypot(bob.x - target.x, bob.y - target.y) <= level.targetRadius + 18) {
        registerHit(target.x, target.y);
        resetSwing();
      } else if (bob.y > H + 30 || bob.x < -30 || bob.x > W + 30) {
        registerMiss();
        resetSwing();
      }
    } else {
      bob.x = swingX;
      bob.y = swingY;
    }

    // Ripples & floating text
    ripples.forEach((r) => {
      r.r += clampedDt * 95;
      r.alpha -= clampedDt * 1.8;
    });
    ripples = ripples.filter((r) => r.alpha > 0);

    floats.forEach((f) => {
      f.y -= clampedDt * 42;
      f.life -= clampedDt * 1.25;
    });
    floats = floats.filter((f) => f.life > 0);
  }

  function render() {
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#0F766E");
    bg.addColorStop(0.55, "#0D9488");
    bg.addColorStop(1, "#064E3B");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle concentric rhythm rings behind target
    ctx.strokeStyle = `rgba(167, 243, 208, ${(0.12 + beatPulse * 0.25).toFixed(2)})`;
    ctx.lineWidth = 2 + beatPulse * 2;
    ctx.beginPath();
    ctx.arc(target.x, target.y, level.targetRadius + 14 + beatPulse * 14, 0, Math.PI * 2);
    ctx.stroke();

    // Swinging arc guide
    if (api.showGuides()) {
      ctx.strokeStyle = "rgba(204, 251, 241, 0.22)";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 6]);
      ctx.beginPath();
      ctx.arc(pivot.x, pivot.y, level.length, Math.PI / 2 - level.amp, Math.PI / 2 + level.amp);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Top mount bar
    ctx.fillStyle = "#CCFBF1";
    ctx.beginPath();
    ctx.roundRect(pivot.x - 54, pivot.y - 10, 108, 12, 6);
    ctx.fill();

    // Aim drop line preview from bob
    if (!bob.released && api.showGuides()) {
      ctx.strokeStyle = "rgba(255,255,255,0.22)";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 6]);
      ctx.beginPath();
      ctx.moveTo(bob.x, bob.y);
      ctx.lineTo(bob.x, target.y);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // String (only when attached)
    if (!bob.released) {
      ctx.strokeStyle = "#E2E8F0";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(pivot.x, pivot.y);
      ctx.lineTo(bob.x, bob.y);
      ctx.stroke();
    }

    // Pivot pin
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.arc(pivot.x, pivot.y, 6, 0, Math.PI * 2);
    ctx.fill();

    // Target chime pad
    ctx.fillStyle = "rgba(167, 243, 208, 0.25)";
    ctx.strokeStyle = beatPulse > 0.35 ? "#FEF08A" : "#99F6E4";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(target.x, target.y, level.targetRadius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Optional center cradle ball
    if (level.cradle) {
      ctx.fillStyle = "#4ADE80";
      ctx.strokeStyle = "#DCFCE7";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(cradleBob.x, cradleBob.y, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.fillStyle = "#FDE047";
      ctx.beginPath();
      ctx.arc(target.x, target.y, 8, 0, Math.PI * 2);
      ctx.fill();
    }

    // Main swinging / falling bob
    const grad = ctx.createRadialGradient(bob.x - 5, bob.y - 5, 2, bob.x, bob.y, 18);
    grad.addColorStop(0, "#FFFFFF");
    grad.addColorStop(0.35, "#38BDF8");
    grad.addColorStop(1, "#0369A1");
    ctx.fillStyle = grad;
    ctx.strokeStyle = "#E0F2FE";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(bob.x, bob.y, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Ripples
    for (const r of ripples) {
      ctx.strokeStyle = r.color;
      ctx.globalAlpha = Math.max(0, r.alpha);
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // Floating timing text
    ctx.font = "800 15px Inter, sans-serif";
    ctx.textAlign = "center";
    for (const f of floats) {
      ctx.globalAlpha = Math.max(0, f.life);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
    }
    ctx.globalAlpha = 1;

    // Progress dots at bottom
    if (!sandbox) {
      const startX = W / 2 - ((level.hitsNeeded - 1) * 20) / 2;
      for (let i = 0; i < level.hitsNeeded; i++) {
        ctx.fillStyle = i < hits ? "#FDE047" : "rgba(255,255,255,0.28)";
        ctx.beginPath();
        ctx.arc(startX + i * 20, H - 24, 5.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  return {
    logicalWidth: W,
    logicalHeight: H,
    totalLevels: PENDULUM_LEVELS.length,
    loadLevel,
    getHint: () => level.hint,
    update,
    render,
    onPointerDown,
    onPointerMove,
    onPointerUp,
  };
}
