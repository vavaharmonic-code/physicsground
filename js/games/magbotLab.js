/* MagBot Lab — Guide a magnetic robot past walls, switches & laser hazards using N/S polarity magnets */
import { playMagnetHazard, playMagnetToggle, playSwitchClick, playWin } from "../audio.js";

const W = 360;
const H = 460;

const LEVELS = [
  // 5 handcrafted signature levels
  {
    name: "First Pull",
    start: { x: 64, y: 378 },
    goal: { x: 292, y: 100, r: 28 },
    magnets: [
      { x: 180, y: 378, mode: "OFF", power: 26000 },
      { x: 292, y: 230, mode: "OFF", power: 28000 },
    ],
    walls: [{ x: 180, y: 200, w: 22, h: 170 }],
    hazards: [],
    switches: [],
  },
  {
    name: "Repel Corner",
    start: { x: 62, y: 382 },
    goal: { x: 296, y: 92, r: 26 },
    magnets: [
      { x: 56, y: 215, mode: "OFF", power: 29000 },
      { x: 186, y: 92, mode: "OFF", power: 29000 },
      { x: 296, y: 265, mode: "OFF", power: 26000 },
    ],
    walls: [
      { x: 180, y: 315, w: 22, h: 190 },
      { x: 245, y: 190, w: 120, h: 20 },
    ],
    hazards: [{ x: 128, y: 165, w: 58, h: 12 }],
    switches: [],
  },
  {
    name: "Gate Switch",
    start: { x: 62, y: 390 },
    goal: { x: 300, y: 92, r: 26 },
    magnets: [
      { x: 108, y: 250, mode: "OFF", power: 28000 },
      { x: 258, y: 368, mode: "OFF", power: 29000 },
      { x: 298, y: 188, mode: "OFF", power: 29000 },
    ],
    walls: [{ x: 180, y: 280, w: 22, h: 220 }],
    hazards: [{ x: 68, y: 128, w: 68, h: 12 }],
    switches: [{ id: "g1", x: 112, y: 190, r: 16, gate: { x: 270, y: 138, w: 116, h: 18 } }],
  },
  {
    name: "Hazard Slalom",
    start: { x: 60, y: 400 },
    goal: { x: 300, y: 82, r: 25 },
    magnets: [
      { x: 118, y: 330, mode: "OFF", power: 30000 },
      { x: 250, y: 270, mode: "OFF", power: 30000 },
      { x: 108, y: 148, mode: "OFF", power: 30000 },
      { x: 290, y: 140, mode: "OFF", power: 30000 },
    ],
    walls: [
      { x: 150, y: 230, w: 18, h: 130 },
    ],
    hazards: [
      { x: 230, y: 365, w: 80, h: 12 },
      { x: 180, y: 92, w: 12, h: 78 },
    ],
    switches: [],
  },
  {
    name: "Twin Locks",
    start: { x: 58, y: 392 },
    goal: { x: 300, y: 84, r: 24 },
    magnets: [
      { x: 82, y: 235, mode: "OFF", power: 30000 },
      { x: 272, y: 382, mode: "OFF", power: 31000 },
      { x: 196, y: 170, mode: "OFF", power: 30000 },
      { x: 302, y: 176, mode: "OFF", power: 30000 },
    ],
    walls: [{ x: 176, y: 315, w: 20, h: 180 }],
    hazards: [{ x: 130, y: 105, w: 66, h: 12 }],
    switches: [
      { id: "a", x: 74, y: 296, r: 15, gate: { x: 268, y: 132, w: 112, h: 16 } },
      { id: "b", x: 262, y: 288, r: 15, gate: { x: 224, y: 84, w: 16, h: 86 } },
    ],
  },
];

