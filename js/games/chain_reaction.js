/* Chain Reaction Box — Rube Goldberg ramp, spring & domino sandbox-puzzle */
import { playClick, playDominoClick, playFail, playSpringBoing, playSwitchWin } from "../audio.js";

const W = 360;
const H = 460;
const FLOOR_Y = 390;

export const CHAIN_LEVELS = [
  {
    name: "Ramp to Dominoes",
    ball: { x: 46, y: 80, r: 12 },
    fixedRamps: [{ x1: 20, y1: 112, x2: 122, y2: 162 }],
    pieces: [
      { id: "p1", type: "ramp", x: 165, y: 270, w: 96, angle: 0.25 },
      { id: "p2", type: "spring", x: 265, y: 315, w: 50, angle: 0 },
    ],
    dominoes: [215, 240, 265, 290],
    goal: { x: 318, y: FLOOR_Y - 14 },
  },
  {
    name: "Spring Leap",
    ball: { x: 46, y: 82, r: 12 },
    fixedRamps: [{ x1: 20, y1: 116, x2: 108, y2: 168 }],
    pieces: [
      { id: "p1", type: "spring", x: 135, y: 325, w: 54, angle: 0 },
      { id: "p2", type: "ramp", x: 205, y: 245, w: 96, angle: 0.22 },
      { id: "p3", type: "ramp", x: 105, y: 255, w: 80, angle: 0.28 },
    ],
    dominoes: [228, 252, 276, 300],
    goal: { x: 326, y: FLOOR_Y - 14 },
  },
  {
    name: "Zig-Zag Relay",
    ball: { x: 310, y: 78, r: 12 },
    fixedRamps: [{ x1: 336, y1: 110, x2: 246, y2: 158 }],
    pieces: [
      { id: "p1", type: "ramp", x: 175, y: 215, w: 98, angle: -0.26 },
      { id: "p2", type: "ramp", x: 125, y: 315, w: 96, angle: 0.28 },
      { id: "p3", type: "spring", x: 235, y: 345, w: 50, angle: 0 },
    ],
    dominoes: [218, 242, 266, 290],
    goal: { x: 318, y: FLOOR_Y - 14 },
  },
  {
    name: "Grand Chain",
    ball: { x: 46, y: 74, r: 12 },
    fixedRamps: [{ x1: 20, y1: 108, x2: 108, y2: 155 }],
    pieces: [
      { id: "p1", type: "spring", x: 112, y: 295, w: 52, angle: 0 },
      { id: "p2", type: "ramp", x: 185, y: 195, w: 96, angle: 0.24 },
      { id: "p3", type: "ramp", x: 130, y: 345, w: 92, angle: 0.2 },
    ],
    dominoes: [200, 224, 248, 272, 296],
    goal: { x: 322, y: FLOOR_Y - 14 },
  },
];

// Expand to 15 progressive Rube Goldberg chain puzzles
const _CH_NAMES = [
  "Domino Drop", "Spring Relay", "Twin Hop", "Slope Bounce", "Clockwork Run",
  "Triple Spring", "Switch Rush", "Zig-Zag Pro", "Cascade Box", "Kinetic Loop", "Master Chain"
];
for (let i = 0; i < 11; i++) {
  const fromRight = i % 2 === 1;
  const domCount = 4 + Math.min(4, Math.floor(i / 3));
  const dominoes = [];
  for (let d = 0; d < domCount; d++) dominoes.push(190 + d * 22);
  CHAIN_LEVELS.push({
    name: _CH_NAMES[i],
    ball: { x: fromRight ? 310 : 46, y: 74 + (i % 3) * 8, r: 12 },
    fixedRamps: [fromRight ? { x1: 336, y1: 110, x2: 244, y2: 158 } : { x1: 20, y1: 110, x2: 112, y2: 158 }],
    pieces: [
      { id: `cp1_${i}`, type: "ramp", x: 175, y: 230, w: 96, angle: fromRight ? -0.24 : 0.24 },
      { id: `cp2_${i}`, type: "spring", x: fromRight ? 235 : 120, y: 325, w: 52, angle: 0 },
      ...(i >= 2 ? [{ id: `cp3_${i}`, type: "ramp", x: fromRight ? 120 : 145, y: 345, w: 92, angle: 0.22 }] : []),
    ],
    dominoes,
    goal: { x: Math.min(332, dominoes[dominoes.length - 1] + 28), y: FLOOR_Y - 14 },
  });
}

