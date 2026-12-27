/* Prism & Shadow — Reflection, RGB Prism Refraction & Shadow-Shielding Sensor Optics! */
import { playOpticsPlace, playOpticsRotate, playOpticsWin } from "../audio.js";

const W = 360;
const H = 460;

const LEVELS = [
  {
    name: "First Shadow",
    emitter: { x: 40, y: 120, ang: 0 },
    color: "white",
    receivers: [{ x: 300, y: 310, color: "white", r: 18 }],
    sensors: [], // light-sensitive dark sensors (must stay in SHADOW!)
    optics: [
      { kind: "mirror", x: 200, y: 135, ang: 0.9 },
      { kind: "mirror", x: 180, y: 310, ang: -0.4 },
    ],
    walls: [],
  },
  {
    name: "Shield the Eye",
    emitter: { x: 38, y: 210, ang: 0 },
    color: "white",
    receivers: [{ x: 312, y: 112, color: "white", r: 18 }],
    sensors: [{ x: 310, y: 210, r: 17 }],
    optics: [
      { kind: "blocker", x: 195, y: 280, ang: 0 },
      { kind: "mirror", x: 132, y: 210, ang: 0.72 },
      { kind: "mirror", x: 145, y: 112, ang: 0.85 },
    ],
    walls: [],
  },
  {
    name: "RGB Split",
    emitter: { x: 40, y: 220, ang: 0 },
    color: "white",
    receivers: [
      { x: 308, y: 155, color: "red", r: 17 },
      { x: 308, y: 285, color: "blue", r: 17 },
    ],
    sensors: [],
    optics: [
      { kind: "prism", x: 150, y: 220, ang: 0 },
    ],
    walls: [],
  },
  {
    name: "Dark Vault",
    emitter: { x: 42, y: 98, ang: 0.12 },
    color: "white",
    receivers: [{ x: 306, y: 368, color: "white", r: 18 }],
    sensors: [{ x: 182, y: 230, r: 17 }],
    optics: [
      { kind: "mirror", x: 256, y: 110, ang: 1.05 },
      { kind: "blocker", x: 112, y: 240, ang: 0.5 },
      { kind: "mirror", x: 108, y: 362, ang: 0.25 },
    ],
    walls: [],
  },
  {
    name: "Spectrum Lab",
    emitter: { x: 40, y: 230, ang: 0 },
    color: "white",
    receivers: [
      { x: 310, y: 120, color: "red", r: 17 },
      { x: 310, y: 230, color: "green", r: 17 },
      { x: 310, y: 340, color: "blue", r: 17 },
    ],
    sensors: [],
    optics: [
      { kind: "prism", x: 138, y: 230, ang: 0.12 },
      { kind: "mirror", x: 220, y: 148, ang: 0.2 },
    ],
    walls: [],
  },
];

// Expand to 15 escalating Prism & Shadow puzzles
const _EXTRA_PRISM = [
  "Twin Split", "Shadow Guard", "Amber Bend", "Mirror Echo", "Eclipse",
  "Triple Ray", "Sensor Trap", "Glass Vault", "Dark Beam", "Optics Master",
];
for (let i = 0; i < 10; i++) {
  const split = i % 2 === 0;
  LEVELS.push({
    name: _EXTRA_PRISM[i],
    emitter: { x: 38, y: 140 + (i % 3) * 70, ang: 0 },
    color: "white",
    receivers: split
      ? [
          { x: 310, y: 135, color: "red", r: 17 },
          { x: 310, y: 315, color: "blue", r: 17 },
        ]
      : [{ x: 306, y: 356, color: "white", r: 18 }],
    sensors: i % 3 === 1 ? [{ x: 215, y: 220, r: 16 }] : [],
    optics: [
      { kind: split ? "prism" : "mirror", x: 148, y: 210, ang: 0.4 },
      { kind: "mirror", x: 240, y: 142, ang: 0.85 },
      { kind: "blocker", x: 112, y: 340, ang: 0.1 },
    ],
    walls: [{ x: 180, y: 92, w: 18, h: 90 }],
  });
}

const RAY_COLORS = {
  white: "#FFFFFF",
  red: "#F87171",
  green: "#4ADE80",
  blue: "#38BDF8",
};