// Expand with 20 escalating corridor & switch levels (total 25 levels)
const _EXTRA_NAMES = [
  "Polarity Drift", "Laser Maze", "Double Dipole", "Iron Canyon", "Core Circuit",
  "Coil Chamber", "Flux Tunnel", "Pulse Lock", "Tesla Vault", "MagBot Master",
  "Vector Vault", "Gauss Alley", "Faraday Lock", "Dual Switch", "Flux Citadel",
  "Magnet Core", "Plasma Grid", "Polarity Maze", "Induction Run", "Grand Dynamo",
];
for (let i = 0; i < 20; i++) {
  const alt = i % 2 === 0;
  const magnets = [
    { x: alt ? 105 : 255, y: 310 - (i % 3) * 14, mode: "OFF", power: 31500 },
    { x: 180 + (i >= 10 ? (alt ? -18 : 18) : 0), y: 230, mode: "OFF", power: 32500 },
    { x: alt ? 268 : 92, y: 160, mode: "OFF", power: 32500 },
    { x: alt ? 132 : 228, y: 102, mode: "OFF", power: 31000 },
  ];
  if (i >= 12) magnets.push({ x: alt ? 290 : 70, y: 356, mode: "OFF", power: 30000 });
  LEVELS.push({
    name: _EXTRA_NAMES[i],
    start: { x: alt ? 60 : 300, y: 400 },
    goal: { x: alt ? 298 : 62, y: 82, r: i >= 15 ? 22 : 24 },
    magnets,
    walls: [
      { x: alt ? 142 : 218, y: 316, w: 20, h: 156 },
      { x: alt ? 222 : 138, y: 182, w: 112, h: 18 },
      ...(i >= 11 ? [{ x: alt ? 106 : 254, y: 120, w: 66, h: 14 }] : []),
    ],
    hazards: [
      { x: 180, y: 394, w: 72, h: 12 },
      { x: alt ? 92 : 268, y: 202, w: 54, h: 12 },
      ...(i >= 4 ? [{ x: alt ? 292 : 68, y: 274, w: 12, h: 68 }] : []),
      ...(i >= 14 ? [{ x: 180, y: 138, w: 56, h: 12 }] : []),
    ],
    switches: i % 2 === 0
      ? [{ id: "s1", x: alt ? 76 : 284, y: 248, r: 15, gate: { x: alt ? 276 : 84, y: 128, w: 106, h: 16 } }]
      : i >= 11
      ? [
          { id: "sa", x: alt ? 76 : 284, y: 320, r: 14, gate: { x: alt ? 274 : 86, y: 136, w: 102, h: 15 } },
          { id: "sb", x: alt ? 268 : 92, y: 240, r: 14, gate: { x: alt ? 224 : 136, y: 82, w: 16, h: 86 } },
        ]
      : [],
  });
}

