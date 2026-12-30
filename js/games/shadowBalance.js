/* Shadow & Light Balance — Adjust torch distance & angle to cast Moon, Bird & Tree shadows that balance the seesaw! */
import { playOpticsRotate, playSwitchClick, playWin } from "../audio.js";

const W = 360;
const H = 460;
const PIVOT_X = W / 2;
const PIVOT_Y = 332;
const BEAM_HALF = 128;

const SHAPES = {
  moon: { name: "Moon", baseWeight: 18, color: "#FDE047" },
  bird: { name: "Bird", baseWeight: 26, color: "#38BDF8" },
  tree: { name: "Tree", baseWeight: 38, color: "#4ADE80" },
};

const LEVELS = Array.from({ length: 20 }, (_, i) => {
  const shapeList = ["moon", "bird", "tree"];
  const shapeKey = shapeList[i % 3];
  const rightWeight = 28 + ((i * 7) % 34) + Math.floor(i / 4) * 5;
  const tol = Math.max(4, 9 - Math.floor(i / 5));
  return {
    name: [
      "First Shadow", "Moon Beam", "Bird Glide", "Tall Tree", "Torch Shift",
      "Twin Glow", "Sunset Scale", "Light Angle", "Crescent Tip", "Forest Shadow",
      "Wing Balance", "Warm Beam", "Fine Focus", "Shadow Drift", "Sky Seesaw",
      "Night Owl", "Golden Hour", "Deep Shade", "Steady Light", "Optics Master",
    ][i],
    shapeKey,
    rightWeight,
    tolerance: tol,
    wallY: 224,
    startTorchY: 70 + (i % 3) * 18,
    startObjY: 162,
  };
});

