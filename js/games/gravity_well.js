/* Gravity Well — Orbital slingshot puzzle game with live trajectory preview */
import { playOrbitCheckpoint, playOrbitWin, playProbeCrash, playProbeLaunch, playSlingshotWhoosh } from "../audio.js";

const W = 360;
const H = 460;
const G = 1200;

export const GRAVITY_LEVELS = [
  {
    name: "Slingshot Basics",
    hint: "Pull back from the probe and aim slightly right of the planet to curve around it.",
    launch: { x: 64, y: 382 },
    goal: { x: 288, y: 84, r: 22 },
    checkpoints: [{ x: 205, y: 215 }],
    planets: [{ x: 145, y: 235, r: 30, mass: 120, color: "#D97706", ring: false }],
  },
  {
    name: "Twin Worlds",
    hint: "Launch gently upward through the middle gravity corridor to thread both checkpoints.",
    launch: { x: 52, y: 392 },
    goal: { x: 304, y: 78, r: 22 },
    checkpoints: [
      { x: 150, y: 255 },
      { x: 225, y: 150 },
    ],
    planets: [
      { x: 112, y: 192, r: 24, mass: 95, color: "#38BDF8", ring: false },
      { x: 255, y: 268, r: 28, mass: 110, color: "#F97316", ring: true },
    ],
  },
  {
    name: "Ringed Giant",
    hint: "Use the ringed giant's gravity like a slingshot to whip into the portal.",
    launch: { x: 58, y: 235 },
    goal: { x: 298, y: 235, r: 22 },
    checkpoints: [
      { x: 180, y: 105 },
      { x: 250, y: 145 },
    ],
    planets: [{ x: 180, y: 235, r: 34, mass: 155, color: "#E5C07B", ring: true }],
  },
  {
    name: "Binary Gate",
    hint: "Balance between the two planets — aim slightly left first to collect the top checkpoint.",
    launch: { x: 180, y: 405 },
    goal: { x: 180, y: 66, r: 22 },
    checkpoints: [
      { x: 132, y: 215 },
      { x: 220, y: 145 },
    ],
    planets: [
      { x: 85, y: 245, r: 26, mass: 115, color: "#A78BFA", ring: false },
      { x: 275, y: 215, r: 26, mass: 115, color: "#F472B6", ring: false },
    ],
  },
  {
    name: "Grand Tour",
    hint: "Sweep past the lower world first, then curve tightly around the upper giants.",
    launch: { x: 52, y: 392 },
    goal: { x: 306, y: 92, r: 22 },
    checkpoints: [
      { x: 175, y: 335 },
      { x: 255, y: 225 },
      { x: 195, y: 120 },
    ],
    planets: [
      { x: 145, y: 260, r: 24, mass: 95, color: "#FB923C", ring: false },
      { x: 275, y: 315, r: 22, mass: 85, color: "#60A5FA", ring: false },
      { x: 215, y: 170, r: 26, mass: 115, color: "#EAB308", ring: true },
    ],
  },
];

// Expand to 15 progressive playable orbital slingshot systems
const _GRAV_NAMES = [
  "Lunar Arc", "Outer Drift", "Nebula Gate", "Triple Orbit", "Saturn Whip",
  "Comet Curve", "Deep Binary", "Pulsar Pass", "Horizon Loop", "Galactic Crown"
];
const _GRAV_COLORS = ["#38BDF8", "#F97316", "#A78BFA", "#EAB308", "#34D399", "#F472B6"];
for (let i = 0; i < 10; i++) {
  const flip = i % 2 === 0;
  const planets = [
    { x: flip ? 132 : 228, y: 255 - (i % 3) * 18, r: 24 + (i % 3) * 3, mass: 100 + (i % 4) * 14, color: _GRAV_COLORS[i % 6], ring: i % 2 === 0 },
    { x: flip ? 245 : 115, y: 165 + (i % 2) * 35, r: 22 + ((i + 1) % 3) * 3, mass: 92 + (i % 3) * 15, color: _GRAV_COLORS[(i + 2) % 6], ring: i % 3 === 0 },
  ];
  if (i >= 3) {
    planets.push({ x: 180 + (flip ? 55 : -55), y: 325 - (i % 2) * 20, r: 20, mass: 82 + (i % 3) * 10, color: _GRAV_COLORS[(i + 4) % 6], ring: false });
  }
  if (i >= 7) {
    planets.push({ x: 180, y: 112, r: 18, mass: 78, color: _GRAV_COLORS[(i + 5) % 6], ring: true });
  }
  GRAVITY_LEVELS.push({
    name: _GRAV_NAMES[i],
    hint: "Watch the dashed trajectory preview and use the planets' gravity wells to thread every checkpoint into the portal.",
    launch: { x: flip ? 52 : 308, y: 396 },
    goal: { x: flip ? 304 : 56, y: 74, r: 21 },
    checkpoints: [
      { x: 180, y: 300 },
      { x: flip ? 215 : 145, y: 190 },
      ...(i >= 4 ? [{ x: flip ? 120 : 240, y: 125 }] : []),
    ],
    planets,
  });
}

