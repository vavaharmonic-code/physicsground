/* Pendulum Swing — Grapple overhead anchors, manage weight & wind, aim with dotted arc! */
import { playRopeLatch, playWindWhoosh, playWin } from "../audio.js";

const W = 360;
const H = 460;

const WEIGHTS = {
  light:  { label: "Light",  mass: 0.72, windMul: 1.45, color: "#38BDF8" },
  normal: { label: "Normal", mass: 1.0,  windMul: 1.0,  color: "#F59E0B" },
  heavy:  { label: "Heavy",  mass: 1.45, windMul: 0.55, color: "#EF4444" },
};

const LEVELS = Array.from({ length: 15 }, (_, i) => {
  const numAnchors = 2 + Math.floor(i / 4);
  const anchors = [];
  for (let a = 0; a < numAnchors; a++) {
    anchors.push({
      x: 195 + a * (185 + (i % 3) * 18),
      y: 112 + (a % 2) * 34 - (i % 3) * 8,
    });
  }
  const endX = anchors[anchors.length - 1].x + 175;
  const winds = [];
  if (i >= 1) {
    winds.push({
      x: 240 + (i % 2) * 70,
      y: 230,
      w: 110,
      h: 150,
      fx: (i % 2 === 0 ? 1 : -1) * (65 + i * 7),
    });
  }
  if (i >= 5) {
    winds.push({
      x: endX - 240,
      y: 190,
      w: 98,
      h: 160,
      fx: (i % 2 === 0 ? -1 : 1) * (75 + i * 5),
    });
  }
  return {
    name: [
      "First Swing", "Breeze Gap", "Twin Hooks", "Tail Wind", "Headwind",
      "Triple Leap", "Storm Crossing", "Heavy Drop", "Sky Hooks", "Gale Vault",
      "Checkpoint Pro", "Crosswind", "Aero Acrobat", "Titan Swing", "Pendulum Legend",
    ][i],
    anchors,
    winds,
    goalX: endX,
    goalY: 320 - (i % 3) * 18,
    checkpointX: numAnchors >= 3 ? anchors[1].x + 80 : null,
  };
});

