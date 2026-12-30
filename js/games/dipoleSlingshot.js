/* Dipole Slingshot — Slingshot a charged puck through N/S magnetic poles, collect Flux Cores & dock! */
import { playCoinPickup, playMagnetHazard, playMagnetLaunch, playMagnetToggle, playWin } from "../audio.js";

const W = 360;
const H = 460;
const K_POLE = 165000;

const LEVELS = Array.from({ length: 25 }, (_, i) => {
  const alt = i % 2 === 0;
  const poles = [
    { x: alt ? 128 : 232, y: 270 - (i % 3) * 18, mode: i % 3 === 0 ? "N" : "S", strength: 1.05 + (i % 4) * 0.08 },
    { x: alt ? 248 : 112, y: 175 + (i % 2) * 20, mode: i % 2 === 0 ? "S" : "N", strength: 1.1 },
  ];
  if (i >= 3) poles.push({ x: 180, y: 225, mode: i % 2 === 0 ? "N" : "S", strength: 1.05 });
  if (i >= 9) poles.push({ x: alt ? 275 : 85, y: 318, mode: "N", strength: 1.0 });
  if (i >= 16) poles.push({ x: alt ? 88 : 272, y: 128, mode: "S", strength: 1.08 });

  const cores = [
    { x: alt ? 235 : 125, y: 295 },
    { x: 180, y: 155 + (i % 3) * 16 },
  ];
  if (i >= 5) cores.push({ x: alt ? 95 : 265, y: 195 });
  if (i >= 12) cores.push({ x: alt ? 272 : 88, y: 245 });

  const bumpers = i >= 1 ? [
    { x: alt ? 88 : 272, y: 332, r: 16 },
    ...(i >= 6 ? [{ x: alt ? 286 : 74, y: 140, r: 15 }] : []),
    ...(i >= 14 ? [{ x: 180, y: 300, r: 14 }] : []),
  ] : [];

  const hazards = i >= 4 ? [
    { x: alt ? 148 : 148, y: 210 + (i % 2) * 32, w: 66, h: 16 },
    ...(i >= 11 ? [{ x: alt ? 44 : 244, y: 130, w: 64, h: 14 }] : []),
  ] : [];

  return {
    name: [
      "First Flick", "Polar Curve", "Core Hunt", "Dual Dipole", "Red Wall",
      "Triple Core", "Pinball Field", "Curve Shot", "Orbit Bank", "Flux Ring",
      "Twin Guard", "Laser Alley", "Quad Core", "Sling Canyon", "Gravity Bend",
      "Coil Vault", "North Pull", "South Repel", "Bounce Arc", "Gauss Bank",
      "Vector Master", "Omega Field", "Tesla Pinball", "Quantum Orbit", "Dipole King",
    ][i],
    start: { x: alt ? 66 : 294, y: 392 },
    goal: { x: alt ? 288 : 72, y: 78, r: i >= 18 ? 22 : 26 },
    poles,
    cores,
    bumpers,
    hazards,
  };
});