export function createMagbotLabGame(ctx, api) {
  let levelIdx = 0;
  let sandbox = false;
  let cfg = LEVELS[0];
  let bot = { x: 64, y: 378, vx: 0, vy: 0, r: 14, ang: 0 };
  let magnets = [];
  let switches = [];
  let trail = [];
  let sparks = [];
  let won = false;
  let crashed = false;
  let clicks = 0;
  let clock = 0;
  let lastHud = 0;

  function loadLevel(idx, isSandbox = false) {
    sandbox = isSandbox;
    levelIdx = Math.max(0, Math.min(LEVELS.length - 1, idx));
    cfg = LEVELS[levelIdx];
    bot = { x: cfg.start.x, y: cfg.start.y, vx: 0, vy: 0, r: 14, ang: 0 };
    magnets = cfg.magnets.map((m) => ({ ...m, mode: "OFF", pulse: 0 }));
    switches = cfg.switches.map((s) => ({ ...s, active: false }));
    trail = [];
    sparks = [];
    won = false;
    crashed = false;
    clicks = 0;
    clock = 0;
    renderControls();
    updateBanner();
  }

  function renderControls() {
    api.setControls(`
      <button class="ctrl-btn" data-act="alloff">ALL OFF</button>
      <button class="ctrl-btn primary" data-act="reset">RETRY</button>
    `, (act) => {
      if (act === "alloff") {
        magnets.forEach((m) => { m.mode = "OFF"; });
        playMagnetToggle("OFF");
      }
      if (act === "reset") loadLevel(levelIdx, sandbox);
    });
  }

  function updateBanner() {
    const swDone = switches.filter((s) => s.active).length;
    const swTxt = switches.length ? ` • Switch ${swDone}/${switches.length}` : "";
    api.setBanner(`
      <span><strong>${cfg.name}</strong>${swTxt}</span>
      <span>Taps: ${clicks}</span>
    `);
  }

  function emitSparks(x, y, color, count = 10) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 35 + Math.random() * 115;
      sparks.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, color, life: 0.55 });
    }
  }

  function collideRect(rx, ry, rw, rh) {
    const cx = Math.max(rx - rw / 2, Math.min(bot.x, rx + rw / 2));
    const cy = Math.max(ry - rh / 2, Math.min(bot.y, ry + rh / 2));
    const dx = bot.x - cx;
    const dy = bot.y - cy;
    const d2 = dx * dx + dy * dy;
    if (d2 < bot.r * bot.r) {
      const d = Math.sqrt(d2) || 0.001;
      const pen = bot.r - d;
      const nx = dx / d, ny = dy / d;
      bot.x += nx * pen;
      bot.y += ny * pen;
      const vn = bot.vx * nx + bot.vy * ny;
      if (vn < 0) {
        bot.vx -= 1.48 * vn * nx;
        bot.vy -= 1.48 * vn * ny;
      }
      return true;
    }
    return false;
  }

  function update(dt) {
    const cDt = Math.min(dt, 0.032);
    clock += cDt;

    if (!won && !crashed) {
      let fx = 0, fy = 0;
      for (const m of magnets) {
        m.pulse = Math.max(0, m.pulse - cDt * 2.8);
        if (m.mode === "OFF") continue;
        const dx = m.x - bot.x;
        const dy = m.y - bot.y;
        const distSq = Math.max(900, dx * dx + dy * dy);
        const dist = Math.sqrt(distSq);
        // North (N) attracts robot, South (S) repels robot
        const dir = m.mode === "N" ? 1 : -1;
        const mag = (m.power / distSq) * dir * 18;
        fx += (dx / dist) * mag;
        fy += (dy / dist) * mag;
      }

      bot.vx = (bot.vx + fx * cDt) * 0.968;
      bot.vy = (bot.vy + fy * cDt) * 0.968;
      const maxSpd = 230;
      const spd = Math.hypot(bot.vx, bot.vy);
      if (spd > maxSpd) {
        bot.vx = (bot.vx / spd) * maxSpd;
        bot.vy = (bot.vy / spd) * maxSpd;
      }

      bot.x += bot.vx * cDt;
      bot.y += bot.vy * cDt;
      if (spd > 8) bot.ang = Math.atan2(bot.vy, bot.vx);

      // Arena walls
      if (bot.x < bot.r + 8) { bot.x = bot.r + 8; bot.vx = Math.abs(bot.vx) * 0.65; }
      if (bot.x > W - bot.r - 8) { bot.x = W - bot.r - 8; bot.vx = -Math.abs(bot.vx) * 0.65; }
      if (bot.y < bot.r + 8) { bot.y = bot.r + 8; bot.vy = Math.abs(bot.vy) * 0.65; }
      if (bot.y > H - bot.r - 8) { bot.y = H - bot.r - 8; bot.vy = -Math.abs(bot.vy) * 0.65; }

      // Solid walls & closed gates
      for (const w of cfg.walls) collideRect(w.x, w.y, w.w, w.h);
      for (const s of switches) {
        if (!s.active) collideRect(s.gate.x, s.gate.y, s.gate.w, s.gate.h);
        if (!s.active && Math.hypot(bot.x - s.x, bot.y - s.y) < bot.r + s.r) {
          s.active = true;
          playSwitchClick();
          emitSparks(s.x, s.y, "#4ADE80", 16);
          api.toast("Gate unlocked!");
        }
      }

      // Laser hazards
      for (const hz of cfg.hazards) {
        if (collideRect(hz.x, hz.y, hz.w, hz.h)) {
          if (!sandbox) {
            crashed = true;
            playMagnetHazard();
            emitSparks(bot.x, bot.y, "#F87171", 18);
            api.onLose({ message: "Zapped by laser barrier! Toggle polarity to steer clear." });
            setTimeout(() => { if (crashed) loadLevel(levelIdx, sandbox); }, 800);
          }
        }
      }

      // Trail
      if (spd > 20) {
        trail.push({ x: bot.x, y: bot.y, life: 0.45 });
        if (trail.length > 28) trail.shift();
      }

      // Goal zone
      if (!sandbox && Math.hypot(bot.x - cfg.goal.x, bot.y - cfg.goal.y) < cfg.goal.r + 6) {
        won = true;
        playWin();
        emitSparks(cfg.goal.x, cfg.goal.y, "#4ADE80", 24);
        const stars = clicks <= magnets.length + 2 ? 3 : clicks <= magnets.length + 5 ? 2 : 1;
        const score = Math.max(400, 1200 - clicks * 45 + levelIdx * 50);
        api.onWin({ stars, score, title: "MagBot Delivered!" });
      }
    }

    trail.forEach((t) => { t.life -= cDt; });
    trail = trail.filter((t) => t.life > 0);
    sparks.forEach((s) => { s.x += s.vx * cDt; s.y += s.vy * cDt; s.life -= cDt * 1.6; });
    sparks = sparks.filter((s) => s.life > 0);

    if (performance.now() - lastHud > 100) { lastHud = performance.now(); updateBanner(); }
  }

  function render() {
    // Sleek dark laboratory grid
    ctx.fillStyle = "#0B1220";
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "rgba(148, 163, 184, 0.08)";
    ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 28) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = 0; y < H; y += 28) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

    // Frame border
    ctx.strokeStyle = "#1E293B";
    ctx.lineWidth = 12;
    ctx.strokeRect(4, 4, W - 8, H - 8);

    // Goal zone
    const gPulse = Math.sin(clock * 4) * 3;
    ctx.fillStyle = "rgba(16, 185, 129, 0.2)";
    ctx.strokeStyle = "#10B981";
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(cfg.goal.x, cfg.goal.y, cfg.goal.r + gPulse * 0.6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#A7F3D0";
    ctx.font = "800 9px Inter, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("GOAL", cfg.goal.x, cfg.goal.y + 3);

    // Switches & Gates
    for (const s of switches) {
      ctx.fillStyle = s.active ? "rgba(74, 222, 128, 0.22)" : "rgba(250, 204, 21, 0.22)";
      ctx.strokeStyle = s.active ? "#4ADE80" : "#FACC15";
      ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = s.active ? "#4ADE80" : "#FDE047";
      ctx.font = "800 8px Inter, sans-serif";
      ctx.fillText(s.active ? "OPEN" : "KEY", s.x, s.y + 3);

      if (!s.active) {
        ctx.fillStyle = "#EAB308";
        ctx.strokeStyle = "#FEF08A";
        ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.roundRect(s.gate.x - s.gate.w / 2, s.gate.y - s.gate.h / 2, s.gate.w, s.gate.h, 4); ctx.fill(); ctx.stroke();
      }
    }

    // Walls
    ctx.fillStyle = "#334155";
    ctx.strokeStyle = "#64748B";
    ctx.lineWidth = 2;
    for (const w of cfg.walls) {
      ctx.beginPath(); ctx.roundRect(w.x - w.w / 2, w.y - w.h / 2, w.w, w.h, 5); ctx.fill(); ctx.stroke();
    }

    // Laser Hazards
    for (const hz of cfg.hazards) {
      const glow = 0.72 + Math.sin(clock * 11) * 0.22;
      ctx.fillStyle = `rgba(239, 68, 68, ${glow})`;
      ctx.shadowColor = "#EF4444";
      ctx.shadowBlur = 14;
      ctx.beginPath(); ctx.roundRect(hz.x - hz.w / 2, hz.y - hz.h / 2, hz.w, hz.h, 4); ctx.fill();
      ctx.shadowBlur = 0;
    }

    // Magnets + Force Field Indicators
    for (const m of magnets) {
      if (m.mode !== "OFF") {
        const isN = m.mode === "N";
        const col = isN ? "239, 68, 68" : "59, 130, 246";
        for (let r = 0; r < 3; r++) {
          const rad = 26 + ((clock * (isN ? -36 : 36) + r * 24) % 72 + 72) % 72;
          ctx.strokeStyle = `rgba(${col}, ${(1 - rad / 98) * 0.55})`;
          ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(m.x, m.y, rad, 0, Math.PI * 2); ctx.stroke();
        }
        // Dashed vector tether line to robot
        ctx.strokeStyle = `rgba(${col}, 0.35)`;
        ctx.setLineDash([4, 5]);
        ctx.beginPath(); ctx.moveTo(m.x, m.y); ctx.lineTo(bot.x, bot.y); ctx.stroke();
        ctx.setLineDash([]);
      }

      const mr = 21 + m.pulse * 4;
      ctx.fillStyle = m.mode === "N" ? "#EF4444" : m.mode === "S" ? "#2563EB" : "#1E293B";
      ctx.strokeStyle = m.mode === "OFF" ? "#64748B" : "#FFFFFF";
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(m.x, m.y, mr, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#FFFFFF";
      ctx.font = "800 13px Inter, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(m.mode === "OFF" ? "●" : m.mode, m.x, m.y + 4.5);
    }

    // Robot trail
    for (const t of trail) {
      ctx.fillStyle = `rgba(56, 189, 248, ${t.life * 0.9})`;
      ctx.beginPath(); ctx.arc(t.x, t.y, 4.2, 0, Math.PI * 2); ctx.fill();
    }

    // MagBot Character
    ctx.save();
    ctx.translate(bot.x, bot.y);
    ctx.rotate(bot.ang);
    ctx.fillStyle = "#E2E8F0";
    ctx.strokeStyle = "#38BDF8";
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(0, 0, bot.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Visor & glowing eyes
    ctx.fillStyle = "#0F172A";
    ctx.beginPath(); ctx.roundRect(-2, -7, 11, 14, 4); ctx.fill();
    ctx.fillStyle = "#38BDF8";
    ctx.beginPath(); ctx.arc(4, -3, 2, 0, Math.PI * 2); ctx.arc(4, 3, 2, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // Sparks
    for (const s of sparks) {
      ctx.globalAlpha = Math.max(0, s.life * 1.8);
      ctx.fillStyle = s.color;
      ctx.beginPath(); ctx.arc(s.x, s.y, 3, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  return {
    logicalWidth: W,
    logicalHeight: H,
    totalLevels: LEVELS.length,
    loadLevel,
    getHint: () => "Tap magnets to cycle N (PULL), S (PUSH), or OFF. Hit yellow KEY switches to open gates!",
    update,
    render,
    onPointerDown(x, y) {
      if (won || crashed) return;
      for (const m of magnets) {
        if (Math.hypot(x - m.x, y - m.y) < 34) {
          m.mode = m.mode === "OFF" ? "N" : m.mode === "N" ? "S" : "OFF";
          m.pulse = 1;
          clicks += 1;
          playMagnetToggle(m.mode);
          emitSparks(m.x, m.y, m.mode === "N" ? "#F87171" : m.mode === "S" ? "#60A5FA" : "#94A3B8", 8);
          updateBanner();
          return;
        }
      }
    },
    onPointerMove() {},
    onPointerUp() {},
    destroy() {},
  };
}