export function createShadowBalanceGame(ctx, api) {
  let levelIdx = 0;
  let sandbox = false;
  let cfg = LEVELS[0];
  let torch = { x: 112, y: 78 };
  let obj = { x: 120, y: 160, shape: "moon" };
  let beamAngle = 0.25;
  let beamVel = 0;
  let dragging = null; // "torch" | "obj" | null
  let holdT = 0;
  let won = false;
  let clock = 0;
  let lastHud = 0;

  function loadLevel(idx, isSandbox = false) {
    sandbox = isSandbox;
    levelIdx = Math.max(0, Math.min(LEVELS.length - 1, idx));
    cfg = LEVELS[levelIdx];
    torch = { x: 205, y: cfg.startTorchY };
    obj = { x: 215, y: Math.min(240, cfg.startObjY + 38), shape: cfg.shapeKey };
    beamAngle = 0.22;
    beamVel = 0;
    dragging = null;
    holdT = 0;
    won = false;
    renderControls();
    updateBanner();
  }

  function calcShadow() {
    // Ray from torch through silhouette object onto the seesaw plane (y = PIVOT_Y - 12)
    const targetY = PIVOT_Y - 12;
    const dyObj = Math.max(24, obj.y - torch.y);
    const dyWall = Math.max(60, targetY - torch.y);
    const scale = Math.max(0.45, Math.min(2.6, dyWall / dyObj));
    const projX = torch.x + ((obj.x - torch.x) * dyWall) / dyObj;
    const clampedX = Math.max(PIVOT_X - BEAM_HALF + 16, Math.min(PIVOT_X + BEAM_HALF - 16, projX));
    const onLeft = clampedX < PIVOT_X - 8;
    const base = SHAPES[obj.shape].baseWeight;
    const weight = Math.round(base * scale * 0.72);
    const distFactor = Math.abs(PIVOT_X - clampedX) / BEAM_HALF;
    const torque = onLeft ? weight * Math.max(0.25, distFactor) : -weight * Math.max(0.25, distFactor);
    return { projX: clampedX, scale, weight, torque, onLeft };
  }

  function renderControls() {
    api.setControls(`
      ${Object.entries(SHAPES).map(([k, v]) => `
        <button class="ctrl-btn ${obj.shape === k ? "active" : ""}" data-shape="${k}">${v.name}</button>
      `).join("")}
      <button class="ctrl-btn primary" data-act="reset">RESET</button>
    `, (act) => {
      if (act === "reset") loadLevel(levelIdx, sandbox);
    });
    const wrap = document.getElementById("gameControls");
    wrap?.querySelectorAll("button[data-shape]").forEach((btn) => {
      btn.addEventListener("click", () => {
        obj.shape = btn.dataset.shape;
        playSwitchClick();
        renderControls();
        updateBanner();
      });
    });
  }

  function updateBanner() {
    const sh = calcShadow();
    const diff = Math.abs(sh.weight - cfg.rightWeight);
    const balanced = sh.onLeft && diff <= cfg.tolerance;
    api.setBanner(`
      <span><strong>${cfg.name}</strong> • Shadow: ${sh.weight}g / Target: ${cfg.rightWeight}g</span>
      <span>${balanced ? `Hold: ${Math.max(0, 1.5 - holdT).toFixed(1)}s` : "Move torch & shape!"}</span>
    `);
  }

  function drawShape(shape, x, y, size, fill, stroke = null) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = fill;
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; }
    ctx.beginPath();
    if (shape === "moon") {
      ctx.arc(0, 0, size, 0.4, Math.PI * 2 - 0.4);
      ctx.arc(size * 0.45, -size * 0.12, size * 0.72, Math.PI * 2 - 0.6, 0.6, true);
      ctx.closePath();
    } else if (shape === "bird") {
      ctx.moveTo(-size * 1.15, -size * 0.25);
      ctx.quadraticCurveTo(-size * 0.4, -size * 0.9, 0, -size * 0.15);
      ctx.quadraticCurveTo(size * 0.4, -size * 0.9, size * 1.15, -size * 0.25);
      ctx.quadraticCurveTo(size * 0.45, size * 0.25, 0, size * 0.35);
      ctx.quadraticCurveTo(-size * 0.45, size * 0.25, -size * 1.15, -size * 0.25);
      ctx.closePath();
    } else {
      // Tree silhouette
      ctx.moveTo(0, -size * 1.1);
      ctx.lineTo(size * 0.9, size * 0.4);
      ctx.lineTo(size * 0.25, size * 0.4);
      ctx.lineTo(size * 0.25, size * 0.95);
      ctx.lineTo(-size * 0.25, size * 0.95);
      ctx.lineTo(-size * 0.25, size * 0.4);
      ctx.lineTo(-size * 0.9, size * 0.4);
      ctx.closePath();
    }
    ctx.fill();
    if (stroke) ctx.stroke();
    ctx.restore();
  }

  function update(dt) {
    const cDt = Math.min(dt, 0.032);
    clock += cDt;
    const sh = calcShadow();

    // Right side torque from brass weight (positioned at 72% beam distance)
    const rightTorque = cfg.rightWeight * 0.72;
    const netTorque = rightTorque - sh.torque;
    const targetAngle = Math.max(-0.34, Math.min(0.34, netTorque * 0.011));
    beamVel += (targetAngle - beamAngle) * 18 * cDt;
    beamVel *= 0.86;
    beamAngle += beamVel * cDt;

    const balanced = sh.onLeft && Math.abs(sh.weight - cfg.rightWeight) <= cfg.tolerance;
    if (!sandbox && !won && balanced) {
      holdT += cDt;
      if (holdT >= 1.5) {
        won = true;
        playWin();
        const diff = Math.abs(sh.weight - cfg.rightWeight);
        const stars = diff <= 1 ? 3 : diff <= Math.floor(cfg.tolerance * 0.6) ? 2 : 1;
        api.onWin({ stars, score: 650 + stars * 200 + levelIdx * 35, title: "Perfect Balance!" });
      }
    } else {
      holdT = Math.max(0, holdT - cDt * 1.5);
    }

    if (performance.now() - lastHud > 90) { lastHud = performance.now(); updateBanner(); }
  }

  function render() {
    // Cozy warm evening wall gradient
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#1E293B");
    bg.addColorStop(0.55, "#334155");
    bg.addColorStop(1, "#0F172A");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    const sh = calcShadow();
    const beamYAtShadow = PIVOT_Y + Math.sin(beamAngle) * (sh.projX - PIVOT_X) - 10;

    // Warm torchlight cone
    const coneGrad = ctx.createRadialGradient(torch.x, torch.y, 10, sh.projX, beamYAtShadow, 260);
    coneGrad.addColorStop(0, "rgba(254, 240, 138, 0.58)");
    coneGrad.addColorStop(0.5, "rgba(253, 224, 71, 0.2)");
    coneGrad.addColorStop(1, "rgba(253, 224, 71, 0.0)");
    ctx.fillStyle = coneGrad;
    ctx.beginPath();
    ctx.moveTo(torch.x, torch.y);
    ctx.lineTo(Math.max(0, sh.projX - 68 * sh.scale * 0.7), PIVOT_Y + 20);
    ctx.lineTo(Math.min(W, sh.projX + 68 * sh.scale * 0.7), PIVOT_Y + 20);
    ctx.closePath();
    ctx.fill();

    // Projected shadow silhouette on the wall right above the seesaw
    const shadowSize = Math.min(48, 16 * sh.scale);
    drawShape(obj.shape, sh.projX, beamYAtShadow - shadowSize * 0.9, shadowSize, "rgba(15, 23, 42, 0.72)", "#FDE047");

    // Draggable cutout silhouette object
    drawShape(obj.shape, obj.x, obj.y, 18, SHAPES[obj.shape].color, "#0F172A");
    ctx.fillStyle = "#E2E8F0";
    ctx.font = "700 9.5px Inter, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Drag Shape", obj.x, obj.y + 30);

    // Torchlight body
    ctx.save();
    ctx.translate(torch.x, torch.y);
    ctx.fillStyle = "#F59E0B";
    ctx.strokeStyle = "#FFFFFF";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(-16, -14, 32, 24, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#FEF08A";
    ctx.beginPath(); ctx.arc(0, 12, 10, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.fillStyle = "#FEF08A";
    ctx.font = "700 9.5px Inter, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Drag Torch", torch.x, torch.y - 21);

    // Seesaw floor & triangle fulcrum
    ctx.fillStyle = "#1E293B";
    ctx.fillRect(0, 398, W, 62);
    ctx.fillStyle = "#64748B";
    ctx.beginPath();
    ctx.moveTo(PIVOT_X, PIVOT_Y + 2);
    ctx.lineTo(PIVOT_X - 28, 398);
    ctx.lineTo(PIVOT_X + 28, 398);
    ctx.closePath();
    ctx.fill();

    // Seesaw beam
    ctx.save();
    ctx.translate(PIVOT_X, PIVOT_Y);
    ctx.rotate(beamAngle);
    const balanced = sh.onLeft && Math.abs(sh.weight - cfg.rightWeight) <= cfg.tolerance;
    ctx.fillStyle = balanced ? "#10B981" : "#E2E8F0";
    ctx.strokeStyle = "#0F172A";
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.roundRect(-BEAM_HALF, -8, BEAM_HALF * 2, 16, 6); ctx.fill(); ctx.stroke();

    // Left shadow weight badge
    ctx.fillStyle = "#0F172A";
    ctx.font = "800 11px Inter, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(`${sh.weight}g`, -BEAM_HALF * 0.65, 4);

    // Right brass target weight block
    ctx.fillStyle = "#D97706";
    ctx.strokeStyle = "#FEF3C7";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(BEAM_HALF * 0.72 - 24, -36, 48, 28, 5); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "800 11px Inter, sans-serif";
    ctx.fillText(`${cfg.rightWeight}g`, BEAM_HALF * 0.72, -18);
    ctx.restore();

    // Progress ring when balanced
    if (balanced && holdT > 0) {
      ctx.strokeStyle = "#4ADE80";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(PIVOT_X, 428, 16, -Math.PI / 2, -Math.PI / 2 + (holdT / 1.5) * Math.PI * 2);
      ctx.stroke();
    }

    // Subtle tip pill
    ctx.fillStyle = "rgba(15, 23, 42, 0.76)";
    ctx.beginPath(); ctx.roundRect(38, 14, W - 76, 26, 13); ctx.fill();
    ctx.fillStyle = "#E2E8F0";
    ctx.font = "700 10.5px Inter, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Closer to torch = BIGGER, heavier shadow!", W / 2, 31);
  }

  return {
    logicalWidth: W,
    logicalHeight: H,
    totalLevels: LEVELS.length,
    loadLevel,
    getHint: () => "Move the yellow Torch and the Moon/Bird/Tree cutout! Moving the shape closer to the torch casts a BIGGER shadow weight to balance the seesaw.",
    update,
    render,
    onPointerDown(x, y) {
      if (won) return;
      if (Math.hypot(x - torch.x, y - torch.y) < 30) dragging = "torch";
      else if (Math.hypot(x - obj.x, y - obj.y) < 30) dragging = "obj";
    },
    onPointerMove(x, y) {
      if (!dragging || won) return;
      if (dragging === "torch") {
        torch.x = Math.max(40, Math.min(W - 40, x));
        torch.y = Math.max(54, Math.min(130, y));
        playOpticsRotate();
      } else {
        obj.x = Math.max(44, Math.min(W - 44, x));
        obj.y = Math.max(torch.y + 42, Math.min(258, y));
      }
    },
    onPointerUp() { dragging = null; },
    destroy() {},
  };
}
