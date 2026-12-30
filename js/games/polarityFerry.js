/* Polarity Ferry — Drag N/S buoy magnets on water to push & pull your magnetic boat safely to port! */
import { playMagnetHazard, playMagnetToggle, playWin } from "../audio.js";

const W = 360;
const H = 460;

const LEVELS = Array.from({ length: 20 }, (_, i) => {
  const alt = i % 2 === 0;
  const rocks = [
    { x: 180, y: 245, r: 26 + (i % 3) * 4 },
    { x: alt ? 92 : 268, y: 170, r: 22 },
  ];
  if (i >= 2) rocks.push({ x: alt ? 268 : 92, y: 315, r: 22 });
  if (i >= 6) rocks.push({ x: alt ? 225 : 135, y: 125, r: 19 });
  if (i >= 11) rocks.push({ x: alt ? 115 : 245, y: 270, r: 18 });

  const buoys = [
    { x: alt ? 76 : 284, y: 355, mode: "S" },
    { x: alt ? 276 : 84, y: 215, mode: "N" },
    ...(i >= 4 ? [{ x: 180, y: 132, mode: i % 2 === 0 ? "S" : "N" }] : []),
  ];

  return {
    name: [
      "Harbor Entry", "First Push", "Twin Rocks", "Channel Pull", "Calm Cove",
      "Buoy Drift", "Coral Curve", "North Dock", "South Breeze", "Zigzag Bay",
      "Reef Slalom", "Island Hop", "Magnet Current", "Foggy Port", "Narrow Strait",
      "Twin Reefs", "Anchor Bend", "Polar Tide", "Harbor Master", "Ocean Legend",
    ][i],
    boatPol: i % 2 === 0 ? "N" : "S",
    start: { x: alt ? 68 : 292, y: 400 },
    port: { x: alt ? 290 : 70, y: 72, r: 30 },
    rocks,
    buoys,
  };
});

