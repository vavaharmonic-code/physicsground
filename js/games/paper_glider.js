/* Paper Glider & Fan — Aerodynamics (gravity, lift, drag) + rotatable/speed-adjustable fans */
import { playFail, playFanAdjust, playGliderLaunch, playWin, playWindWhoosh } from "../audio.js";

const W = 360;
const H = 460;

export const GLIDER_LEVELS = [
  {
    name: "Updraft Entry",
    launch: { x: 40, y: 265, vx: 138, vy: -22 },
    window: { x: 332, y: 120, h: 92 },
    obstacles: [{ x: 165, y: 310, w: 30, h: 150 }],
    fans: [
      { id: "f1", x: 125, y: 365, angle: -Math.PI / 2, speed: 0.7 },
      { id: "f2", x: 245, y: 265, angle: -Math.PI * 0.6, speed: 0.65 },
    ],
  },
  {
    name: "High Window",
    launch: { x: 38, y: 315, vx: 132, vy: -18 },
    window: { x: 332, y: 72, h: 86 },
    obstacles: [
      { x: 155, y: 0, w: 28, h: 125 },
      { x: 215, y: 255, w: 30, h: 205 },
    ],
    fans: [
      { id: "f1", x: 112, y: 400, angle: -Math.PI / 2.2, speed: 0.85 },
      { id: "f2", x: 195, y: 215, angle: -Math.PI / 2, speed: 0.6 },
    ],
  },
  {
    name: "Crosswind Gap",
    launch: { x: 38, y: 135, vx: 135, vy: 10 },
    window: { x: 332, y: 300, h: 90 },
    obstacles: [
      { x: 165, y: 0, w: 30, h: 215 },
      { x: 165, y: 350, w: 30, h: 110 },
    ],
    fans: [
      { id: "f1", x: 100, y: 265, angle: -Math.PI * 0.4, speed: 0.55 },
      { id: "f2", x: 240, y: 405, angle: -Math.PI / 2, speed: 0.7 },
      { id: "f3", x: 265, y: 155, angle: Math.PI * 0.45, speed: 0.55 },
    ],
  },
  {
    name: "Wind Tunnel",
    launch: { x: 38, y: 235, vx: 140, vy: -10 },
    window: { x: 332, y: 185, h: 78 },
    obstacles: [
      { x: 120, y: 0, w: 26, h: 150 },
      { x: 205, y: 295, w: 26, h: 165 },
      { x: 255, y: 0, w: 26, h: 120 },
    ],
    fans: [
      { id: "f1", x: 95, y: 375, angle: -Math.PI / 2, speed: 0.75 },
      { id: "f2", x: 175, y: 175, angle: 0.2, speed: 0.5 },
      { id: "f3", x: 255, y: 365, angle: -Math.PI / 2.2, speed: 0.85 },
    ],
  },
];

// Expand to 15 aerodynamic wind-tunnel levels
const _GLIDER_NAMES = [
  "Thermal Lift", "Breeze Alley", "High Draft", "Gust Gate", "Ridge Glide",
  "Jetstream", "Sky Slot", "Crosswind Pro", "Cloud Climb", "Turbulence", "Aero Master"
];
for (let i = 0; i < 11; i++) {
  const high = i % 2 === 0;
  GLIDER_LEVELS.push({
    name: _GLIDER_NAMES[i],
    launch: { x: 38, y: high ? 290 : 145, vx: 136 + (i % 3) * 4, vy: high ? -18 : 8 },
    window: { x: 332, y: high ? 88 + (i % 3) * 20 : 275 - (i % 3) * 20, h: Math.max(66, 86 - Math.floor(i / 2) * 3) },
    obstacles: [
      { x: 145 + (i % 2) * 18, y: high ? 285 : 0, w: 26, h: high ? 175 : 175 },
      { x: 235 - (i % 2) * 14, y: high ? 0 : 295, w: 26, h: high ? 140 : 165 },
    ],
    fans: [
      { id: `gf1_${i}`, x: 105, y: high ? 390 : 265, angle: -Math.PI / 2.1, speed: 0.75 },
      { id: `gf2_${i}`, x: 205, y: high ? 225 : 375, angle: high ? -Math.PI * 0.55 : -Math.PI * 0.45, speed: 0.65 },
      ...(i >= 3 ? [{ id: `gf3_${i}`, x: 275, y: high ? 345 : 155, angle: high ? -Math.PI / 2 : Math.PI * 0.45, speed: 0.6 }] : []),
    ],
  });
}

