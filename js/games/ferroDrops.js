/* Ferrofluid Lab — Drag a live horseshoe magnet to herd shimmering liquid-metal drops into the beaker! */
import { playCoinPickup, playMagnetHazard, playMagnetToggle, playWin } from "../audio.js";

const W = 360;
const H = 460;

const LEVELS = Array.from({ length: 25 }, (_, i) => {
  const alt = i % 2 === 0;
  const walls = [
    { x: alt ? 40 : 160, y: 215, w: 160, h: 16 },
  ];
  if (i >= 2) walls.push({ x: alt ? 175 : 25, y: 300, w: 155, h: 16 });
  if (i >= 6) walls.push({ x: 132, y: 145, w: 96, h: 14 });
  if (i >= 12) walls.push({ x: alt ? 255 : 30, y: 250, w: 72, h: 14 });

  const traps = i >= 1 ? [
    { x: alt ? 258 : 72, y: 185, r: 16 },
    ...(i >= 4 ? [{ x: alt ? 84 : 276, y: 332, r: 15 }] : []),
    ...(i >= 9 ? [{ x: 180, y: 262, r: 14 }] : []),
    ...(i >= 15 ? [{ x: alt ? 290 : 70, y: 295, r: 14 }] : []),
  ] : [];

  return {
    name: [
      "Liquid Metal", "First Funnel", "Split Path", "Spike Dodge", "Double Wall",
      "Ferro Twist", "Narrow Gap", "Magnet Maze", "Twin Spikes", "Beaker Dash",
      "Dark Swarm", "Metal Rush", "Coil Trap", "Smooth Pour", "Drop Rescue",
      "Liquid Drift", "Apex Funnel", "Trap Valley", "Mega Herd", "Fluid Craft",
      "Pulse Run", "Alloy Maze", "Precision Lab", "Quantum Drops", "Ferro Master",
    ][i],
    count: 18 + Math.min(10, Math.floor(i / 2)),
    targetPct: Math.min(85, 65 + Math.floor(i / 3) * 3),
    beaker: { x: alt ? 248 : 34, y: 368, w: 78, h: 64 },
    spawn: { x: alt ? 92 : 268, y: 92 },
    walls,
    traps,
  };
});

