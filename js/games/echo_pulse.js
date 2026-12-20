/* Echo Pulse — Dark chamber acoustic ray-echo reflection game with Torch Sync */
import { playBellWin, playEchoBounce, playEchoFire, playFoamAbsorb } from "../audio.js";
import { triggerFlashPulse, triggerWinBlinkPattern } from "../utils/torchSync.js";

const W = 360;
const H = 460;

export const ECHO_LEVELS = [
  {
    name: "First Echo",
    emitter: { x: 48, y: 120, angle: 0 },
    bell: { x: 278, y: 345, r: 22 },
    foams: [{ x: 96, y: 215, w: 130, h: 20 }],
    walls: [],
    reflectors: [{ id: "r1", x: 185, y: 295, angle: 0.35, len: 74 }],
  },
  {
    name: "Foam Corridor",
    emitter: { x: 42, y: 350, angle: -0.15 },
    bell: { x: 300, y: 98, r: 22 },
    foams: [
      { x: 120, y: 190, w: 155, h: 20 },
      { x: 155, y: 340, w: 20, h: 95 },
    ],
    walls: [],
    reflectors: [
      { id: "r1", x: 110, y: 290, angle: -0.5, len: 72 },
      { id: "r2", x: 280, y: 250, angle: 0.9, len: 72 },
    ],
  },
  {
    name: "Double Bounce",
    emitter: { x: 42, y: 95, angle: 0.05 },
    bell: { x: 308, y: 355, r: 22 },
    foams: [
      { x: 42, y: 200, w: 110, h: 20 },
      { x: 225, y: 145, w: 20, h: 150 },
    ],
    walls: [],
    reflectors: [
      { id: "r1", x: 190, y: 150, angle: 0.45, len: 72 },
      { id: "r2", x: 135, y: 360, angle: -0.45, len: 72 },
    ],
  },
  {
    name: "Echo Chamber",
    emitter: { x: 42, y: 225, angle: 0 },
    bell: { x: 312, y: 225, r: 22 },
    foams: [
      { x: 155, y: 150, w: 46, h: 155 },
      { x: 140, y: 355, w: 80, h: 18 },
    ],
    walls: [],
    reflectors: [
      { id: "r1", x: 100, y: 110, angle: 0.25, len: 68 },
      { id: "r2", x: 265, y: 110, angle: -0.25, len: 68 },
      { id: "r3", x: 180, y: 90, angle: 0, len: 64 },
    ],
  },
];

// Expand to 15 dark-chamber acoustic puzzles
const _ECHO_NAMES = [
  "Sonar Drift", "Vault Bounce", "Quiet Zone", "Twin Angles", "Deep Reverb",
  "Foam Maze", "Bell Tower", "Triple Echo", "Silent Wall", "Shadow Ring", "Master Chamber"
];
for (let i = 0; i < 11; i++) {
  const flip = i % 2 === 0;
  const refs = [
    { id: `er1_${i}`, x: 115 + (i % 3) * 18, y: flip ? 115 : 345, angle: flip ? 0.3 : -0.3, len: 68 },
    { id: `er2_${i}`, x: 255 - (i % 2) * 20, y: flip ? 120 : 340, angle: flip ? -0.3 : 0.3, len: 68 },
  ];
  if (i >= 2) refs.push({ id: `er3_${i}`, x: 180, y: flip ? 355 : 105, angle: 0, len: 64 });
  if (i >= 6) refs.push({ id: `er4_${i}`, x: 180, y: 225, angle: 0.5, len: 58 });
  ECHO_LEVELS.push({
    name: _ECHO_NAMES[i],
    emitter: { x: 42, y: flip ? 110 + (i % 3) * 30 : 345 - (i % 3) * 28, angle: flip ? 0.08 : -0.08 },
    bell: { x: 312, y: flip ? 340 - (i % 3) * 26 : 110 + (i % 3) * 26, r: 21 },
    foams: [
      { x: 138, y: 185, w: 84, h: 20 },
      ...(i >= 3 ? [{ x: flip ? 232 : 98, y: 255, w: 22, h: 92 }] : []),
    ],
    walls: [],
    reflectors: refs,
  });
}

