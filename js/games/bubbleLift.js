/* Bubble Buoyancy Lift — Attach soap bubbles to lift a heavy stone past spikes to the Star Cloud! */
import { playCoinPickup, playPopDetach, playWin } from "../audio.js";

const W = 360;
const H = 460;
const FLOOR_Y = 418;

const LEVELS = Array.from({ length: 20 }, (_, i) => {
  const spikes = [];
  const count = 1 + Math.min(4, Math.floor(i / 3));
  for (let s = 0; s < count; s++) {
    spikes.push({
      x: 110 + (s % 2) * 140,
      y: 280 - s * 56,
      dir: s % 2 === 0 ? 1 : -1,
      spd: 55 + i * 5 + s * 10,
      amp: 68 + (s % 2) * 18,
    });
  }
  return {
    name: [
      "First Float", "Extra Lift", "Spike Patrol", "Careful Rise", "Cloud Reach",
      "Twin Poppers", "Light Touch", "Sky Stone", "Bubble Count", "Steady Lift",
      "Triple Threat", "Timing Test", "High Cloud", "Pop Dodge", "Heavy Boulder",
      "Float Maze", "Speed Spikes", "Weight Balance", "Cloud Summit", "Buoyancy Pro",
    ][i],
    stoneMass: 3.4 + (i % 5) * 0.65,
    maxBubbles: 8,
    cloudY: 72,
    spikes,
  };
});