function makeStars() {
  const arr = [];
  for (let i = 0; i < 42; i++) {
    arr.push({
      x: (i * 89) % W,
      y: (i * 137) % H,
      r: (i % 3) * 0.6 + 0.8,
      p: i * 0.9,
    });
  }
  return arr;
}

export function createGravityWellGame(ctx, api) {
  const bgStars = makeStars();
  let levelIdx = 0;
  let sandbox = false;
  let level = null;
  let planets = [];
  let probe = null;
  let trail = [];
  let dragging = false;
  let dragVec = { x: 0, y: 0 };
  let shots = 0;
  let checkpointsHit = new Set();
  let won = false;
  let time = 0;
  let sandboxTool = "launch"; // "launch" | "planet"

  function resetProbe() {
    probe = {
      x: level.launch.x,
      y: level.launch.y,
      vx: 0,
      vy: 0,
      active: false,
    };
    trail = [];
    checkpointsHit = new Set();
    dragging = false;
  }

  function loadLevel(idx, isSandbox = false) {
    sandbox = isSandbox;
    levelIdx = Math.max(0, Math.min(GRAVITY_LEVELS.length - 1, idx));
    if (sandbox) {
      level = {
        name: "Gravity Sandbox",
        hint: "Switch between Launch Probe and Place Planet to craft custom orbits!",
        launch: { x: 64, y: 375 },
        goal: { x: 292, y: 92, r: 22 },
        checkpoints: [],
        planets: [
          { x: 185, y: 230, r: 30, mass: 130, color: "#E5C07B", ring: true },
        ],
      };
    } else {
      level = GRAVITY_LEVELS[levelIdx];
    }
    planets = level.planets.map((p) => ({ ...p }));
    shots = 0;
    won = false;
    resetProbe();
    updateUI();
  }

  function updateUI() {
    api.setBanner(
      sandbox
        ? `<span><strong>Gravity Sandbox</strong></span><span>${planets.length} planets</span>`
        : `<span><strong>${level.name}</strong></span><span>Checks: ${checkpointsHit.size}/${level.checkpoints.length} • Shots: ${shots}</span>`
    );

    if (sandbox) {
      api.setControls(`
        <button class="ctrl-btn ${sandboxTool === "launch" ? "active" : ""}" data-act="tool-launch">Launch Probe</button>
        <button class="ctrl-btn ${sandboxTool === "planet" ? "active" : ""}" data-act="tool-planet">+ Planet</button>
        <button class="ctrl-btn" data-act="clear-planets">Clear Planets</button>
        <button class="ctrl-btn" data-act="reset-probe">Reset Probe</button>
      `, onControlClick);
    } else {
      api.setControls(`
        <span class="ctrl-stat">Drag anywhere to slingshot probe</span>
        <button class="ctrl-btn" data-act="reset-probe">Re-aim</button>
      `, onControlClick);
    }
  }

  function onControlClick(act) {
    playSlingshotWhoosh();
    if (act === "tool-launch") sandboxTool = "launch";
    else if (act === "tool-planet") sandboxTool = "planet";
    else if (act === "clear-planets") planets = [];
    else if (act === "reset-probe") resetProbe();
    updateUI();
  }

  function accelAt(x, y) {
    let ax = 0;
    let ay = 0;
    for (const p of planets) {
      const dx = p.x - x;
      const dy = p.y - y;
      const distSq = dx * dx + dy * dy + 220; // softening avoids extreme spikes
      const dist = Math.sqrt(distSq);
      const a = (G * p.mass) / distSq;
      ax += (dx / dist) * a;
      ay += (dy / dist) * a;
    }
    return { ax, ay };
  }

  function computeTrajectory(vx, vy) {
    const pts = [];
    let x = level.launch.x;
    let y = level.launch.y;
    const dt = 0.016;
    for (let i = 0; i < 160; i++) {
      const { ax, ay } = accelAt(x, y);
      vx += ax * dt;
      vy += ay * dt;
      x += vx * dt;
      y += vy * dt;
      pts.push({ x, y });
      if (x < -20 || x > W + 20 || y < -20 || y > H + 20) break;
      let hit = false;
      for (const p of planets) {
        if (Math.hypot(x - p.x, y - p.y) < p.r + 5) {
          hit = true;
          break;
        }
      }
      if (hit) break;
    }
    return pts;
  }

  let dragStart = null;

  function onPointerDown(px, py) {
    if (won) return;
    if (sandbox && sandboxTool === "planet") {
      // Remove existing planet if tapped directly, otherwise spawn one
      const existing = planets.findIndex((p) => Math.hypot(px - p.x, py - p.y) < p.r + 8);
      if (existing >= 0) {
        planets.splice(existing, 1);
      } else {
        const colors = ["#38BDF8", "#F97316", "#A78BFA", "#EAB308", "#34D399"];
        planets.push({
          x: px,
          y: py,
          r: 22 + (planets.length % 3) * 5,
          mass: 95 + (planets.length % 3) * 25,
          color: colors[planets.length % colors.length],
          ring: planets.length % 2 === 1,
        });
      }
      playSlingshotWhoosh();
      updateUI();
      return;
    }
    if (probe.active) resetProbe();
    dragging = true;
    dragStart = { x: px, y: py };
    dragVec = { x: 0, y: 0 };
  }

  function onPointerMove(px, py) {
    if (!dragging || !dragStart) return;
    const dx = dragStart.x - px;
    const dy = dragStart.y - py;
    const len = Math.hypot(dx, dy);
    const maxLen = 125;
    const scale = len > maxLen ? maxLen / len : 1;
    dragVec = { x: dx * scale, y: dy * scale };
  }

  function onPointerUp() {
    if (!dragging) return;
    dragging = false;
    const power = Math.hypot(dragVec.x, dragVec.y);
    if (power < 12) return;
    probe.x = level.launch.x;
    probe.y = level.launch.y;
    probe.vx = dragVec.x * 2.85;
    probe.vy = dragVec.y * 2.85;
    probe.active = true;
    trail = [{ x: probe.x, y: probe.y }];
    shots += 1;
    playProbeLaunch();
    updateUI();
  }

  function update(dt) {
    time += dt;
    if (!probe.active || won) return;

    const substeps = 8;
    const subDt = Math.min(dt, 0.033) / substeps;
    for (let s = 0; s < substeps; s++) {
      const { ax, ay } = accelAt(probe.x, probe.y);
      probe.vx += ax * subDt;
      probe.vy += ay * subDt;
      probe.x += probe.vx * subDt;
      probe.y += probe.vy * subDt;

      // Planet collision
      for (const p of planets) {
        if (Math.hypot(probe.x - p.x, probe.y - p.y) <= p.r + 6) {
          playProbeCrash();
          resetProbe();
          return;
        }
      }

      // Checkpoints
      level.checkpoints.forEach((cp, idx) => {
        if (!checkpointsHit.has(idx) && Math.hypot(probe.x - cp.x, probe.y - cp.y) <= 22) {
          checkpointsHit.add(idx);
          playOrbitCheckpoint(idx);
          updateUI();
        }
      });

      // Goal portal
      if (!sandbox && Math.hypot(probe.x - level.goal.x, probe.y - level.goal.y) <= level.goal.r + 6) {
        won = true;
        probe.active = false;
        playOrbitWin();
        const allCp = level.checkpoints.length === 0 || checkpointsHit.size === level.checkpoints.length;
        const stars = allCp && shots <= 3 ? 3 : allCp || checkpointsHit.size > 0 ? 2 : 1;
        const score = 600 + checkpointsHit.size * 250 + Math.max(0, 4 - shots) * 150;
        api.onWin({ stars, score, title: allCp ? "Perfect Gravity Assist!" : "Orbit Complete!" });
        return;
      }

      // Out of bounds
      if (probe.x < -50 || probe.x > W + 50 || probe.y < -50 || probe.y > H + 50) {
        playProbeCrash();
        resetProbe();
        return;
      }
    }

    trail.push({ x: probe.x, y: probe.y });
    if (trail.length > 140) trail.shift();
  }

  function render() {
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#1E1042");
    bg.addColorStop(0.55, "#311663");
    bg.addColorStop(1, "#180C36");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Stars
    for (const s of bgStars) {
      const alpha = 0.45 + 0.45 * Math.sin(time * 2 + s.p);
      ctx.fillStyle = `rgba(255,255,255,${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Gravity wells (subtle dashed pull rings)
    for (const p of planets) {
      ctx.strokeStyle = "rgba(196, 181, 253, 0.16)";
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 6]);
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r + 34, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r + 68, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Trajectory prediction while aiming
    if (dragging && Math.hypot(dragVec.x, dragVec.y) >= 12) {
      const pts = computeTrajectory(dragVec.x * 2.85, dragVec.y * 2.85);
      ctx.strokeStyle = "rgba(253, 224, 71, 0.72)";
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 6]);
      ctx.beginPath();
      ctx.moveTo(level.launch.x, level.launch.y);
      pts.forEach((pt, idx) => {
        if (idx % 2 === 0) ctx.lineTo(pt.x, pt.y);
      });
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Checkpoints
    level.checkpoints.forEach((cp, idx) => {
      const hit = checkpointsHit.has(idx);
      ctx.save();
      ctx.strokeStyle = hit ? "#34D399" : "#FDE047";
      ctx.fillStyle = hit ? "rgba(52, 211, 153, 0.28)" : "rgba(253, 224, 71, 0.14)";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(cp.x, cp.y, 15 + Math.sin(time * 4 + idx) * 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = hit ? "#ECFDF5" : "#FEF9C3";
      ctx.beginPath();
      ctx.arc(cp.x, cp.y, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // Goal Portal
    if (!sandbox) {
      ctx.save();
      ctx.translate(level.goal.x, level.goal.y);
      ctx.rotate(time * 1.4);
      ctx.fillStyle = "rgba(34, 197, 94, 0.22)";
      ctx.strokeStyle = "#4ADE80";
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.arc(0, 0, level.goal.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = "#DCFCE7";
      ctx.beginPath();
      ctx.arc(0, 0, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Planets
    for (const p of planets) {
      ctx.save();
      if (p.ring) {
        ctx.strokeStyle = "rgba(233, 213, 255, 0.72)";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, p.r * 1.65, p.r * 0.42, -0.28, 0, Math.PI * 2);
        ctx.stroke();
      }
      const grad = ctx.createRadialGradient(p.x - p.r * 0.3, p.y - p.r * 0.3, 3, p.x, p.y, p.r);
      grad.addColorStop(0, "#FFFFFF");
      grad.addColorStop(0.28, p.color);
      grad.addColorStop(1, "#0F172A");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Active trail
    if (trail.length > 1) {
      ctx.strokeStyle = "rgba(125, 211, 252, 0.85)";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      trail.forEach((pt, idx) => {
        if (idx === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      });
      ctx.stroke();
    }

    // Launch pad
    ctx.strokeStyle = "rgba(196, 181, 253, 0.5)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(level.launch.x, level.launch.y, 14, 0, Math.PI * 2);
    ctx.stroke();

    // Probe
    ctx.save();
    ctx.translate(probe.x, probe.y);
    const rot = probe.active
      ? Math.atan2(probe.vy, probe.vx)
      : dragging && Math.hypot(dragVec.x, dragVec.y) > 8
      ? Math.atan2(dragVec.y, dragVec.x)
      : -Math.PI / 4;
    ctx.rotate(rot);
    // Solar wings
    ctx.fillStyle = "#60A5FA";
    ctx.fillRect(-4, -13, 8, 26);
    // Body
    ctx.fillStyle = "#F8FAFC";
    ctx.beginPath();
    ctx.moveTo(11, 0);
    ctx.lineTo(-7, -6);
    ctx.lineTo(-7, 6);
    ctx.closePath();
    ctx.fill();
    if (probe.active) {
      ctx.fillStyle = "#FBBF24";
      ctx.beginPath();
      ctx.moveTo(-7, -3.5);
      ctx.lineTo(-17 - Math.random() * 5, 0);
      ctx.lineTo(-7, 3.5);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  return {
    logicalWidth: W,
    logicalHeight: H,
    totalLevels: GRAVITY_LEVELS.length,
    loadLevel,
    getHint: () => level.hint,
    update,
    render,
    onPointerDown,
    onPointerMove,
    onPointerUp,
  };
}