function segHit(ax, ay, dx, dy, x1, y1, x2, y2) {
  const sx = x2 - x1;
  const sy = y2 - y1;
  const denom = dx * sy - dy * sx;
  if (Math.abs(denom) < 1e-6) return null;
  const t = ((x1 - ax) * sy - (y1 - ay) * sx) / denom;
  const u = ((x1 - ax) * dy - (y1 - ay) * dx) / denom;
  if (t > 2 && u >= 0 && u <= 1) return { t, x: ax + dx * t, y: ay + dy * t };
  return null;
}

function circleHit(ax, ay, dx, dy, cx, cy, r) {
  const fx = ax - cx;
  const fy = ay - cy;
  const b = 2 * (fx * dx + fy * dy);
  const c = fx * fx + fy * fy - r * r;
  const disc = b * b - 4 * c;
  if (disc < 0) return null;
  const t = (-b - Math.sqrt(disc)) / 2;
  return t > 2 ? { t, x: ax + dx * t, y: ay + dy * t } : null;
}

function rectHit(ax, ay, dx, dy, rect) {
  const sides = [
    [rect.x, rect.y, rect.x + rect.w, rect.y],
    [rect.x + rect.w, rect.y, rect.x + rect.w, rect.y + rect.h],
    [rect.x + rect.w, rect.y + rect.h, rect.x, rect.y + rect.h],
    [rect.x, rect.y + rect.h, rect.x, rect.y],
  ];
  let best = null;
  for (const [x1, y1, x2, y2] of sides) {
    const h = segHit(ax, ay, dx, dy, x1, y1, x2, y2);
    if (h && (!best || h.t < best.t)) best = h;
  }
  return best;
}

function distSeg(px, py, x1, y1, x2, y2) {
  const vx = x2 - x1;
  const vy = y2 - y1;
  const wx = px - x1;
  const wy = py - y1;
  const c1 = wx * vx + wy * vy;
  if (c1 <= 0) return Math.hypot(px - x1, py - y1);
  const c2 = vx * vx + vy * vy;
  if (c2 <= c1) return Math.hypot(px - x2, py - y2);
  const t = c1 / c2;
  return Math.hypot(px - (x1 + t * vx), py - (y1 + t * vy));
}