export function createPaperGliderGame(ctx, api) {
  let levelIdx = 0;
  let level = null;
  let fans = [];
  let selectedId = null;
  let glider = null;
  let trail = [];
  let launches = 0;
  let won = false;
  let time = 0;

  function resetGlider() {
    glider = {
      x: level.launch.x,
      y: level.launch.y,
      vx: level.launch.vx,
      vy: level.launch.vy,
      angle: Math.atan2(level.launch.vy, level.launch.vx),
      active: false,
    };
    trail = [];
  }

  function loadLevel(idx) {
    levelIdx = Math.max(0, Math.min(GLIDER_LEVELS.length - 1, idx));
    level = GLIDER_LEVELS[levelIdx];
    fans = level.fans.map((f) => ({ ...f }));
    selectedId = fans[0]?.id || null;
    launches = 0;
    won = false;
    resetGlider();
    updateUI();
  }

  function updateUI() {
    const sel = fans.find((f) => f.id === selectedId);
    const spdPct = sel ? Math.round(sel.speed * 100) : 0;
    api.setBanner(`<span><strong>${level.name}</strong></span><span>Fan Speed: ${spdPct}%</span>`);
    api.setControls(`
      <button class="ctrl-btn" data-act="rot-l">-15°</button>
      <button class="ctrl-btn" data-act="spd-dn">Speed -</button>
      <button class="ctrl-btn primary" data-act="launch">${glider.active ? "RESET" : "LAUNCH"}</button>
      <button class="ctrl-btn" data-act="spd-up">Speed +</button>
      <button class="ctrl-btn" data-act="rot-r">+15°</button>
    `, onControl);
  }

  function onControl(act) {
    const sel = fans.find((f) => f.id === selectedId);
    if (act === "launch") {
      if (glider.active) resetGlider();
      else {
        glider.active = true;
        launches += 1;
        trail = [{ x: glider.x, y: glider.y }];
        playGliderLaunch();
      }
      updateUI();
      return;
    }
    if (!sel) return;
    if (act === "rot-l") sel.angle -= (15 * Math.PI) / 180;
    else if (act === "rot-r") sel.angle += (15 * Math.PI) / 180;
    else if (act === "spd-dn") sel.speed = Math.max(0.2, +(sel.speed - 0.15).toFixed(2));
    else if (act === "spd-up") sel.speed = Math.min(1.2, +(sel.speed + 0.15).toFixed(2));
    playFanAdjust();
    updateUI();
  }

  function onPointerDown(px, py) {
    for (const f of fans) {
      if (Math.hypot(px - f.x, py - f.y) <= 28) {
        selectedId = f.id;
        playWindWhoosh();
        updateUI();
        return;
      }
    }
  }

  function onPointerMove() {}
  function onPointerUp() {}

  function update(dt) {
    time += dt;
    if (!glider.active || won) return;
    const cDt = Math.min(dt, 0.03);

    // Aerodynamics: gravity + gentle wing lift + drag
    let ax = -glider.vx * 0.12;
    let ay = 105 - Math.abs(glider.vx) * 0.24 - glider.vy * 0.25;

    // Wind zone forces from each fan
    for (const f of fans) {
      const fx = Math.cos(f.angle);
      const fy = Math.sin(f.angle);
      const rx = glider.x - f.x;
      const ry = glider.y - f.y;
      const along = rx * fx + ry * fy;
      const perp = Math.abs(-rx * fy + ry * fx);
      if (along > -10 && along < 210 && perp < 44 + along * 0.18) {
        const falloff = 1 - along / 225;
        const push = 390 * f.speed * Math.max(0.15, falloff);
        ax += fx * push;
        ay += fy * push;
      }
    }

    glider.vx += ax * cDt;
    glider.vy += ay * cDt;
    glider.x += glider.vx * cDt;
    glider.y += glider.vy * cDt;
    glider.angle = Math.atan2(glider.vy, glider.vx);

    trail.push({ x: glider.x, y: glider.y });
    if (trail.length > 90) trail.shift();

    // Check exit window win
    const win = level.window;
    if (glider.x >= win.x && glider.y >= win.y && glider.y <= win.y + win.h) {
      won = true;
      glider.active = false;
      playWin();
      const stars = launches <= 1 ? 3 : launches <= 3 ? 2 : 1;
      const score = 600 + Math.max(0, 4 - launches) * 200;
      api.onWin({ stars, score, title: "Smooth Flight!" });
      return;
    }

    // Check obstacle or boundary collision
    const hitObs = level.obstacles.some(
      (o) => glider.x + 8 >= o.x && glider.x - 8 <= o.x + o.w && glider.y + 5 >= o.y && glider.y - 5 <= o.y + o.h
    );
    if (hitObs || glider.y < -15 || glider.y > H + 15 || glider.x > W + 20 || glider.x < -20) {
      playFail();
      resetGlider();
      updateUI();
    }
  }

  function render() {
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#BAE6FD");
    bg.addColorStop(1, "#F0F9FF");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Wind ribbons from fans
    for (const f of fans) {
      const sel = f.id === selectedId;
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.rotate(f.angle);
      const len = 185 * (0.65 + f.speed * 0.45);
      const grad = ctx.createLinearGradient(0, 0, len, 0);
      grad.addColorStop(0, sel ? "rgba(25,118,210,0.3)" : "rgba(14,165,233,0.18)");
      grad.addColorStop(1, "rgba(14,165,233,0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(0, -18);
      ctx.lineTo(len, -48);
      ctx.lineTo(len, 48);
      ctx.lineTo(0, 18);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = sel ? "rgba(25,118,210,0.65)" : "rgba(14,165,233,0.45)";
      ctx.lineWidth = 1.6;
      ctx.setLineDash([8, 10]);
      ctx.lineDashOffset = -time * (75 + f.speed * 95);
      for (const oy of [-12, 0, 12]) {
        ctx.beginPath(); ctx.moveTo(14, oy); ctx.lineTo(len * 0.9, oy * 1.9); ctx.stroke();
      }
      ctx.setLineDash([]);
      ctx.restore();
    }

    // Obstacles
    for (const o of level.obstacles) {
      ctx.fillStyle = "#334155";
      ctx.beginPath(); ctx.roundRect(o.x, o.y, o.w, o.h, 5); ctx.fill();
      ctx.strokeStyle = "#64748B";
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Exit window
    const win = level.window;
    ctx.fillStyle = "rgba(16, 185, 129, 0.25)";
    ctx.strokeStyle = "#10B981";
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.roundRect(win.x, win.y, 24, win.h, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#047857";
    ctx.font = "800 9px Inter, sans-serif";
    ctx.save();
    ctx.translate(win.x + 12, win.y + win.h / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.textAlign = "center";
    ctx.fillText("EXIT", 0, 3);
    ctx.restore();

    // Fans
    for (const f of fans) {
      const sel = f.id === selectedId;
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.fillStyle = sel ? "#1976D2" : "#1E293B";
      ctx.strokeStyle = sel ? "#93C5FD" : "#CBD5E1";
      ctx.lineWidth = sel ? 3 : 2;
      ctx.beginPath(); ctx.arc(0, 0, 19, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.rotate(time * (4 + f.speed * 10));
      ctx.fillStyle = "#7DD3FC";
      for (let i = 0; i < 3; i++) {
        ctx.rotate((Math.PI * 2) / 3);
        ctx.beginPath(); ctx.ellipse(7, 0, 7, 3, 0, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath(); ctx.arc(0, 0, 3.5, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // Flight trail
    if (trail.length > 1) {
      ctx.strokeStyle = "rgba(2, 132, 199, 0.55)";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      trail.forEach((pt, i) => (i === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
      ctx.stroke();
    }

    // Paper Glider
    ctx.save();
    ctx.translate(glider.x, glider.y);
    ctx.rotate(glider.angle);
    ctx.fillStyle = "#FFFFFF";
    ctx.strokeStyle = "#0284C7";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(18, 0);
    ctx.lineTo(-14, -9);
    ctx.lineTo(-7, 0);
    ctx.lineTo(-14, 9);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#CBD5E1";
    ctx.beginPath();
    ctx.moveTo(18, 0);
    ctx.lineTo(-7, 0);
    ctx.lineTo(-14, 9);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  return {
    logicalWidth: W,
    logicalHeight: H,
    totalLevels: GLIDER_LEVELS.length,
    loadLevel,
    getHint: () => "Tap any fan to select it, adjust its angle and speed, then press LAUNCH to guide the glider out the green EXIT window.",
    update,
    render,
    onPointerDown,
    onPointerMove,
    onPointerUp,
  };
}