export function createPrismShadowGame(ctx, api) {
  let levelIdx = 0;
  let sandbox = false;
  let cfg = LEVELS[0];
  let optics = [];
  let selected = -1;
  let dragging = false;
  let segments = [];
  let hitReceivers = new Set();
  let litSensors = new Set();
  let won = false;
  let clock = 0;
  let lastHud = 0;

  function loadLevel(idx, isSandbox = false) {
    sandbox = isSandbox;
    levelIdx = Math.max(0, Math.min(LEVELS.length - 1, idx));
    cfg = LEVELS[levelIdx];
    optics = cfg.optics.map((o) => ({ ...o }));
    selected = 0;
    dragging = false;
    won = false;
    traceAll();
    renderControls();
    updateBanner();
  }

  function renderControls() {
    api.setControls(`
      <button class="ctrl-btn" data-act="rotL">↺ -12°</button>
      <button class="ctrl-btn" data-act="rotR">↻ +12°</button>
      <button class="ctrl-btn primary" data-act="reset">RESET</button>
    `, (act) => {
      if (selected >= 0 && (act === "rotL" || act === "rotR")) {
        optics[selected].ang += act === "rotL" ? -0.21 : 0.21;
        playOpticsRotate();
        traceAll();
      }
      if (act === "reset") loadLevel(levelIdx, sandbox);
    });
  }

  function updateBanner() {
    const recTxt = `${hitReceivers.size}/${cfg.receivers.length}`;
    const shTxt = cfg.sensors.length ? ` • Shadow: ${litSensors.size === 0 ? "OK" : "EXPOSED!"}` : "";
    api.setBanner(`
      <span><strong>${cfg.name}</strong> • Lit: ${recTxt}${shTxt}</span>
      <span>Drag &amp; Rotate</span>
    `);
  }

  function raySegHit(ox, oy, dx, dy, x1, y1, x2, y2) {
    const sx = x2 - x1, sy = y2 - y1;
    const denom = dx * sy - dy * sx;
    if (Math.abs(denom) < 1e-6) return null;
    const t = ((x1 - ox) * sy - (y1 - oy) * sx) / denom;
    const u = ((x1 - ox) * dy - (y1 - oy) * dx) / denom;
    if (t > 2 && u >= 0 && u <= 1) return { t, x: ox + dx * t, y: oy + dy * t };
    return null;
  }

  function traceRay(ox, oy, ang, color, depth) {
    if (depth > 5) return;
    const dx = Math.cos(ang), dy = Math.sin(ang);
    let best = { t: 540, x: ox + dx * 540, y: oy + dy * 540, kind: "none" };

    // Arena boundary
    const bounds = [
      [0, 0, W, 0], [W, 0, W, H], [W, H, 0, H], [0, H, 0, 0],
    ];
    for (const b of bounds) {
      const h = raySegHit(ox, oy, dx, dy, b[0], b[1], b[2], b[3]);
      if (h && h.t < best.t) best = { ...h, kind: "wall" };
    }

    // Walls
    for (const w of cfg.walls) {
      const x1 = w.x - w.w / 2, y1 = w.y - w.h / 2, x2 = w.x + w.w / 2, y2 = w.y + w.h / 2;
      for (const s of [[x1, y1, x2, y1], [x2, y1, x2, y2], [x2, y2, x1, y2], [x1, y2, x1, y1]]) {
        const h = raySegHit(ox, oy, dx, dy, s[0], s[1], s[2], s[3]);
        if (h && h.t < best.t) best = { ...h, kind: "wall" };
      }
    }

    // Optics (mirrors, prisms, shadow blockers)
    optics.forEach((o, idx) => {
      const half = o.kind === "prism" ? 20 : 28;
      const nx = Math.cos(o.ang), ny = Math.sin(o.ang);
      const h = raySegHit(ox, oy, dx, dy, o.x - nx * half, o.y - ny * half, o.x + nx * half, o.y + ny * half);
      if (h && h.t < best.t) best = { ...h, kind: o.kind, optic: o, idx };
    });

    // Check receivers & dark sensors along segment
    cfg.receivers.forEach((r, ri) => {
      const px = r.x - ox, py = r.y - oy;
      const proj = px * dx + py * dy;
      if (proj > 0 && proj < best.t) {
        const dPerp = Math.abs(px * -dy + py * dx);
        if (dPerp < r.r && (r.color === "white" || color === "white" || r.color === color)) {
          hitReceivers.add(ri);
        }
      }
    });
    cfg.sensors.forEach((s, si) => {
      const px = s.x - ox, py = s.y - oy;
      const proj = px * dx + py * dy;
      if (proj > 0 && proj < best.t) {
        const dPerp = Math.abs(px * -dy + py * dx);
        if (dPerp < s.r) litSensors.add(si);
      }
    });

    segments.push({ x1: ox, y1: oy, x2: best.x, y2: best.y, color });

    if (best.kind === "mirror") {
      const o = best.optic;
      const nx = -Math.sin(o.ang), ny = Math.cos(o.ang);
      const dot = dx * nx + dy * ny;
      const rx = dx - 2 * dot * nx, ry = dy - 2 * dot * ny;
      traceRay(best.x, best.y, Math.atan2(ry, rx), color, depth + 1);
    } else if (best.kind === "prism" && color === "white") {
      // Split white laser into Red, Green, Blue refracted rays!
      traceRay(best.x, best.y, ang - 0.34, "red", depth + 1);
      traceRay(best.x, best.y, ang, "green", depth + 1);
      traceRay(best.x, best.y, ang + 0.34, "blue", depth + 1);
    }
  }

  function traceAll() {
    segments = [];
    hitReceivers = new Set();
    litSensors = new Set();
    traceRay(cfg.emitter.x, cfg.emitter.y, cfg.emitter.ang, cfg.color, 0);

    if (!sandbox && !won && hitReceivers.size === cfg.receivers.length && litSensors.size === 0) {
      won = true;
      playOpticsWin();
      setTimeout(() => api.onWin({ stars: 3, score: 1100 + levelIdx * 80, title: "Optics & Shadow Solved!" }), 420);
    }
  }

  function update(dt) {
    clock += Math.min(dt, 0.032);
    if (performance.now() - lastHud > 120) { lastHud = performance.now(); updateBanner(); }
  }

  function render() {
    ctx.fillStyle = "#090E1A";
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "rgba(148,163,184,0.08)";
    ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 30) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = 0; y < H; y += 30) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

    // Walls
    ctx.fillStyle = "#334155";
    for (const w of cfg.walls) {
      ctx.beginPath(); ctx.roundRect(w.x - w.w / 2, w.y - w.h / 2, w.w, w.h, 4); ctx.fill();
    }

    // Glowing Laser Rays
    for (const s of segments) {
      const c = RAY_COLORS[s.color] || "#FFFFFF";
      ctx.save();
      ctx.strokeStyle = c;
      ctx.shadowColor = c;
      ctx.shadowBlur = 12;
      ctx.globalAlpha = 0.55;
      ctx.lineWidth = 7;
      ctx.beginPath(); ctx.moveTo(s.x1, s.y1); ctx.lineTo(s.x2, s.y2); ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.lineWidth = 2.4;
      ctx.strokeStyle = "#FFFFFF";
      ctx.beginPath(); ctx.moveTo(s.x1, s.y1); ctx.lineTo(s.x2, s.y2); ctx.stroke();
      ctx.restore();
    }

    // Emitter
    ctx.save();
    ctx.translate(cfg.emitter.x, cfg.emitter.y);
    ctx.rotate(cfg.emitter.ang);
    ctx.fillStyle = "#EF4444";
    ctx.strokeStyle = "#FFFFFF";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(-14, -12, 26, 24, 5); ctx.fill(); ctx.stroke();
    ctx.restore();

    // Receivers
    cfg.receivers.forEach((r, idx) => {
      const lit = hitReceivers.has(idx);
      const col = RAY_COLORS[r.color] || "#FFFFFF";
      ctx.fillStyle = lit ? col : "rgba(30,41,59,0.9)";
      ctx.strokeStyle = col;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(r.x, r.y, r.r + (lit ? Math.sin(clock * 8) * 2 : 0), 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = lit ? "#0F172A" : col;
      ctx.font = "800 8px Inter, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(lit ? "ON!" : r.color.toUpperCase(), r.x, r.y + 3);
    });

    // Dark Shadow Sensors (must stay unlit!)
    cfg.sensors.forEach((s, idx) => {
      const exposed = litSensors.has(idx);
      ctx.fillStyle = exposed ? "rgba(239,68,68,0.4)" : "rgba(15,23,42,0.9)";
      ctx.strokeStyle = exposed ? "#EF4444" : "#94A3B8";
      ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = exposed ? "#FCA5A5" : "#CBD5E1";
      ctx.font = "800 8px Inter, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(exposed ? "LIT!" : "SHADE", s.x, s.y + 3);
    });

    // Optics elements
    optics.forEach((o, idx) => {
      ctx.save();
      ctx.translate(o.x, o.y);
      ctx.rotate(o.ang);
      const sel = idx === selected;
      if (o.kind === "mirror") {
        ctx.strokeStyle = sel ? "#FDE047" : "#93C5FD";
        ctx.lineWidth = 7;
        ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(-28, 0); ctx.lineTo(28, 0); ctx.stroke();
      } else if (o.kind === "blocker") {
        ctx.fillStyle = "#1E293B";
        ctx.strokeStyle = sel ? "#FDE047" : "#94A3B8";
        ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.roundRect(-28, -5, 56, 10, 4); ctx.fill(); ctx.stroke();
      } else {
        ctx.fillStyle = "rgba(186, 230, 253, 0.38)";
        ctx.strokeStyle = sel ? "#FDE047" : "#E0F2FE";
        ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(0, -22); ctx.lineTo(20, 18); ctx.lineTo(-20, 18); ctx.closePath(); ctx.fill(); ctx.stroke();
      }
      ctx.restore();
    });
  }

  return {
    logicalWidth: W,
    logicalHeight: H,
    totalLevels: LEVELS.length,
    loadLevel,
    getHint: () => "Drag mirrors, glass prisms (splits RGB beams!) and dark blockers. Keep SHADE sensors out of the beam!",
    update,
    render,
    onPointerDown(x, y) {
      for (let i = optics.length - 1; i >= 0; i--) {
        if (Math.hypot(x - optics[i].x, y - optics[i].y) < 34) {
          selected = i;
          dragging = true;
          playOpticsPlace();
          return;
        }
      }
    },
    onPointerMove(x, y) {
      if (dragging && selected >= 0) {
        optics[selected].x = Math.max(24, Math.min(W - 24, x));
        optics[selected].y = Math.max(24, Math.min(H - 24, y));
        traceAll();
      }
    },
    onPointerUp() { dragging = false; },
    destroy() {},
  };
}