export function createBubbleLiftGame(ctx, api) {
  let levelIdx = 0;
  let sandbox = false;
  let cfg = LEVELS[0];
  let stone = { x: W / 2, y: FLOOR_Y - 22, vy: 0, r: 22 };
  let bubbles = [];
  let spikes = [];
  let poppedCount = 0;
  let won = false;
  let clock = 0;
  let pops = [];
  let lastHud = 0;

  function loadLevel(idx, isSandbox = false) {
    sandbox = isSandbox;
    levelIdx = Math.max(0, Math.min(LEVELS.length - 1, idx));
    cfg = LEVELS[levelIdx];
    stone = { x: W / 2, y: FLOOR_Y - 22, vy: 0, r: 22 };
    bubbles = [];
    spikes = cfg.spikes.map((s) => ({ ...s, baseX: s.x, x: s.x }));
    poppedCount = 0;
    pops = [];
    won = false;
    clock = 0;
    renderControls();
    updateBanner();
  }

  function addBubble() {
    if (won || bubbles.length >= cfg.maxBubbles) return;
    const colors = ["#38BDF8", "#F472B6", "#A78BFA", "#34D399", "#FACC15"];
    bubbles.push({
      ox: (Math.random() - 0.5) * 44,
      oy: -38 - (bubbles.length % 3) * 16 - Math.random() * 8,
      r: 13 + (bubbles.length % 2) * 2,
      color: colors[bubbles.length % colors.length],
      phase: Math.random() * 6,
    });
    playCoinPickup();
    updateBanner();
  }

  function popOne(index = -1) {
    if (bubbles.length === 0) return;
    const idx = index >= 0 ? index : bubbles.length - 1;
    const b = bubbles.splice(idx, 1)[0];
    poppedCount += 1;
    playPopDetach();
    const bx = stone.x + b.ox;
    const by = stone.y + b.oy;
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      pops.push({ x: bx, y: by, vx: Math.cos(a) * 80, vy: Math.sin(a) * 80, color: b.color, life: 0.45 });
    }
    updateBanner();
  }

  function renderControls() {
    api.setControls(`
      <button class="ctrl-btn primary" data-act="add">+ BUBBLE</button>
      <button class="ctrl-btn danger" data-act="pop">- POP ONE</button>
      <button class="ctrl-btn" data-act="reset">RETRY</button>
    `, (act) => {
      if (act === "add") addBubble();
      if (act === "pop") popOne();
      if (act === "reset") loadLevel(levelIdx, sandbox);
    });
  }

  function updateBanner() {
    const net = (bubbles.length * 1.15 - cfg.stoneMass).toFixed(1);
    api.setBanner(`
      <span><strong>${cfg.name}</strong> • Bubbles: ${bubbles.length}/${cfg.maxBubbles}</span>
      <span>Lift: ${Number(net) >= 0 ? "+" : ""}${net}</span>
    `);
  }

  function update(dt) {
    const cDt = Math.min(dt, 0.032);
    clock += cDt;

    // Move spike drones
    for (const s of spikes) {
      s.x = W / 2 + Math.sin(clock * (s.spd * 0.025) * s.dir) * s.amp;
      // Check collision with attached bubbles
      for (let i = bubbles.length - 1; i >= 0; i--) {
        const bx = stone.x + bubbles[i].ox;
        const by = stone.y + bubbles[i].oy;
        if (Math.hypot(bx - s.x, by - s.y) < bubbles[i].r + 14) {
          popOne(i);
        }
      }
    }

    if (!won) {
      // Buoyancy force = bubbles lift - stone weight
      const lift = bubbles.length * 52;
      const weight = cfg.stoneMass * 45;
      const accel = weight - lift; // negative = rises up!
      stone.vy = (stone.vy + accel * cDt * 1.3) * 0.96;
      stone.y += stone.vy * cDt;

      if (stone.y > FLOOR_Y - stone.r) {
        stone.y = FLOOR_Y - stone.r;
        stone.vy = 0;
      }
      if (stone.y < 36) {
        stone.y = 36;
        stone.vy = 0;
      }

      if (!sandbox && stone.y <= cfg.cloudY + 18) {
        won = true;
        playWin();
        const stars = poppedCount === 0 ? 3 : poppedCount <= 2 ? 2 : 1;
        api.onWin({ stars, score: Math.max(500, 1200 - poppedCount * 110 + levelIdx * 35), title: "Cloud Reached!" });
      }
    }

    pops.forEach((p) => { p.x += p.vx * cDt; p.y += p.vy * cDt; p.life -= cDt * 2; });
    pops = pops.filter((p) => p.life > 0);
    if (performance.now() - lastHud > 90) { lastHud = performance.now(); updateBanner(); }
  }

  function render() {
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#38BDF8");
    bg.addColorStop(0.65, "#BAE6FD");
    bg.addColorStop(1, "#DCFCE7");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Meadow ground
    ctx.fillStyle = "#16A34A";
    ctx.fillRect(0, FLOOR_Y, W, H - FLOOR_Y);

    // Target Star Cloud
    ctx.fillStyle = "#FFFFFF";
    ctx.strokeStyle = "#FACC15";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(W / 2 - 28, cfg.cloudY, 22, 0, Math.PI * 2);
    ctx.arc(W / 2, cfg.cloudY - 10, 28, 0, Math.PI * 2);
    ctx.arc(W / 2 + 28, cfg.cloudY, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#F59E0B";
    ctx.font = "800 18px Inter, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("★", W / 2, cfg.cloudY + 4);

    // Moving Spike Hazards
    for (const s of spikes) {
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(clock * 2.5 * s.dir);
      ctx.fillStyle = "#EF4444";
      ctx.strokeStyle = "#7F1D1D";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (let k = 0; k < 12; k++) {
        const a = (k / 12) * Math.PI * 2;
        const r = k % 2 === 0 ? 15 : 8;
        if (k === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Strings & Bubbles attached to stone
    for (const b of bubbles) {
      const bx = stone.x + b.ox + Math.sin(clock * 3.5 + b.phase) * 3;
      const by = stone.y + b.oy + Math.cos(clock * 2.8 + b.phase) * 2;
      ctx.strokeStyle = "rgba(15, 23, 42, 0.35)";
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(stone.x, stone.y - 10); ctx.lineTo(bx, by + b.r * 0.7); ctx.stroke();

      ctx.fillStyle = b.color;
      ctx.globalAlpha = 0.72;
      ctx.beginPath(); ctx.arc(bx, by, b.r, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = "rgba(255,255,255,0.7)";
      ctx.beginPath(); ctx.arc(bx - b.r * 0.32, by - b.r * 0.32, 3.2, 0, Math.PI * 2); ctx.fill();
    }

    // Heavy Stone
    ctx.fillStyle = "#475569";
    ctx.strokeStyle = "#0F172A";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(stone.x - 24, stone.y - 18, 48, 38, 12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#F8FAFC";
    ctx.font = "800 10px Inter, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(`${cfg.stoneMass.toFixed(1)}kg`, stone.x, stone.y + 4);

    // Pop particles
    for (const p of pops) {
      ctx.globalAlpha = Math.max(0, p.life * 2);
      ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(p.x, p.y, 3.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;

    ctx.fillStyle = "rgba(15, 23, 42, 0.72)";
    ctx.beginPath(); ctx.roundRect(38, 12, W - 76, 24, 12); ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "700 10px Inter, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Tap sky to add bubbles • Tap a bubble to pop!", W / 2, 28);
  }

  return {
    logicalWidth: W,
    logicalHeight: H,
    totalLevels: LEVELS.length,
    loadLevel,
    getHint: () => "Add bubbles to lift the heavy stone up to the Star Cloud! Pop a bubble anytime to pause or dodge moving spikes.",
    update,
    render,
    onPointerDown(x, y) {
      if (won) return;
      // Tap directly on a bubble to pop it for timing control
      for (let i = bubbles.length - 1; i >= 0; i--) {
        const bx = stone.x + bubbles[i].ox;
        const by = stone.y + bubbles[i].oy;
        if (Math.hypot(x - bx, y - by) < bubbles[i].r + 8) {
          popOne(i);
          return;
        }
      }
      addBubble();
    },
    onPointerMove() {},
    onPointerUp() {},
    destroy() {},
  };
}