export function createPolarityFerryGame(ctx, api) {
  let levelIdx = 0;
  let sandbox = false;
  let cfg = LEVELS[0];
  let boat = null;
  let buoys = [];
  let dragBuoy = null;
  let ripples = [];
  let won = false;
  let bumps = 0;
  let clock = 0;
  let lastHud = 0;

  function loadLevel(idx, isSandbox = false) {
    sandbox = isSandbox;
    levelIdx = Math.max(0, Math.min(LEVELS.length - 1, idx));
    cfg = LEVELS[levelIdx];
    boat = { x: cfg.start.x, y: cfg.start.y, vx: 0, vy: 0, ang: -Math.PI / 2, pol: cfg.boatPol };
    buoys = cfg.buoys.map((b) => ({ ...b }));
    dragBuoy = null;
    ripples = [];
    won = false;
    bumps = 0;
    renderControls();
    updateBanner();
  }

  function renderControls() {
    api.setControls(`
      <button class="ctrl-btn ${boat.pol === "N" ? "danger" : "active"}" data-act="pol">BOAT: ${boat.pol}</button>
      <button class="ctrl-btn primary" data-act="reset">RESTART</button>
    `, (act) => {
      if (act === "pol") {
        boat.pol = boat.pol === "N" ? "S" : "N";
        playMagnetToggle(boat.pol);
        renderControls();
      }
      if (act === "reset") loadLevel(levelIdx, sandbox);
    });
  }

  function updateBanner() {
    api.setBanner(`
      <span><strong>${cfg.name}</strong> • Same pushes, Opposite pulls!</span>
      <span>Bumps: ${bumps}</span>
    `);
  }

  function update(dt) {
    const cDt = Math.min(dt, 0.032);
    clock += cDt;

    if (!won) {
      let fx = 0, fy = 0;
      for (const b of buoys) {
        const dx = b.x - boat.x;
        const dy = b.y - boat.y;
        const dSq = dx * dx + dy * dy + 1100;
        const d = Math.sqrt(dSq);
        if (d < 195) {
          // Same pole PUSHES (-1), Opposite pole PULLS (+1)
          const attract = b.mode !== boat.pol ? 1 : -1;
          const mag = (180000 / dSq) * attract;
          fx += (dx / d) * mag;
          fy += (dy / d) * mag;
        }
      }

      boat.vx = (boat.vx + fx * cDt) * 0.94;
      boat.vy = (boat.vy + fy * cDt) * 0.94;
      const spd = Math.hypot(boat.vx, boat.vy);
      if (spd > 150) { boat.vx = (boat.vx / spd) * 150; boat.vy = (boat.vy / spd) * 150; }
      boat.x += boat.vx * cDt;
      boat.y += boat.vy * cDt;

      if (spd > 8) {
        const targetAng = Math.atan2(boat.vy, boat.vx);
        const diff = Math.atan2(Math.sin(targetAng - boat.ang), Math.cos(targetAng - boat.ang));
        boat.ang += diff * Math.min(1, cDt * 6);
        if (Math.random() < 0.25) ripples.push({ x: boat.x, y: boat.y, r: 8, life: 0.7 });
      }

      // Arena water bounds
      if (boat.x < 22) { boat.x = 22; boat.vx = Math.abs(boat.vx) * 0.6; }
      if (boat.x > W - 22) { boat.x = W - 22; boat.vx = -Math.abs(boat.vx) * 0.6; }
      if (boat.y < 22) { boat.y = 22; boat.vy = Math.abs(boat.vy) * 0.6; }
      if (boat.y > H - 22) { boat.y = H - 22; boat.vy = -Math.abs(boat.vy) * 0.6; }

      // Rock collisions
      for (const r of cfg.rocks) {
        const dx = boat.x - r.x, dy = boat.y - r.y;
        const dist = Math.hypot(dx, dy) || 0.1;
        if (dist < r.r + 16) {
          const nx = dx / dist, ny = dy / dist;
          boat.x = r.x + nx * (r.r + 18);
          boat.y = r.y + ny * (r.r + 18);
          boat.vx = nx * 65;
          boat.vy = ny * 65;
          bumps += 1;
          playMagnetHazard();
        }
      }

      // Port arrival!
      if (!sandbox && Math.hypot(boat.x - cfg.port.x, boat.y - cfg.port.y) < cfg.port.r + 8) {
        won = true;
        playWin();
        const stars = bumps === 0 ? 3 : bumps <= 2 ? 2 : 1;
        api.onWin({ stars, score: Math.max(450, 1200 - bumps * 120 + levelIdx * 35), title: "Safely Docked!" });
      }
    }

    ripples.forEach((rp) => { rp.r += cDt * 24; rp.life -= cDt * 1.1; });
    ripples = ripples.filter((rp) => rp.life > 0);
    if (performance.now() - lastHud > 100) { lastHud = performance.now(); updateBanner(); }
  }

  function render() {
    // Sparkling ocean water gradient
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#0284C7");
    bg.addColorStop(1, "#0369A1");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Gentle wave lines
    ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
    ctx.lineWidth = 2;
    for (let y = 26; y < H; y += 38) {
      ctx.beginPath();
      for (let x = 0; x <= W; x += 18) {
        const wy = y + Math.sin(x * 0.05 + clock * 2.2 + y) * 3.5;
        if (x === 0) ctx.moveTo(x, wy);
        else ctx.lineTo(x, wy);
      }
      ctx.stroke();
    }

    // Ripples
    for (const rp of ripples) {
      ctx.strokeStyle = `rgba(224, 242, 254, ${rp.life * 0.55})`;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2); ctx.stroke();
    }

    // Harbor Port Dock
    ctx.fillStyle = "rgba(16, 185, 129, 0.25)";
    ctx.strokeStyle = "#4ADE80";
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(cfg.port.x, cfg.port.y, cfg.port.r + Math.sin(clock * 4) * 2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#92400E";
    ctx.fillRect(cfg.port.x - 22, cfg.port.y - 36, 44, 12);
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "800 9.5px Inter, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("PORT", cfg.port.x, cfg.port.y + 4);

    // Magnetic force tethers between buoys and boat
    for (const b of buoys) {
      const dist = Math.hypot(b.x - boat.x, b.y - boat.y);
      if (dist < 195) {
        const attract = b.mode !== boat.pol;
        ctx.strokeStyle = attract ? "rgba(74, 222, 128, 0.58)" : "rgba(253, 224, 71, 0.58)";
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 5]);
        ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(boat.x, boat.y); ctx.stroke();
        ctx.setLineDash([]);
      }
    }

    // Sea Rocks
    for (const r of cfg.rocks) {
      ctx.fillStyle = "#475569";
      ctx.strokeStyle = "#CBD5E1";
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#64748B";
      ctx.beginPath(); ctx.arc(r.x - 5, r.y - 5, r.r * 0.45, 0, Math.PI * 2); ctx.fill();
    }

    // Draggable N/S Buoy Magnets
    for (const b of buoys) {
      ctx.fillStyle = b.mode === "N" ? "#EF4444" : "#1D4ED8";
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(b.x, b.y, 19, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#FFFFFF";
      ctx.font = "800 13px Inter, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(b.mode, b.x, b.y + 4.5);
    }

    // Wooden Magnetic Ferry Boat
    ctx.save();
    ctx.translate(boat.x, boat.y);
    ctx.rotate(boat.ang);
    ctx.fillStyle = "#B45309";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(20, 0);
    ctx.quadraticCurveTo(10, -13, -16, -11);
    ctx.lineTo(-16, 11);
    ctx.quadraticCurveTo(10, 13, 20, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Bow Magnet Badge
    ctx.fillStyle = boat.pol === "N" ? "#EF4444" : "#2563EB";
    ctx.beginPath(); ctx.arc(2, 0, 8.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "800 9.5px Inter, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(boat.pol, 2, 3.5);
    ctx.restore();

    // Hint bar
    ctx.fillStyle = "rgba(15, 23, 42, 0.72)";
    ctx.beginPath(); ctx.roundRect(24, 14, W - 48, 24, 12); ctx.fill();
    ctx.fillStyle = "#E2E8F0";
    ctx.font = "700 10px Inter, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Drag N/S buoys to steer the boat • Green = Pull, Yellow = Push", W / 2, 30);
  }

  return {
    logicalWidth: W,
    logicalHeight: H,
    totalLevels: LEVELS.length,
    loadLevel,
    getHint: () => "Drag the red (N) and blue (S) buoy magnets around the water! Opposite poles PULL the ferry; same poles PUSH it away from rocks into PORT.",
    update,
    render,
    onPointerDown(x, y) {
      if (won) return;
      for (const b of buoys) {
        if (Math.hypot(x - b.x, y - b.y) <= 28) {
          dragBuoy = b;
          return;
        }
      }
    },
    onPointerMove(x, y) {
      if (!dragBuoy || won) return;
      dragBuoy.x = Math.max(24, Math.min(W - 24, x));
      dragBuoy.y = Math.max(24, Math.min(H - 24, y));
    },
    onPointerUp() { dragBuoy = null; },
    destroy() {},
  };
}