export function createFerroDropsGame(ctx, api) {
  let levelIdx = 0;
  let sandbox = false;
  let cfg = LEVELS[0];
  let drops = [];
  let magnet = { x: W / 2, y: H / 2, active: false, mode: "N" }; // N=pull, S=push
  let saved = 0;
  let lost = 0;
  let pulseAnim = 0;
  let won = false;
  let failed = false;
  let resetTimer = null;
  let clock = 0;
  let sparks = [];
  let lastHud = 0;

  function clearTimer() {
    if (resetTimer !== null) { clearTimeout(resetTimer); resetTimer = null; }
  }

  function loadLevel(idx, isSandbox = false) {
    clearTimer();
    sandbox = isSandbox;
    levelIdx = Math.max(0, Math.min(LEVELS.length - 1, idx));
    cfg = LEVELS[levelIdx];
    drops = [];
    for (let i = 0; i < cfg.count; i++) {
      drops.push({
        x: cfg.spawn.x + (Math.random() - 0.5) * 44,
        y: cfg.spawn.y + (Math.random() - 0.5) * 32,
        vx: (Math.random() - 0.5) * 20,
        vy: 0,
        r: 7.5 + (i % 3) * 1.1,
        alive: true,
        inside: false,
      });
    }
    magnet = { x: W / 2, y: 200, active: false, mode: "N" };
    saved = 0;
    lost = 0;
    pulseAnim = 0;
    won = false;
    failed = false;
    sparks = [];
    renderControls();
    updateBanner();
  }

  function renderControls() {
    api.setControls(`
      <button class="ctrl-btn ${magnet.mode === "N" ? "danger" : "active"}" data-act="mode">${magnet.mode === "N" ? "PULL (N)" : "PUSH (S)"}</button>
      <button class="ctrl-btn primary" data-act="pulse">BLAST PULSE</button>
      <button class="ctrl-btn" data-act="reset">RETRY</button>
    `, (act) => {
      if (act === "mode") {
        magnet.mode = magnet.mode === "N" ? "S" : "N";
        playMagnetToggle(magnet.mode);
        renderControls();
      }
      if (act === "pulse") {
        pulseAnim = 1;
        playMagnetToggle("S");
        for (const d of drops) {
          if (!d.alive || d.inside) continue;
          const dx = d.x - magnet.x, dy = d.y - magnet.y;
          const dist = Math.hypot(dx, dy) || 1;
          if (dist < 170) {
            const boost = (1 - dist / 170) * 260;
            d.vx += (dx / dist) * boost;
            d.vy += (dy / dist) * boost - 50;
          }
        }
      }
      if (act === "reset") loadLevel(levelIdx, sandbox);
    });
  }

  function updateBanner() {
    const pct = Math.round((saved / cfg.count) * 100);
    api.setBanner(`
      <span><strong>${cfg.name}</strong> • Filled: ${pct}% (Need ${cfg.targetPct}%)</span>
      <span>Drops: ${saved}/${cfg.count}</span>
    `);
  }

  function update(dt) {
    const cDt = Math.min(dt, 0.032);
    clock += cDt;
    if (pulseAnim > 0) pulseAnim = Math.max(0, pulseAnim - cDt * 2.4);

    const bk = cfg.beaker;
    let newlySaved = 0;

    for (let i = 0; i < drops.length; i++) {
      const d = drops[i];
      if (!d.alive) continue;

      // Soft gravity
      d.vy += 120 * cDt;

      // Magnet interaction (active when pointer pressed/dragged)
      if (magnet.active && !d.inside) {
        const dx = magnet.x - d.x;
        const dy = magnet.y - d.y;
        const distSq = dx * dx + dy * dy + 650;
        const dist = Math.sqrt(distSq);
        if (dist < 185) {
          const dir = magnet.mode === "N" ? 1 : -1;
          const f = (128000 / distSq) * dir;
          d.vx += (dx / dist) * f * cDt;
          d.vy += (dy / dist) * f * cDt;
        }
      }

      // Soft bead-to-bead ferrofluid repulsion (keeps drops liquid & plump)
      for (let j = i + 1; j < drops.length; j++) {
        const o = drops[j];
        if (!o.alive) continue;
        const dx = o.x - d.x, dy = o.y - d.y;
        const dist = Math.hypot(dx, dy) || 0.1;
        const minD = d.r + o.r + 1.5;
        if (dist < minD) {
          const push = (minD - dist) * 0.45;
          const nx = dx / dist, ny = dy / dist;
          d.x -= nx * push;
          d.y -= ny * push;
          o.x += nx * push;
          o.y += ny * push;
        }
      }

      d.vx *= 0.965;
      d.vy *= 0.965;
      d.x += d.vx * cDt;
      d.y += d.vy * cDt;

      // Arena walls
      if (d.x < d.r + 6) { d.x = d.r + 6; d.vx = Math.abs(d.vx) * 0.45; }
      if (d.x > W - d.r - 6) { d.x = W - d.r - 6; d.vx = -Math.abs(d.vx) * 0.45; }
      if (d.y < d.r + 6) { d.y = d.r + 6; d.vy = Math.abs(d.vy) * 0.45; }
      if (d.y > H - d.r - 6) { d.y = H - d.r - 6; d.vy = -Math.abs(d.vy) * 0.35; }

      // Glass walls
      for (const w of cfg.walls) {
        const cx = Math.max(w.x, Math.min(d.x, w.x + w.w));
        const cy = Math.max(w.y, Math.min(d.y, w.y + w.h));
        const dx = d.x - cx, dy = d.y - cy;
        const dist2 = dx * dx + dy * dy;
        if (dist2 < d.r * d.r) {
          const dist = Math.sqrt(dist2) || 0.1;
          const nx = dx / dist, ny = dy / dist;
          d.x = cx + nx * d.r;
          d.y = cy + ny * d.r;
          const dot = d.vx * nx + d.vy * ny;
          if (dot < 0) { d.vx -= 1.45 * dot * nx; d.vy -= 1.45 * dot * ny; }
        }
      }

      // Traps
      if (!d.inside) {
        for (const tr of cfg.traps) {
          if (Math.hypot(d.x - tr.x, d.y - tr.y) < d.r + tr.r - 2) {
            if (!sandbox) {
              d.alive = false;
              lost += 1;
              playMagnetHazard();
              for (let k = 0; k < 5; k++) {
                const a = Math.random() * Math.PI * 2;
                sparks.push({ x: d.x, y: d.y, vx: Math.cos(a) * 90, vy: Math.sin(a) * 90, color: "#F87171", life: 0.45 });
              }
            } else {
              const ang = Math.atan2(d.y - tr.y, d.x - tr.x);
              d.vx = Math.cos(ang) * 180; d.vy = Math.sin(ang) * 180;
            }
          }
        }
      }

      // Beaker capture!
      if (d.alive && !d.inside && d.x > bk.x + 6 && d.x < bk.x + bk.w - 6 && d.y > bk.y + 8 && d.y < bk.y + bk.h) {
        d.inside = true;
        newlySaved += 1;
        d.vx *= 0.2; d.vy *= 0.2;
      }
      if (d.inside) {
        // Keep neatly inside beaker
        d.x = Math.max(bk.x + d.r + 3, Math.min(bk.x + bk.w - d.r - 3, d.x));
        d.y = Math.max(bk.y + d.r + 4, Math.min(bk.y + bk.h - d.r - 3, d.y));
      }
    }

    if (newlySaved > 0) {
      saved += newlySaved;
      playCoinPickup();
    }

    const pct = Math.round((saved / cfg.count) * 100);
    const aliveLeft = drops.filter((d) => d.alive && !d.inside).length;

    if (!sandbox && !won && !failed) {
      if (pct >= cfg.targetPct) {
        won = true;
        playWin();
        const stars = pct >= 92 ? 3 : pct >= cfg.targetPct + 10 ? 2 : 1;
        api.onWin({ stars, score: 500 + saved * 60 + stars * 180 + levelIdx * 30, title: "Beaker Filled!" });
      } else if (aliveLeft === 0 && pct < cfg.targetPct) {
        failed = true;
        api.onLose({ message: `Only ${pct}% reached the beaker. Avoid red spike traps!` });
        clearTimer();
        resetTimer = setTimeout(() => { if (failed) loadLevel(levelIdx, sandbox); }, 1100);
      }
    }

    sparks.forEach((s) => { s.x += s.vx * cDt; s.y += s.vy * cDt; s.life -= cDt * 1.9; });
    sparks = sparks.filter((s) => s.life > 0);
    if (performance.now() - lastHud > 100) { lastHud = performance.now(); updateBanner(); }
  }

  function render() {
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#E2E8F0");
    bg.addColorStop(1, "#F8FAFC");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle lab tile grid
    ctx.strokeStyle = "rgba(100, 116, 139, 0.1)";
    ctx.lineWidth = 1;
    for (let x = 28; x < W; x += 28) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = 28; y < H; y += 28) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

    // Beaker target
    const bk = cfg.beaker;
    const fillRatio = Math.min(1, saved / cfg.count);
    ctx.fillStyle = "rgba(16, 185, 129, 0.16)";
    ctx.fillRect(bk.x, bk.y, bk.w, bk.h);
    if (fillRatio > 0) {
      ctx.fillStyle = "rgba(16, 185, 129, 0.35)";
      ctx.fillRect(bk.x + 2, bk.y + bk.h - bk.h * fillRatio, bk.w - 4, bk.h * fillRatio);
    }
    ctx.strokeStyle = "#0F172A";
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(bk.x, bk.y);
    ctx.lineTo(bk.x, bk.y + bk.h);
    ctx.lineTo(bk.x + bk.w, bk.y + bk.h);
    ctx.lineTo(bk.x + bk.w, bk.y);
    ctx.stroke();
    ctx.fillStyle = "#047857";
    ctx.font = "800 10px Inter, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(`BEAKER ${Math.round(fillRatio * 100)}%`, bk.x + bk.w / 2, bk.y - 7);

    // Walls
    for (const w of cfg.walls) {
      ctx.fillStyle = "#334155";
      ctx.strokeStyle = "#94A3B8";
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(w.x, w.y, w.w, w.h, 6); ctx.fill(); ctx.stroke();
    }

    // Spike Traps
    for (const tr of cfg.traps) {
      ctx.fillStyle = "#EF4444";
      ctx.strokeStyle = "#FEE2E2";
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let k = 0; k < 12; k++) {
        const a = (k / 12) * Math.PI * 2 + clock * 1.4;
        const r = k % 2 === 0 ? tr.r + 3 : tr.r - 5;
        if (k === 0) ctx.moveTo(tr.x + Math.cos(a) * r, tr.y + Math.sin(a) * r);
        else ctx.lineTo(tr.x + Math.cos(a) * r, tr.y + Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Ferrofluid drops (glossy metallic sheen!)
    for (const d of drops) {
      if (!d.alive) continue;
      const grad = ctx.createRadialGradient(d.x - d.r * 0.35, d.y - d.r * 0.35, 1, d.x, d.y, d.r);
      grad.addColorStop(0, d.inside ? "#6EE7B7" : "#94A3B8");
      grad.addColorStop(0.45, d.inside ? "#059669" : "#1E293B");
      grad.addColorStop(1, "#020617");
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2); ctx.fill();
    }

    // Magnet field wave ring
    if (magnet.active || pulseAnim > 0) {
      const col = magnet.mode === "N" ? "239,68,68" : "37,99,235";
      ctx.strokeStyle = `rgba(${col}, ${pulseAnim > 0 ? pulseAnim * 0.8 : 0.38})`;
      ctx.lineWidth = 2.5;
      const rad = pulseAnim > 0 ? (1 - pulseAnim) * 165 : 34 + (clock * 32) % 44;
      ctx.beginPath(); ctx.arc(magnet.x, magnet.y, rad, 0, Math.PI * 2); ctx.stroke();
    }

    // Handheld horseshoe magnet cursor
    ctx.save();
    ctx.translate(magnet.x, magnet.y);
    ctx.fillStyle = magnet.mode === "N" ? "#EF4444" : "#2563EB";
    ctx.strokeStyle = "#FFFFFF";
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(0, 0, magnet.active ? 18 : 15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "800 12px Inter, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(magnet.mode, 0, 4);
    ctx.restore();

    for (const s of sparks) {
      ctx.globalAlpha = Math.max(0, s.life * 2);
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
    getHint: () => "Press & drag anywhere to move your magnet! Pull the liquid-metal drops around red spikes into the BEAKER.",
    update,
    render,
    onPointerDown(x, y) { magnet.x = x; magnet.y = y; magnet.active = true; },
    onPointerMove(x, y) { magnet.x = x; magnet.y = y; },
    onPointerUp() { magnet.active = false; },
    destroy() { clearTimer(); },
  };
}
