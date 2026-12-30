/* Magnet Shift — Toggle North (attract), South (repel), or Off magnets to guide sphere */
import { playMagnetHazard, playMagnetLaunch, playMagnetToggle, playWin } from "../audio.js";

const W = 360;
const H = 460;
const K_MAG = 180000;

export const MAGNET_LEVELS = [
  {
    name: "Attract & Curve",
    start: { x: 56, y: 380, vx: 65, vy: -185 },
    goal: { x: 292, y: 92, r: 24 },
    hazards: [{ x: 155, y: 205, w: 68, h: 22 }],
    magnets: [
      { id: "m1", x: 255, y: 235, mode: "OFF", strength: 1.0 },
      { id: "m2", x: 120, y: 125, mode: "OFF", strength: 1.0 },
    ],
  },
  {
    name: "Repel Around",
    start: { x: 180, y: 405, vx: 0, vy: -195 },
    goal: { x: 180, y: 74, r: 24 },
    hazards: [{ x: 135, y: 220, w: 90, h: 22 }],
    magnets: [
      { id: "m1", x: 105, y: 290, mode: "OFF", strength: 1.1 },
      { id: "m2", x: 270, y: 180, mode: "OFF", strength: 1.1 },
    ],
  },
  {
    name: "Polar Slalom",
    start: { x: 52, y: 390, vx: 110, vy: -165 },
    goal: { x: 300, y: 82, r: 24 },
    hazards: [
      { x: 40, y: 195, w: 120, h: 20 },
      { x: 200, y: 280, w: 120, h: 20 },
    ],
    magnets: [
      { id: "m1", x: 195, y: 145, mode: "OFF", strength: 1.15 },
      { id: "m2", x: 145, y: 315, mode: "OFF", strength: 1.15 },
      { id: "m3", x: 285, y: 190, mode: "OFF", strength: 1.0 },
    ],
  },
  {
    name: "Magnetic Maze",
    start: { x: 52, y: 92, vx: 155, vy: 28 },
    goal: { x: 305, y: 382, r: 24 },
    hazards: [
      { x: 150, y: 65, w: 22, h: 155 },
      { x: 190, y: 245, w: 22, h: 160 },
    ],
    magnets: [
      { id: "m1", x: 105, y: 290, mode: "OFF", strength: 1.2 },
      { id: "m2", x: 255, y: 165, mode: "OFF", strength: 1.2 },
      { id: "m3", x: 275, y: 315, mode: "OFF", strength: 1.0 },
    ],
  },
];

// Expand to 25 progressive magnetic field puzzles
const _MAG_NAMES = [
  "Dipole Curve", "North Gate", "South Push", "Flux Corridor", "Iron Curve",
  "Polarity Run", "Field Drift", "Coil Canyon", "Dual Barrier", "Gauss Master", "Tesla Crown",
  "Twin Repel", "Ampere Loop", "Lorentz Bend", "Faraday Arc", "Solenoid Pass",
  "Flux Zigzag", "North Vortex", "South Cannon", "Magnet Gauntlet", "Plasma Coil",
];
for (let i = 0; i < 21; i++) {
  const flip = i % 2 === 0;
  const magnets = [
    { id: `mm1_${i}`, x: 112 + (i % 4) * 14, y: 310 - (i % 3) * 28, mode: "OFF", strength: 1.15 + (i > 12 ? 0.12 : 0) },
    { id: `mm2_${i}`, x: 252 - (i % 3) * 14, y: 170 + (i % 3) * 18, mode: "OFF", strength: 1.15 + (i > 14 ? 0.15 : 0) },
  ];
  if (i >= 2) magnets.push({ id: `mm3_${i}`, x: 180 + (i >= 10 ? (flip ? -22 : 22) : 0), y: 235, mode: "OFF", strength: 1.1 });
  if (i >= 6) magnets.push({ id: `mm4_${i}`, x: flip ? 286 : 74, y: 305 - (i % 2) * 32, mode: "OFF", strength: 1.05 });
  if (i >= 13) magnets.push({ id: `mm5_${i}`, x: flip ? 84 : 276, y: 120 + (i % 2) * 24, mode: "OFF", strength: 1.12 });
  MAGNET_LEVELS.push({
    name: _MAG_NAMES[i],
    start: { x: flip ? 52 : 308, y: 392, vx: flip ? 92 + (i % 4) * 6 : -(92 + (i % 4) * 6), vy: -178 - (i % 3) * 5 },
    goal: { x: flip ? 302 : 58, y: 78 + (i % 2) * 10, r: i >= 16 ? 21 : 23 },
    hazards: [
      { x: 126 + (i % 3) * 12, y: 205, w: 94 + (i > 11 ? 14 : 0), h: 20 },
      ...(i >= 4 ? [{ x: flip ? 58 : 208, y: 132 + (i % 2) * 14, w: 86, h: 18 }] : []),
      ...(i >= 12 ? [{ x: flip ? 214 : 62, y: 332, w: 80, h: 16 }] : []),
    ],
    magnets,
  });
}