export function createEchoPulseGame(ctx, api) {
  let levelIdx = 0;
  let level = null;
  let reflectors = [];
  let selectedId = null;
  let dragMode = null;
  let dragOffset = { x: 0, y: 0 };
  let pulse = null; // active flying pulse
  let echoRings = [];
  let rayTrail = [];
  let firedCount = 0;
  let won = false;
  let time = 0;
  let previewSegs = [];

  function endpoints(el) {
    const h = el.len / 2;
    return {
      x1: el.x - Math.cos(el.angle) * h,
      y1: el.y - Math.sin(el.angle) * h,
      x2: el.x + Math.cos(el.angle) * h,
      y2: el.y + Math.sin(el.angle) * h,
    };
  }

  function tracePreview() {
    previewSegs = [];
    let ox = level.emitter.x;
    let oy = level.emitter.y;
    let ang = level.emitter.angle;
    for (let i = 0; i < 6; i++) {
      const dx = Math.cos(ang);
      const dy = Math.sin(ang);
      let best = { t: 800, type: "wall", x: ox + dx * 800, y: oy + dy * 800 };
      const bounds = [[0, 0, W, 0], [W, 0, W, H], [W, H, 0, H], [0, H, 0, 0]];
      for (const b of bounds) {
        const h = segHit(ox, oy, dx, dy, ...b);
        if (h && h.t < best.t) best = { ...h, type: "wall" };
      }
      for (const f of level.foams) {
        const h = rectHit(ox, oy, dx, dy, f);
        if (h && h.t < best.t) best = { ...h, type: "foam" };
      }
      const bh = circleHit(ox, oy, dx, dy, level.bell.x, level.bell.y, level.bell.r);
      if (bh && bh.t < best.t) best = { ...bh, type: "bell" };
      for (const r of reflectors) {
        const e = endpoints(r);
        const h = segHit(ox, oy, dx, dy, e.x1, e.y1, e.x2, e.y2);
        if (h && h.t < best.t) best = { ...h, type: "reflector", r };
      }
      previewSegs.push({ x1: ox, y1: oy, x2: best.x, y2: best.y });
      if (best.type !== "reflector") break;
      const nx = -Math.sin(best.r.angle);
      const ny = Math.cos(best.r.angle);
      const dot = dx * nx + dy * ny;
      ang = Math.atan2(dy - 2 * dot * ny, dx - 2 * dot * nx);
      ox = best.x;
      oy = best.y;
    }
  }

  function loadLevel(idx) {
    levelIdx = Math.max(0, Math.min(ECHO_LEVELS.length - 1, idx));
    level = ECHO_LEVELS[levelIdx];
    reflectors = level.reflectors.map((r) => ({ ...r }));
    selectedId = reflectors[0]?.id || null;
    pulse = null;
    echoRings = [];
    rayTrail = [];
    firedCount = 0;
    won = false;
    tracePreview();
    updateUI();
  }

  function firePulse() {
    if (won) return;
    firedCount += 1;
    pulse = {
      x: level.emitter.x,
      y: level.emitter.y,
      angle: level.emitter.angle,
      speed: 360,
      bounces: 0,
      life: 3.4,
    };
    rayTrail = [{ x: pulse.x, y: pulse.y }];
    echoRings.push({ x: pulse.x, y: pulse.y, r: 8, alpha: 1, color: "#38BDF8" });
    playEchoFire();
    triggerFlashPulse(() => api.screenFlash(), 100);
    updateUI();
  }

  function updateUI() {
    api.setBanner(`<span><strong>${level.name}</strong></span><span>Pulses: ${firedCount}</span>`);
    api.setControls(`
      <button class="ctrl-btn" data-act="rot-l2">-15°</button>
      <button class="ctrl-btn" data-act="rot-l">-5°</button>
      <button class="ctrl-btn primary" data-act="fire">FIRE PULSE</button>
      <button class="ctrl-btn" data-act="rot-r">+5°</button>
      <button class="ctrl-btn" data-act="rot-r2">+15°</button>
    `, onControl);
  }

  function onControl(act) {
    const sel = reflectors.find((r) => r.id === selectedId);
    if (act === "rot-l" && sel) sel.angle -= (5 * Math.PI) / 180;
    else if (act === "rot-r" && sel) sel.angle += (5 * Math.PI) / 180;
    else if (act === "rot-l2" && sel) sel.angle -= (15 * Math.PI) / 180;
    else if (act === "rot-r2" && sel) sel.angle += (15 * Math.PI) / 180;
    else if (act === "fire") { firePulse(); return; }
    tracePreview();
  }

  function onPointerDown(px, py) {
    if (won) return;
    for (let i = reflectors.length - 1; i >= 0; i--) {
      const r = reflectors[i];
      if (r.id === selectedId) {
        const kd = r.len / 2 + 16;
        const kx = r.x + Math.cos(r.angle) * kd;
        const ky = r.y + Math.sin(r.angle) * kd;
        if (Math.hypot(px - kx, py - ky) <= 18) {
          dragMode = "rotate";
          return;
        }
      }
      const e = endpoints(r);
      if (distSeg(px, py, e.x1, e.y1, e.x2, e.y2) <= 20) {
        selectedId = r.id;
        dragMode = "move";
        dragOffset = { x: px - r.x, y: py - r.y };
        return;
      }
    }
  }

  function onPointerMove(px, py) {
    if (!dragMode || won) return;
    const sel = reflectors.find((r) => r.id === selectedId);
    if (!sel) return;
    if (dragMode === "move") {
      sel.x = Math.max(24, Math.min(W - 24, px - dragOffset.x));
      sel.y = Math.max(24, Math.min(H - 24, py - dragOffset.y));
    } else if (dragMode === "rotate") {
      sel.angle = Math.atan2(py - sel.y, px - sel.x);
    }
    tracePreview();
  }

  function onPointerUp() {
    dragMode = null;
  }

  function update(dt) {
    time += dt;
    echoRings.forEach((er) => {
      er.r += dt * 78;
      er.alpha -= dt * 1.15;
    });
    echoRings = echoRings.filter((er) => er.alpha > 0);

    if (!pulse || won) return;
    pulse.life -= dt;
    if (pulse.life <= 0) {
      pulse = null;
      return;
    }

    const step = pulse.speed * dt;
    const dx = Math.cos(pulse.angle);
    const dy = Math.sin(pulse.angle);
    let best = { t: step, type: "none", x: pulse.x + dx * step, y: pulse.y + dy * step };

    const bounds = [[0, 0, W, 0], [W, 0, W, H], [W, H, 0, H], [0, H, 0, 0]];
    for (const b of bounds) {
      const h = segHit(pulse.x, pulse.y, dx, dy, ...b);
      if (h && h.t <= step && h.t < best.t) best = { ...h, type: "wall" };
    }
    for (const f of level.foams) {
      const h = rectHit(pulse.x, pulse.y, dx, dy, f);
      if (h && h.t <= step && h.t < best.t) best = { ...h, type: "foam" };
    }
    const bh = circleHit(pulse.x, pulse.y, dx, dy, level.bell.x, level.bell.y, level.bell.r);
    if (bh && bh.t <= step && bh.t < best.t) best = { ...bh, type: "bell" };
    for (const r of reflectors) {
      const e = endpoints(r);
      const h = segHit(pulse.x, pulse.y, dx, dy, e.x1, e.y1, e.x2, e.y2);
      if (h && h.t <= step && h.t < best.t) best = { ...h, type: "reflector", r };
    }

    pulse.x = best.x;
    pulse.y = best.y;
    rayTrail.push({ x: pulse.x, y: pulse.y });
    if (rayTrail.length > 90) rayTrail.shift();

    if (best.type === "bell") {
      won = true;
      pulse = null;
      echoRings.push({ x: level.bell.x, y: level.bell.y, r: 10, alpha: 1, color: "#FDE047" });
      playBellWin();
      triggerWinBlinkPattern(() => api.screenFlash());
      const stars = firedCount <= 1 ? 3 : firedCount <= 3 ? 2 : 1;
      const score = 700 + Math.max(0, 4 - firedCount) * 200;
      api.onWin({ stars, score, title: "Bell Resonated!" });
    } else if (best.type === "foam" || best.type === "wall") {
      playFoamAbsorb();
      echoRings.push({ x: pulse.x, y: pulse.y, r: 6, alpha: 0.75, color: "#94A3B8" });
      pulse = null;
    } else if (best.type === "reflector") {
      const nx = -Math.sin(best.r.angle);
      const ny = Math.cos(best.r.angle);
      const dot = dx * nx + dy * ny;
      pulse.angle = Math.atan2(dy - 2 * dot * ny, dx - 2 * dot * nx);
      pulse.bounces += 1;
      playEchoBounce(pulse.bounces);
      echoRings.push({ x: pulse.x, y: pulse.y, r: 6, alpha: 0.9, color: "#7DD3FC" });
    }
  }

  function render() {
    ctx.fillStyle = "#0B1020";
    ctx.fillRect(0, 0, W, H);

    // Subtle sonar grid
    ctx.strokeStyle = "rgba(56, 189, 248, 0.08)";
    ctx.lineWidth = 1;
    for (let x = 30; x < W; x += 30) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
    }
    for (let y = 30; y < H; y += 30) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }

    // Subtle aim preview lines
    ctx.save();
    ctx.strokeStyle = "rgba(56, 189, 248, 0.24)";
    ctx.lineWidth = 1.6;
    ctx.setLineDash([4, 7]);
    for (const s of previewSegs) {
      ctx.beginPath(); ctx.moveTo(s.x1, s.y1); ctx.lineTo(s.x2, s.y2); ctx.stroke();
    }
    ctx.restore();

    // Absorptive Foam Walls
    for (const f of level.foams) {
      ctx.fillStyle = "#1E293B";
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(f.x, f.y, f.w, f.h, 5); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#334155";
      for (let x = f.x + 8; x < f.x + f.w - 6; x += 14) {
        for (let y = f.y + 7; y < f.y + f.h - 4; y += 12) {
          ctx.beginPath(); ctx.arc(x, y, 2.2, 0, Math.PI * 2); ctx.fill();
        }
      }
    }

    // Echo trail
    if (rayTrail.length > 1) {
      ctx.strokeStyle = "rgba(56, 189, 248, 0.85)";
      ctx.lineWidth = 3;
      ctx.lineCap = "round";
      ctx.beginPath();
      rayTrail.forEach((pt, i) => (i === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
      ctx.stroke();
    }

    // Expanding echo rings
    for (const er of echoRings) {
      ctx.globalAlpha = Math.max(0, er.alpha);
      ctx.strokeStyle = er.color;
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(er.x, er.y, er.r, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // Emitter
    ctx.save();
    ctx.translate(level.emitter.x, level.emitter.y);
    ctx.rotate(level.emitter.angle);
    ctx.fillStyle = "#1976D2";
    ctx.strokeStyle = "#7DD3FC";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(-14, -12, 26, 24, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#38BDF8";
    ctx.beginPath(); ctx.arc(12, 0, 5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // Target Bell
    ctx.save();
    ctx.translate(level.bell.x, level.bell.y);
    ctx.fillStyle = "rgba(250, 204, 21, 0.16)";
    ctx.beginPath(); ctx.arc(0, 0, level.bell.r + Math.sin(time * 4) * 2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#FACC15";
    ctx.strokeStyle = "#FEF08A";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -3, 12, Math.PI, 0);
    ctx.lineTo(15, 9);
    ctx.lineTo(-15, 9);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#FEF08A";
    ctx.beginPath(); ctx.arc(0, 11, 3.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // Reflectors
    for (const r of reflectors) {
      const sel = r.id === selectedId;
      ctx.save();
      ctx.translate(r.x, r.y);
      ctx.rotate(r.angle);
      const h = r.len / 2;
      ctx.strokeStyle = sel ? "#38BDF8" : "#94A3B8";
      ctx.lineWidth = 8;
      ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(-h, 0); ctx.lineTo(h, 0); ctx.stroke();
      ctx.strokeStyle = "#E0F2FE";
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-h, 0); ctx.lineTo(h, 0); ctx.stroke();

      if (sel) {
        const kd = h + 16;
        ctx.fillStyle = "#1976D2";
        ctx.strokeStyle = "#FFFFFF";
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(kd, 0, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      ctx.restore();
    }

    // Active pulse orb
    if (pulse) {
      ctx.fillStyle = "#FFFFFF";
      ctx.shadowColor = "#38BDF8";
      ctx.shadowBlur = 14;
      ctx.beginPath(); ctx.arc(pulse.x, pulse.y, 6, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 0;
    }
  }

  return {
    logicalWidth: W,
    logicalHeight: H,
    totalLevels: ECHO_LEVELS.length,
    loadLevel,
    getHint: () => "Drag & rotate the glowing reflectors to bounce the pulse around the dark foam walls into the golden bell, then press FIRE PULSE.",
    update,
    render,
    onPointerDown,
    onPointerMove,
    onPointerUp,
  };
}