export function createPendulumSwingGame(ctx, api) {
  let levelIdx = 0;
  let sandbox = false;
  let cfg = LEVELS[0];
  let weightKey = "normal";
  let p = { x: 84, y: 290, vx: 0, vy: 0, r: 12 };
  let activeAnchor = null;
  let ropeLen = 120;
  let camX = 0;
  let spawnPt = { x: 84, y: 290 };
  let cpReached = false;
  let holding = false;
  let won = false;
  let clock = 0;
  let lastHud = 0;

  function bindKeys() {
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
  }
  function unbindKeys() {
    window.removeEventListener("keydown", onKeyDown);
    window.removeEventListener("keyup", onKeyUp);
  }
  function onKeyDown(e) {
    if (e.code === "Space") { e.preventDefault(); if (!holding) grabNearest(); holding = true; }
  }
  function onKeyUp(e) {
    if (e.code === "Space") { holding = false; releaseRope(); }
  }

  function grabNearest() {
    if (won) return;
    let best = null, bestD = 220;
    for (const a of cfg.anchors) {
      const d = Math.hypot(a.x - p.x, a.y - p.y);
      if (d < bestD) { bestD = d; best = a; }
    }
    if (best) {
      activeAnchor = best;
      ropeLen = Math.max(68, Math.min(185, bestD));
      playRopeLatch();
    }
  }

  function releaseRope() {
    if (activeAnchor) {
      activeAnchor = null;
      playWindWhoosh();
    }
  }

  function loadLevel(idx, isSandbox = false) {
    sandbox = isSandbox;
    levelIdx = Math.max(0, Math.min(LEVELS.length - 1, idx));
    cfg = LEVELS[levelIdx];
    spawnPt = { x: 84, y: 290 };
    cpReached = false;
    resetToSpawn();
    bindKeys();
    renderControls();
    updateBanner();
  }

  function resetToSpawn() {
    p = { x: spawnPt.x, y: spawnPt.y, vx: 0, vy: 0, r: 12 };
    activeAnchor = null;
    holding = false;
    won = false;
  }

  function renderControls() {
    api.setControls(`
      ${Object.entries(WEIGHTS).map(([k, v]) => `
        <button class="ctrl-btn ${weightKey === k ? "active" : ""}" data-wt="${k}">${v.label}</button>
      `).join("")}
      <button class="ctrl-btn primary" data-act="grab">${activeAnchor ? "RELEASE" : "GRAB / SPACE"}</button>
      <button class="ctrl-btn" data-act="reset">RESET</button>
    `, (act) => {
      if (act === "grab") { if (activeAnchor) releaseRope(); else grabNearest(); renderControls(); }
      if (act === "reset") loadLevel(levelIdx, sandbox);
    });
    const wrap = document.getElementById("gameControls");
    wrap?.querySelectorAll("button[data-wt]").forEach((b) => {
      b.addEventListener("click", () => { weightKey = b.dataset.wt; renderControls(); });
    });
  }

  function updateBanner() {
    const pct = Math.max(0, Math.min(100, Math.round((p.x / cfg.goalX) * 100)));
    api.setBanner(`
      <span><strong>${cfg.name}</strong> • ${pct}%</span>
      <span>Mass: ${WEIGHTS[weightKey].label}</span>
    `);
  }

  function update(dt) {
    const cDt = Math.min(dt, 0.032);
    clock += cDt;
    const wt = WEIGHTS[weightKey];

    if (!won) {
      // Gravity
      p.vy += 520 * cDt;

      // Dynamic wind zones!
      for (const wz of cfg.winds) {
        if (p.x >= wz.x && p.x <= wz.x + wz.w && p.y >= wz.y - wz.h / 2 && p.y <= wz.y + wz.h / 2) {
          p.vx += (wz.fx * wt.windMul) * cDt;
        }
      }

      // Launch assist when on start platform
      const onStartPad = p.x >= 26 && p.x <= 130 && Math.abs(p.y - 318) < 18 && p.vy >= 0;
      const onCpPad = cfg.checkpointX !== null && Math.abs(p.x - cfg.checkpointX) < 46 && Math.abs(p.y - 318) < 18 && p.vy >= 0;
      const onGoalPad = Math.abs(p.x - cfg.goalX) < 52 && Math.abs(p.y - cfg.goalY) < 22 && p.vy >= 0;

      if (onStartPad || onCpPad) {
        p.y = 318;
        p.vy = 0;
        p.vx *= 0.85;
        if (onCpPad && !cpReached) {
          cpReached = true;
          spawnPt = { x: cfg.checkpointX, y: 290 };
          api.toast("Checkpoint saved!");
        }
      }

      if (onGoalPad && !sandbox) {
        won = true;
        p.y = cfg.goalY;
        p.vy = 0;
        p.vx = 0;
        activeAnchor = null;
        playWin();
        api.onWin({ stars: 3, score: 900 + levelIdx * 80, title: "Smooth Landing!" });
      }

      // Integrate motion
      p.x += p.vx * cDt;
      p.y += p.vy * cDt;

      // Pendulum rope constraint + subtle pump boost
      if (activeAnchor) {
        const dx = p.x - activeAnchor.x;
        const dy = p.y - activeAnchor.y;
        const dist = Math.hypot(dx, dy) || 1;
        const nx = dx / dist, ny = dy / dist;
        // Constrain to rope length
        if (dist > ropeLen) {
          p.x = activeAnchor.x + nx * ropeLen;
          p.y = activeAnchor.y + ny * ropeLen;
          const vr = p.vx * nx + p.vy * ny;
          if (vr > 0) {
            p.vx -= vr * nx;
            p.vy -= vr * ny;
          }
        }
        // Subtle tangential momentum boost so players build thrilling arcs!
        const tx = -ny, ty = nx;
        const tangBoost = (p.vx >= -20 ? 115 : -85) / wt.mass;
        p.vx += tx * tangBoost * cDt;
        p.vy += ty * tangBoost * cDt * 0.25;
      }

      // Fall respawn
      if (p.y > H + 60) {
        resetToSpawn();
        api.toast("Missed the pad! Try releasing higher on the upswing.");
      }
    }

    camX += (p.x - 125 - camX) * 0.1;
    if (performance.now() - lastHud > 100) { lastHud = performance.now(); updateBanner(); }
  }

  function render() {
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, "#0F172A");
    sky.addColorStop(1, "#1E3A5F");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.translate(-camX, 0);

    // Wind zones with animated streaks
    for (const wz of cfg.winds) {
      const dir = Math.sign(wz.fx);
      ctx.fillStyle = "rgba(56, 189, 248, 0.1)";
      ctx.fillRect(wz.x, wz.y - wz.h / 2, wz.w, wz.h);
      ctx.strokeStyle = "rgba(125, 211, 252, 0.55)";
      ctx.lineWidth = 2;
      for (let s = 0; s < 5; s++) {
        const sy = wz.y - wz.h / 2 + 18 + s * 28;
        const sx = wz.x + (((clock * 110 * dir + s * 37) % wz.w) + wz.w) % wz.w;
        ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + dir * 24, sy); ctx.stroke();
      }
    }

    // Start, Checkpoint & Goal landing pads
    ctx.fillStyle = "#475569";
    ctx.beginPath(); ctx.roundRect(26, 330, 104, 18, 6); ctx.fill();
    if (cfg.checkpointX !== null) {
      ctx.fillStyle = cpReached ? "#10B981" : "#F59E0B";
      ctx.beginPath(); ctx.roundRect(cfg.checkpointX - 44, 330, 88, 18, 6); ctx.fill();
      ctx.fillStyle = "#FFFFFF"; ctx.font = "800 9px Inter, sans-serif"; ctx.textAlign = "center";
      ctx.fillText("CHECKPOINT", cfg.checkpointX, 342);
    }
    ctx.fillStyle = "#10B981";
    ctx.beginPath(); ctx.roundRect(cfg.goalX - 50, cfg.goalY + 12, 100, 18, 6); ctx.fill();
    ctx.fillStyle = "#ECFDF5"; ctx.font = "800 10px Inter, sans-serif"; ctx.textAlign = "center";
    ctx.fillText("GOAL PAD", cfg.goalX, cfg.goalY + 25);

    // Overhead Anchor hooks
    for (const a of cfg.anchors) {
      ctx.fillStyle = activeAnchor === a ? "#38BDF8" : "#94A3B8";
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(a.x, a.y, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }

    // Active rope + Dotted Release Trajectory Preview Arc!
    if (activeAnchor) {
      ctx.strokeStyle = "#E2E8F0";
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(activeAnchor.x, activeAnchor.y); ctx.lineTo(p.x, p.y); ctx.stroke();

      // Simulate dotted preview arc
      let sx = p.x, sy = p.y, svx = p.vx, svy = p.vy;
      ctx.fillStyle = "rgba(253, 224, 71, 0.72)";
      for (let i = 0; i < 16; i++) {
        svy += 520 * 0.04;
        sx += svx * 0.04;
        sy += svy * 0.04;
        ctx.beginPath(); ctx.arc(sx, sy, 2.8, 0, Math.PI * 2); ctx.fill();
      }
    }

    // Swinger Orb
    ctx.fillStyle = WEIGHTS[weightKey].color;
    ctx.strokeStyle = "#FFFFFF";
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  return {
    logicalWidth: W,
    logicalHeight: H,
    totalLevels: LEVELS.length,
    loadLevel,
    getHint: () => "Hold anywhere (or SPACE) to hook an overhead anchor. Release when the yellow dotted arc hits the Goal Pad!",
    update,
    render,
    onPointerDown() { holding = true; grabNearest(); renderControls(); },
    onPointerMove() {},
    onPointerUp() { holding = false; releaseRope(); renderControls(); },
    destroy: unbindKeys,
  };
}