function rampEndpoints(p) {
  const hw = p.w / 2;
  return {
    x1: p.x - Math.cos(p.angle) * hw,
    y1: p.y - Math.sin(p.angle) * hw,
    x2: p.x + Math.cos(p.angle) * hw,
    y2: p.y + Math.sin(p.angle) * hw,
  };
}

function closestOnSeg(px, py, x1, y1, x2, y2) {
  const vx = x2 - x1;
  const vy = y2 - y1;
  const lenSq = vx * vx + vy * vy || 1;
  const t = Math.max(0, Math.min(1, ((px - x1) * vx + (py - y1) * vy) / lenSq));
  return { x: x1 + vx * t, y: y1 + vy * t, t };
}

export function createChainReactionGame(ctx, api) {
  let levelIdx = 0;
  let level = null;
  let pieces = [];
  let dominoes = [];
  let ball = null;
  let selectedId = null;
  let dragOffset = { x: 0, y: 0 };
  let dragging = false;
  let running = false;
  let switchPressed = false;
  let won = false;
  let runs = 0;

  function resetSimulation() {
    running = false;
    switchPressed = false;
    ball = { x: level.ball.x, y: level.ball.y, r: level.ball.r, vx: 0, vy: 0 };
    dominoes = level.dominoes.map((x, idx) => ({
      x,
      y: FLOOR_Y,
      angle: 0,
      falling: false,
      fallen: false,
      clicked: false,
      idx,
    }));
  }

  function loadLevel(idx) {
    levelIdx = Math.max(0, Math.min(CHAIN_LEVELS.length - 1, idx));
    level = CHAIN_LEVELS[levelIdx];
    pieces = level.pieces.map((p) => ({ ...p, bounceFlash: 0 }));
    selectedId = pieces[0]?.id || null;
    runs = 0;
    won = false;
    resetSimulation();
    updateUI();
  }

  function updateUI() {
    api.setBanner(`<span><strong>${level.name}</strong></span><span>${running ? "Running..." : "Drag pieces & press Start"}</span>`);
    api.setControls(`
      <button class="ctrl-btn" data-act="rot-l" ${running ? "disabled" : ""}>⟲ Tilt</button>
      <button class="ctrl-btn" data-act="rot-r" ${running ? "disabled" : ""}>Tilt ⟳</button>
      <button class="ctrl-btn ${running ? "danger" : "success"}" data-act="start">${running ? "STOP" : "▶ START"}</button>
    `, onControl);
  }

  function onControl(act) {
    if (act === "start") {
      if (running) resetSimulation();
      else {
        resetSimulation();
        running = true;
        runs += 1;
        playClick();
      }
      updateUI();
      return;
    }
    const sel = pieces.find((p) => p.id === selectedId);
    if (!sel || sel.type !== "ramp") return;
    if (act === "rot-l") sel.angle = Math.max(-0.7, sel.angle - 0.14);
    else if (act === "rot-r") sel.angle = Math.min(0.7, sel.angle + 0.14);
    playClick();
  }

  function onPointerDown(px, py) {
    if (running || won) return;
    for (let i = pieces.length - 1; i >= 0; i--) {
      const p = pieces[i];
      if (Math.hypot(px - p.x, py - p.y) <= (p.type === "ramp" ? p.w * 0.52 : 30)) {
        selectedId = p.id;
        dragging = true;
        dragOffset = { x: px - p.x, y: py - p.y };
        playClick();
        return;
      }
    }
  }

  function onPointerMove(px, py) {
    if (!dragging || running) return;
    const sel = pieces.find((p) => p.id === selectedId);
    if (!sel) return;
    sel.x = Math.max(36, Math.min(W - 36, px - dragOffset.x));
    sel.y = Math.max(120, Math.min(FLOOR_Y - 12, py - dragOffset.y));
  }

  function onPointerUp() {
    dragging = false;
  }

  function collideBallWithSegment(x1, y1, x2, y2, restitution = 0.55) {
    const c = closestOnSeg(ball.x, ball.y, x1, y1, x2, y2);
    const dx = ball.x - c.x;
    const dy = ball.y - c.y;
    const dist = Math.hypot(dx, dy);
    if (dist < ball.r + 4 && dist > 0.001) {
      const nx = dx / dist;
      const ny = dy / dist;
      ball.x = c.x + nx * (ball.r + 4);
      ball.y = c.y + ny * (ball.r + 4);
      const vn = ball.vx * nx + ball.vy * ny;
      if (vn < 0) {
        ball.vx -= (1 + restitution) * vn * nx;
        ball.vy -= (1 + restitution) * vn * ny;
        // Subtle rolling push along ramp
        ball.vx *= 0.992;
      }
      return true;
    }
    return false;
  }

  function update(dt) {
    const cDt = Math.min(dt, 0.03);
    pieces.forEach((p) => (p.bounceFlash = Math.max(0, p.bounceFlash - cDt * 3)));

    if (!running || won) return;

    const sub = 4;
    const sdt = cDt / sub;
    for (let s = 0; s < sub; s++) {
      ball.vy += 420 * sdt;
      ball.x += ball.vx * sdt;
      ball.y += ball.vy * sdt;

      // Side walls
      if (ball.x < ball.r + 4) { ball.x = ball.r + 4; ball.vx = Math.abs(ball.vx) * 0.7; }
      if (ball.x > W - ball.r - 4) { ball.x = W - ball.r - 4; ball.vx = -Math.abs(ball.vx) * 0.7; }

      // Floor
      if (ball.y > FLOOR_Y - ball.r) {
        ball.y = FLOOR_Y - ball.r;
        ball.vy = -Math.abs(ball.vy) * 0.35;
        ball.vx *= 0.995;
      }

      // Fixed ramps
      for (const r of level.fixedRamps) {
        collideBallWithSegment(r.x1, r.y1, r.x2, r.y2, 0.25);
      }

      // Movable pieces
      for (const p of pieces) {
        if (p.type === "ramp") {
          const e = rampEndpoints(p);
          collideBallWithSegment(e.x1, e.y1, e.x2, e.y2, 0.35);
        } else if (p.type === "spring") {
          if (Math.abs(ball.x - p.x) < p.w * 0.52 && Math.abs(ball.y + ball.r - p.y) < 13 && ball.vy >= 0) {
            ball.y = p.y - ball.r - 10;
            ball.vy = -295;
            ball.vx += (ball.vx >= 0 ? 1 : -1) * 55;
            p.bounceFlash = 1;
            playSpringBoing();
          }
        }
      }
    }

    // Domino chain reaction physics
    for (let i = 0; i < dominoes.length; i++) {
      const d = dominoes[i];
      if (!d.falling && Math.abs(ball.x - d.x) < 18 && ball.y + ball.r > FLOOR_Y - 46) {
        d.falling = true;
        if (!d.clicked) { d.clicked = true; playDominoClick(i); }
      }
      if (d.falling && !d.fallen) {
        d.angle += cDt * 4.4;
        if (d.angle >= 0.6 && i + 1 < dominoes.length && !dominoes[i + 1].falling) {
          dominoes[i + 1].falling = true;
          dominoes[i + 1].clicked = true;
          playDominoClick(i + 1);
        }
        if (d.angle >= 1.25) {
          d.angle = 1.25;
          d.fallen = true;
        }
      }
    }

    // Trigger goal switch from last domino OR direct ball contact
    const lastD = dominoes[dominoes.length - 1];
    const ballAtGoal = Math.hypot(ball.x - level.goal.x, ball.y - level.goal.y) < 28;
    if (!switchPressed && ((lastD && lastD.angle > 0.7) || ballAtGoal)) {
      switchPressed = true;
      won = true;
      running = false;
      playSwitchWin();
      const stars = runs <= 1 ? 3 : runs <= 3 ? 2 : 1;
      const score = 700 + Math.max(0, 4 - runs) * 180;
      api.onWin({ stars, score, title: "Chain Reaction Complete!" });
      updateUI();
      return;
    }

    // Fail-safe reset if ball completely stalls before reaching dominoes
    if (running && Math.abs(ball.vx) < 4 && Math.abs(ball.vy) < 4 && ball.y > FLOOR_Y - ball.r - 3 && !dominoes.some((d) => d.falling)) {
      playFail();
      api.onLose({ message: "Ball stopped early! Adjust ramp angle or add a spring boost." });
      resetSimulation();
      updateUI();
    }
  }

  function render() {
    ctx.fillStyle = "#FFFBEB";
    ctx.fillRect(0, 0, W, H);

    // Subtle grid
    ctx.strokeStyle = "rgba(217, 119, 6, 0.1)";
    ctx.lineWidth = 1;
    for (let x = 36; x < W; x += 36) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = 36; y < H; y += 36) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

    // Floor platform
    ctx.fillStyle = "#78350F";
    ctx.fillRect(0, FLOOR_Y, W, H - FLOOR_Y);
    ctx.fillStyle = "#D97706";
    ctx.fillRect(0, FLOOR_Y, W, 6);

    // Fixed starter ramps
    for (const r of level.fixedRamps) {
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 8;
      ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(r.x1, r.y1); ctx.lineTo(r.x2, r.y2); ctx.stroke();
    }

    // Player movable pieces
    for (const p of pieces) {
      const sel = p.id === selectedId && !running;
      if (p.type === "ramp") {
        const e = rampEndpoints(p);
        ctx.strokeStyle = sel ? "#1976D2" : "#B45309";
        ctx.lineWidth = sel ? 10 : 8;
        ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(e.x1, e.y1); ctx.lineTo(e.x2, e.y2); ctx.stroke();
      } else if (p.type === "spring") {
        ctx.save();
        ctx.translate(p.x, p.y);
        const h = p.bounceFlash > 0 ? 18 : 10;
        ctx.strokeStyle = sel ? "#1976D2" : "#10B981";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-18, h);
        ctx.lineTo(-10, -h * 0.4);
        ctx.lineTo(0, h);
        ctx.lineTo(10, -h * 0.4);
        ctx.lineTo(18, h);
        ctx.stroke();
        ctx.fillStyle = sel ? "#1976D2" : "#059669";
        ctx.beginPath(); ctx.roundRect(-p.w / 2, -h * 0.5 - 5, p.w, 8, 4); ctx.fill();
        ctx.restore();
      }
    }

    // Dominoes
    for (const d of dominoes) {
      ctx.save();
      ctx.translate(d.x, d.y);
      ctx.rotate(d.angle);
      ctx.fillStyle = d.falling ? "#F97316" : "#F59E0B";
      ctx.strokeStyle = "#92400E";
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.roundRect(-4.5, -42, 9, 42, 2); ctx.fill(); ctx.stroke();
      ctx.restore();
    }

    // Goal Switch
    ctx.fillStyle = switchPressed ? "#10B981" : "#1E293B";
    ctx.beginPath(); ctx.roundRect(level.goal.x - 16, FLOOR_Y - 18, 32, 18, 4); ctx.fill();
    ctx.fillStyle = switchPressed ? "#4ADE80" : "#EF4444";
    ctx.beginPath(); ctx.arc(level.goal.x, FLOOR_Y - (switchPressed ? 16 : 24), 7, 0, Math.PI * 2); ctx.fill();

    // Rolling ball
    const bg = ctx.createRadialGradient(ball.x - 4, ball.y - 4, 2, ball.x, ball.y, ball.r);
    bg.addColorStop(0, "#93C5FD");
    bg.addColorStop(0.5, "#1976D2");
    bg.addColorStop(1, "#0F2342");
    ctx.fillStyle = bg;
    ctx.beginPath(); ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2); ctx.fill();
  }

  return {
    logicalWidth: W,
    logicalHeight: H,
    totalLevels: CHAIN_LEVELS.length,
    loadLevel,
    getHint: () => "Drag ramps and spring pads into place, use Tilt buttons to angle ramps, then press START to topple the dominoes into the switch.",
    update,
    render,
    onPointerDown,
    onPointerMove,
    onPointerUp,
  };
}