export function createDipoleSlingshotGame(ctx, api) {
  let levelIdx = 0;
  let sandbox = false;
  let cfg = LEVELS[0];
  let poles = [];
  let cores = [];
  let puck = null;
  let trail = [];
  let preview = [];
  let dragCurr = null;
  let draggingAim = false;
  let shots = 0;
  let won = false;
  let clock = 0;
  let sparks = [];
  let lastHud = 0;

  function resetPuck() {
    puck = { x: cfg.start.x, y: cfg.start.y, vx: 0, vy: 0, r: 11, launched: false };
    cores.forEach((c) => { c.got = false; });
    trail = [];
    preview = [];
    draggingAim = false;
    dragCurr = null;
  }

  function loadLevel(idx, isSandbox = false) {
    sandbox = isSandbox;
    levelIdx = Math.max(0, Math.min(LEVELS.length - 1, idx));
    cfg = LEVELS[levelIdx];
    poles = cfg.poles.map((p) => ({ ...p, pulse: 0 }));
    cores = cfg.cores.map((c) => ({ ...c, got: false }));
    shots = 0;
    won = false;
    sparks = [];
    resetPuck();
    renderControls();
    updateBanner();
  }

  function accelAt(x, y) {
    let ax = 0, ay = 0;
    for (const p of poles) {
      if (p.mode === "OFF") continue;
      const dx = p.x - x, dy = p.y - y;
      const dSq = dx * dx + dy * dy + 1100;
      const d = Math.sqrt(dSq);
      const sign = p.mode === "N" ? 1 : -1;
      const f = (K_POLE * p.strength * sign) / dSq;
      ax += (dx / d) * f;
      ay += (dy / d) * f;
    }
    return { ax, ay };
  }

  function computePreview(vx, vy) {
    preview = [];
    let x = puck.x, y = puck.y, cvx = vx, cvy = vy;
    const dt = 0.02;
    for (let i = 0; i < 65; i++) {
      const { ax, ay } = accelAt(x, y);
      cvx += ax * dt;
      cvy += ay * dt;
      x += cvx * dt;
      y += cvy * dt;
      if (x < 12 || x > W - 12) cvx *= -0.82;
      if (y < 12 || y > H - 12) cvy *= -0.82;
      x = Math.max(12, Math.min(W - 12, x));
      y = Math.max(12, Math.min(H - 12, y));
      if (i % 3 === 0) preview.push({ x, y });
    }
  }

  function spawnSparks(x, y, color, count = 10) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = 35 + Math.random() * 120;
      sparks.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, color, life: 0.5 });
    }
  }

  function renderControls() {
    api.setControls(`
      <button class="ctrl-btn primary" data-act="retry">RESET SHOT</button>
      <button class="ctrl-btn" data-act="flipall">FLIP POLES</button>
    `, (act) => {
      if (act === "retry") { resetPuck(); updateBanner(); }
      if (act === "flipall") {
        poles.forEach((p) => { p.mode = p.mode === "N" ? "S" : p.mode === "S" ? "N" : "N"; p.pulse = 1; });
        playMagnetToggle("N");
      }
    });
  }

  function updateBanner() {
    const got = cores.filter((c) => c.got).length;
    api.setBanner(`
      <span><strong>${cfg.name}</strong> • Cores: ${got}/${cores.length}</span>
      <span>Shots: ${shots}</span>
    `);
  }

  function update(dt) {
    const cDt = Math.min(dt, 0.032);
    clock += cDt;
    poles.forEach((p) => { p.pulse = Math.max(0, p.pulse - cDt * 2.5); });

    if (puck.launched && !won) {
      const sub = 5;
      const sdt = cDt / sub;
      for (let s = 0; s < sub; s++) {
        const { ax, ay } = accelAt(puck.x, puck.y);
        puck.vx = (puck.vx + ax * sdt) * 0.9992;
        puck.vy = (puck.vy + ay * sdt) * 0.9992;
        const spd = Math.hypot(puck.vx, puck.vy);
        if (spd > 440) { puck.vx = (puck.vx / spd) * 440; puck.vy = (puck.vy / spd) * 440; }

        puck.x += puck.vx * sdt;
        puck.y += puck.vy * sdt;

        // Walls bounce cleanly
        if (puck.x < puck.r + 6) { puck.x = puck.r + 6; puck.vx = Math.abs(puck.vx) * 0.84; }
        if (puck.x > W - puck.r - 6) { puck.x = W - puck.r - 6; puck.vx = -Math.abs(puck.vx) * 0.84; }
        if (puck.y < puck.r + 6) { puck.y = puck.r + 6; puck.vy = Math.abs(puck.vy) * 0.84; }
        if (puck.y > H - puck.r - 6) { puck.y = H - puck.r - 6; puck.vy = -Math.abs(puck.vy) * 0.84; }

        // Bumpers
        for (const b of cfg.bumpers) {
          const dx = puck.x - b.x, dy = puck.y - b.y;
          const d = Math.hypot(dx, dy);
          if (d < puck.r + b.r && d > 0.1) {
            const nx = dx / d, ny = dy / d;
            puck.x = b.x + nx * (puck.r + b.r + 1);
            puck.y = b.y + ny * (puck.r + b.r + 1);
            const dot = puck.vx * nx + puck.vy * ny;
            if (dot < 0) {
              puck.vx -= 2.1 * dot * nx;
              puck.vy -= 2.1 * dot * ny;
            }
            spawnSparks(b.x + nx * b.r, b.y + ny * b.r, "#38BDF8", 7);
          }
        }

        // Hazards
        for (const hz of cfg.hazards) {
          if (puck.x + puck.r > hz.x && puck.x - puck.r < hz.x + hz.w && puck.y + puck.r > hz.y && puck.y - puck.r < hz.y + hz.h) {
            playMagnetHazard();
            spawnSparks(puck.x, puck.y, "#F87171", 16);
            resetPuck();
            updateBanner();
            return;
          }
        }

        // Cores
        for (const c of cores) {
          if (!c.got && Math.hypot(puck.x - c.x, puck.y - c.y) < puck.r + 13) {
            c.got = true;
            playCoinPickup();
            spawnSparks(c.x, c.y, "#FACC15", 12);
          }
        }

        // Goal check (all cores collected!)
        const allGot = cores.every((c) => c.got);
        if (!sandbox && allGot && Math.hypot(puck.x - cfg.goal.x, puck.y - cfg.goal.y) < cfg.goal.r + 5) {
          won = true;
          playWin();
          spawnSparks(cfg.goal.x, cfg.goal.y, "#4ADE80", 24);
          const stars = shots <= 1 ? 3 : shots <= 3 ? 2 : 1;
          api.onWin({ stars, score: Math.max(450, 1300 - shots * 140 + cores.length * 100 + levelIdx * 35), title: "சூப்பர் குறி!" });
          return;
        }
      }

      trail.push({ x: puck.x, y: puck.y });
      if (trail.length > 52) trail.shift();

      if (Math.hypot(puck.vx, puck.vy) < 18) {
        resetPuck();
      }
    }

    sparks.forEach((s) => { s.x += s.vx * cDt; s.y += s.vy * cDt; s.life -= cDt * 1.8; });
    sparks = sparks.filter((s) => s.life > 0);
    if (performance.now() - lastHud > 100) { lastHud = performance.now(); updateBanner(); }
  }

  function render() {
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#0F172A");
    bg.addColorStop(1, "#1E1B4B");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle hex/grid lines
    ctx.strokeStyle = "rgba(148, 163, 184, 0.08)";
    ctx.lineWidth = 1;
    for (let x = 30; x < W; x += 30) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = 30; y < H; y += 30) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

    // Goal Ring (locks until all cores collected)
    const allGot = cores.every((c) => c.got);
    ctx.fillStyle = allGot ? "rgba(16, 185, 129, 0.25)" : "rgba(148, 163, 184, 0.14)";
    ctx.strokeStyle = allGot ? "#4ADE80" : "#64748B";
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(cfg.goal.x, cfg.goal.y, cfg.goal.r + (allGot ? Math.sin(clock * 6) * 2.5 : 0), 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = allGot ? "#A7F3D0" : "#94A3B8";
    ctx.font = "800 9px Inter, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(allGot ? "GOAL" : "LOCK", cfg.goal.x, cfg.goal.y + 3);

    // Hazards
    for (const hz of cfg.hazards) {
      ctx.fillStyle = "#EF4444";
      ctx.strokeStyle = "#FCA5A5";
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.roundRect(hz.x, hz.y, hz.w, hz.h, 5); ctx.fill(); ctx.stroke();
    }

    // Bumpers
    for (const b of cfg.bumpers) {
      ctx.fillStyle = "#334155";
      ctx.strokeStyle = "#38BDF8";
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }

    // Flux Cores
    for (const c of cores) {
      if (c.got) continue;
      const r = 10 + Math.sin(clock * 5 + c.x) * 1.5;
      ctx.fillStyle = "#FACC15";
      ctx.strokeStyle = "#FEF08A";
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(c.x, c.y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }

    // Dipole Poles
    for (const p of poles) {
      if (p.mode !== "OFF") {
        ctx.strokeStyle = p.mode === "N" ? "rgba(239, 68, 68, 0.3)" : "rgba(59, 130, 246, 0.3)";
        ctx.setLineDash([4, 5]);
        const rad = 28 + ((clock * (p.mode === "N" ? -28 : 28)) % 36 + 36) % 36;
        ctx.beginPath(); ctx.arc(p.x, p.y, rad, 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.fillStyle = p.mode === "N" ? "#EF4444" : p.mode === "S" ? "#2563EB" : "#475569";
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(p.x, p.y, 19 + p.pulse * 4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#FFFFFF";
      ctx.font = "800 13px Inter, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(p.mode === "OFF" ? "○" : p.mode, p.x, p.y + 4.5);
    }

    // Live predicted trajectory
    for (let i = 0; i < preview.length; i++) {
      ctx.fillStyle = `rgba(250, 204, 21, ${0.75 - i * 0.03})`;
      ctx.beginPath(); ctx.arc(preview[i].x, preview[i].y, 2.8, 0, Math.PI * 2); ctx.fill();
    }

    // Active trail
    if (trail.length > 1) {
      ctx.strokeStyle = "#38BDF8";
      ctx.lineWidth = 3;
      ctx.beginPath();
      trail.forEach((pt, i) => (i === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
      ctx.stroke();
    }

    // Aim slingshot elastic
    if (draggingAim && dragCurr && !puck.launched) {
      ctx.strokeStyle = "rgba(253, 224, 71, 0.8)";
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(puck.x, puck.y); ctx.lineTo(dragCurr.x, dragCurr.y); ctx.stroke();
    }

    // Steel Magnetic Puck
    const g = ctx.createRadialGradient(puck.x - 3, puck.y - 3, 1.5, puck.x, puck.y, puck.r);
    g.addColorStop(0, "#FFFFFF");
    g.addColorStop(0.5, "#94A3B8");
    g.addColorStop(1, "#0F172A");
    ctx.fillStyle = g;
    ctx.strokeStyle = "#38BDF8";
    ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(puck.x, puck.y, puck.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Sparks
    for (const s of sparks) {
      ctx.globalAlpha = Math.max(0, s.life * 2);
      ctx.fillStyle = s.color;
      ctx.beginPath(); ctx.arc(s.x, s.y, 3, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;

    if (!puck.launched && !draggingAim) {
      ctx.fillStyle = "rgba(15, 23, 42, 0.72)";
      ctx.beginPath(); ctx.roundRect(42, 14, W - 84, 24, 12); ctx.fill();
      ctx.fillStyle = "#E2E8F0";
      ctx.font = "700 10.5px Inter, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("Pull puck back to aim • Tap poles to flip N/S", W / 2, 30);
    }
  }

  return {
    logicalWidth: W,
    logicalHeight: H,
    totalLevels: LEVELS.length,
    loadLevel,
    getHint: () => "Pull back from anywhere to aim the curved slingshot! Collect ALL yellow Flux Cores before hitting GOAL.",
    update,
    render,
    onPointerDown(x, y) {
      if (won || puck.launched) return;
      // Tap a magnet pole to toggle N / S / OFF
      for (const p of poles) {
        if (Math.hypot(x - p.x, y - p.y) <= 26) {
          p.mode = p.mode === "N" ? "S" : p.mode === "S" ? "OFF" : "N";
          p.pulse = 1;
          playMagnetToggle(p.mode);
          return;
        }
      }
      draggingAim = true;
      dragCurr = { x, y };
    },
    onPointerMove(x, y) {
      if (!draggingAim || puck.launched) return;
      dragCurr = { x, y };
      const vx = Math.max(-360, Math.min(360, (puck.x - x) * 3.1));
      const vy = Math.max(-360, Math.min(360, (puck.y - y) * 3.1));
      computePreview(vx, vy);
    },
    onPointerUp(x, y) {
      if (!draggingAim || puck.launched) return;
      const vx = Math.max(-360, Math.min(360, (puck.x - x) * 3.1));
      const vy = Math.max(-360, Math.min(360, (puck.y - y) * 3.1));
      draggingAim = false;
      dragCurr = null;
      preview = [];
      if (Math.hypot(vx, vy) > 35) {
        puck.vx = vx;
        puck.vy = vy;
        puck.launched = true;
        shots += 1;
        playMagnetLaunch();
        updateBanner();
      }
    },
    destroy() {},
  };
}