export function createMagnetShiftGame(ctx, api) {
  let levelIdx = 0;
  let level = null;
  let magnets = [];
  let ball = null;
  let trail = [];
  let preview = [];
  let launches = 0;
  let won = false;
  let time = 0;

  function resetBall() {
    ball = {
      x: level.start.x,
      y: level.start.y,
      vx: level.start.vx,
      vy: level.start.vy,
      active: false,
    };
    trail = [];
  }

  function accelAt(x, y) {
    let ax = 0;
    let ay = 0;
    for (const m of magnets) {
      if (m.mode === "OFF") continue;
      const dx = m.x - x;
      const dy = m.y - y;
      const dSq = dx * dx + dy * dy + 900;
      const d = Math.sqrt(dSq);
      const sign = m.mode === "N" ? 1 : -1; // N attracts, S repels
      const mag = (K_MAG * m.strength * sign) / dSq;
      ax += (dx / d) * mag;
      ay += (dy / d) * mag;
    }
    return { ax, ay };
  }

  function computePreview() {
    preview = [];
    let x = level.start.x;
    let y = level.start.y;
    let vx = level.start.vx;
    let vy = level.start.vy;
    const dt = 0.025;
    for (let i = 0; i < 95; i++) {
      const { ax, ay } = accelAt(x, y);
      vx += ax * dt;
      vy += ay * dt;
      x += vx * dt;
      y += vy * dt;
      if (i % 3 === 0) preview.push({ x, y });
      if (x < 0 || x > W || y < 0 || y > H) break;
      if (level.hazards.some((h) => x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h)) break;
      if (Math.hypot(x - level.goal.x, y - level.goal.y) < level.goal.r) break;
    }
  }

  function loadLevel(idx) {
    levelIdx = Math.max(0, Math.min(MAGNET_LEVELS.length - 1, idx));
    level = MAGNET_LEVELS[levelIdx];
    magnets = level.magnets.map((m) => ({ ...m }));
    launches = 0;
    won = false;
    resetBall();
    computePreview();
    updateUI();
  }

  function updateUI() {
    api.setBanner(`<span><strong>${level.name}</strong></span><span>Tap magnets: N / S / Off</span>`);
    api.setControls(`
      <span class="ctrl-stat">Launches: ${launches}</span>
      <button class="ctrl-btn primary" data-act="launch">${ball.active ? "RESET" : "LAUNCH"}</button>
      <button class="ctrl-btn" data-act="all-off">Clear All</button>
    `, onControl);
  }

  function onControl(act) {
    if (act === "launch") {
      if (ball.active) {
        resetBall();
      } else {
        ball.active = true;
        launches += 1;
        trail = [{ x: ball.x, y: ball.y }];
        playMagnetLaunch();
      }
      updateUI();
    } else if (act === "all-off") {
      magnets.forEach((m) => (m.mode = "OFF"));
      computePreview();
      playMagnetToggle("OFF");
    }
  }

  function onPointerDown(px, py) {
    if (won) return;
    for (const m of magnets) {
      if (Math.hypot(px - m.x, py - m.y) <= 28) {
        m.mode = m.mode === "OFF" ? "N" : m.mode === "N" ? "S" : "OFF";
        playMagnetToggle(m.mode);
        computePreview();
        return;
      }
    }
  }

  function onPointerMove() {}
  function onPointerUp() {}

  function update(dt) {
    time += dt;
    if (!ball.active || won) return;
    const sub = 6;
    const sdt = Math.min(dt, 0.033) / sub;
    for (let i = 0; i < sub; i++) {
      const { ax, ay } = accelAt(ball.x, ball.y);
      ball.vx += ax * sdt;
      ball.vy += ay * sdt;
      ball.x += ball.vx * sdt;
      ball.y += ball.vy * sdt;

      if (level.hazards.some((h) => ball.x + 8 >= h.x && ball.x - 8 <= h.x + h.w && ball.y + 8 >= h.y && ball.y - 8 <= h.y + h.h)) {
        playMagnetHazard();
        resetBall();
        updateUI();
        return;
      }
      if (Math.hypot(ball.x - level.goal.x, ball.y - level.goal.y) <= level.goal.r + 6) {
        won = true;
        ball.active = false;
        playWin();
        const stars = launches <= 1 ? 3 : launches <= 3 ? 2 : 1;
        const score = 600 + Math.max(0, 4 - launches) * 200;
        api.onWin({ stars, score, title: "Goal Reached!" });
        return;
      }
      if (ball.x < -20 || ball.x > W + 20 || ball.y < -20 || ball.y > H + 20) {
        playMagnetHazard();
        resetBall();
        updateUI();
        return;
      }
    }
    trail.push({ x: ball.x, y: ball.y });
    if (trail.length > 90) trail.shift();
  }

  function render() {
    ctx.fillStyle = "#F8FAFC";
    ctx.fillRect(0, 0, W, H);

    // Subtle field grid
    ctx.strokeStyle = "#E2E8F0";
    ctx.lineWidth = 1;
    for (let x = 36; x < W; x += 36) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = 36; y < H; y += 36) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

    // Trajectory preview dots
    for (let i = 0; i < preview.length; i++) {
      const p = preview[i];
      ctx.fillStyle = `rgba(25, 118, 210, ${(0.55 - i * 0.015).toFixed(2)})`;
      ctx.beginPath(); ctx.arc(p.x, p.y, 2.8, 0, Math.PI * 2); ctx.fill();
    }

    // Hazards
    for (const h of level.hazards) {
      ctx.fillStyle = "#EF4444";
      ctx.beginPath(); ctx.roundRect(h.x, h.y, h.w, h.h, 5); ctx.fill();
      ctx.strokeStyle = "#FEE2E2";
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Goal zone
    ctx.fillStyle = "rgba(16, 185, 129, 0.2)";
    ctx.strokeStyle = "#10B981";
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(level.goal.x, level.goal.y, level.goal.r + Math.sin(time * 4) * 2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#059669";
    ctx.font = "800 10px Inter, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("GOAL", level.goal.x, level.goal.y + 3.5);

    // Magnets + field lines
    for (const m of magnets) {
      if (m.mode !== "OFF") {
        const col = m.mode === "N" ? "rgba(239, 68, 68, 0.28)" : "rgba(25, 118, 210, 0.28)";
        ctx.strokeStyle = col;
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 5]);
        const phase = (time * 24) % 24;
        ctx.beginPath(); ctx.arc(m.x, m.y, 24 + phase, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(m.x, m.y, 48 + phase, 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([]);
      }

      ctx.fillStyle = m.mode === "N" ? "#EF4444" : m.mode === "S" ? "#1976D2" : "#94A3B8";
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(m.x, m.y, 20, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#FFFFFF";
      ctx.font = "800 14px Inter, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(m.mode, m.x, m.y + 5);
    }

    // Active trail
    if (trail.length > 1) {
      ctx.strokeStyle = "#1976D2";
      ctx.lineWidth = 3;
      ctx.beginPath();
      trail.forEach((pt, i) => (i === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
      ctx.stroke();
    }

    // Metallic sphere
    const g = ctx.createRadialGradient(ball.x - 4, ball.y - 4, 2, ball.x, ball.y, 12);
    g.addColorStop(0, "#FFFFFF");
    g.addColorStop(0.45, "#94A3B8");
    g.addColorStop(1, "#1E293B");
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(ball.x, ball.y, 11, 0, Math.PI * 2); ctx.fill();
  }

  return {
    logicalWidth: W,
    logicalHeight: H,
    totalLevels: MAGNET_LEVELS.length,
    loadLevel,
    getHint: () => "Tap magnets to cycle North (attract), South (repel), or Off while watching the blue preview dots curve into GOAL.",
    update,
    render,
    onPointerDown,
    onPointerMove,
    onPointerUp,
  };
}
