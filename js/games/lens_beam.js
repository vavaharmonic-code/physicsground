/* Lens & Beam — Real-time 2D ray-tracing optics puzzle game */
import { playGemPing, playLaserLock, playOpticsPlace, playOpticsRotate, playOpticsWin } from "../audio.js";

const W = 360;
const H = 460;

export const LENS_LEVELS = [
  {
    name: "First Reflection",
    hint: "Drag the mirror into the upper beam and rotate it toward the golden star.",
    emitter: { x: 40, y: 120, angle: 0 },
    target: { x: 265, y: 355, r: 22 },
    gems: [{ x: 265, y: 245 }],
    obstacles: [{ x: 110, y: 205, w: 110, h: 24 }],
    elements: [
      { id: "m1", type: "mirror", x: 180, y: 300, angle: 0.25, len: 68 },
    ],
  },
  {
    name: "Twin Mirrors",
    hint: "Bounce the laser down from the first mirror, then right through the gem to the star.",
    emitter: { x: 38, y: 95, angle: 0 },
    target: { x: 318, y: 345, r: 22 },
    gems: [
      { x: 180, y: 225 },
      { x: 255, y: 345 },
    ],
    obstacles: [
      { x: 40, y: 200, w: 95, h: 24 },
      { x: 230, y: 150, w: 30, h: 125 },
    ],
    elements: [
      { id: "m1", type: "mirror", x: 180, y: 145, angle: 0.4, len: 68 },
      { id: "m2", type: "mirror", x: 135, y: 355, angle: -0.35, len: 68 },
    ],
  },
  {
    name: "Convex Shift",
    hint: "Slide the convex lens vertically so its curved edge bends the beam around the block into the star.",
    emitter: { x: 36, y: 230, angle: 0 },
    target: { x: 312, y: 145, r: 22 },
    gems: [{ x: 248, y: 175 }],
    obstacles: [
      { x: 215, y: 215, w: 42, h: 120 },
    ],
    elements: [
      { id: "l1", type: "lens", x: 155, y: 325, angle: Math.PI / 2, len: 86, f: 110 },
      { id: "m1", type: "mirror", x: 280, y: 355, angle: 0.5, len: 62 },
    ],
  },
  {
    name: "Prism Detour",
    hint: "Pass the beam through the prism to bend it past the barrier, then reflect it into the star.",
    emitter: { x: 36, y: 355, angle: 0 },
    target: { x: 305, y: 95, r: 22 },
    gems: [
      { x: 175, y: 220 },
      { x: 265, y: 165 },
    ],
    obstacles: [
      { x: 195, y: 300, w: 42, h: 120 },
      { x: 60, y: 125, w: 120, h: 24 },
    ],
    elements: [
      { id: "p1", type: "prism", x: 145, y: 270, angle: -0.5, size: 48, bend: -0.78 },
      { id: "m1", type: "mirror", x: 285, y: 255, angle: 0.9, len: 68 },
    ],
  },
  {
    name: "Optics Master",
    hint: "Combine mirror, prism, and lens to guide the laser through the narrow upper corridor!",
    emitter: { x: 36, y: 110, angle: 0 },
    target: { x: 312, y: 375, r: 22 },
    gems: [
      { x: 255, y: 110 },
      { x: 115, y: 255 },
      { x: 215, y: 375 },
    ],
    obstacles: [
      { x: 115, y: 175, w: 130, h: 22 },
      { x: 210, y: 245, w: 110, h: 22 },
    ],
    elements: [
      { id: "m1", type: "mirror", x: 295, y: 115, angle: -0.4, len: 64 },
      { id: "m2", type: "mirror", x: 100, y: 130, angle: 0.6, len: 64 },
      { id: "l1", type: "lens", x: 155, y: 310, angle: Math.PI / 2, len: 76, f: 115 },
    ],
  },
];

// Expand to 15 progressive playable optics puzzles
const _LENS_NAMES = [
  "Crystal Split", "Narrow Corridor", "Prism Arc", "Mirror Vault", "Dual Refraction",
  "Ruby Chamber", "Photon Zig-Zag", "Golden Focus", "Labyrinth Ray", "Grand Optics"
];
for (let i = 0; i < 10; i++) {
  const n = i + 6;
  const flip = i % 2 === 0;
  const ey = flip ? 95 + (i % 3) * 35 : 350 - (i % 3) * 30;
  const ty = flip ? 355 - (i % 3) * 28 : 95 + (i % 3) * 28;
  const els = [
    { id: `m1_${n}`, type: "mirror", x: 165 + (i % 2) * 30, y: flip ? 150 : 300, angle: flip ? 0.38 : -0.38, len: 66 },
    { id: `m2_${n}`, type: "mirror", x: 120 + (i % 3) * 25, y: flip ? 320 : 140, angle: flip ? -0.32 : 0.32, len: 64 },
    { id: `l1_${n}`, type: "lens", x: 215, y: 230, angle: Math.PI / 2, len: 78, f: 108 - (i % 3) * 10 },
  ];
  if (i >= 3) {
    els.push({ id: `p1_${n}`, type: "prism", x: 255, y: flip ? 155 : 295, angle: flip ? -0.45 : 0.45, size: 46, bend: flip ? -0.68 : 0.68 });
  }
  LENS_LEVELS.push({
    name: _LENS_NAMES[i],
    hint: "Use mirrors to redirect around the walls, then fine-tune lens/prism angle to hit the star and bonus gems.",
    emitter: { x: 36, y: ey, angle: 0 },
    target: { x: 312, y: ty, r: 21 },
    gems: [
      { x: 150 + (i % 3) * 32, y: 220 + (flip ? -30 : 30) },
      { x: 252, y: ty },
      ...(i >= 5 ? [{ x: 185, y: flip ? 340 : 115 }] : []),
    ],
    obstacles: [
      { x: 95 + (i % 3) * 18, y: 185, w: 98, h: 20 },
      { x: 205 - (i % 2) * 20, y: 265, w: 92, h: 20 },
    ],
    elements: els,
  });
}

function cloneElements(list) {
  return list.map((el) => ({ ...el }));
}

function segmentIntersect(ax, ay, dx, dy, x1, y1, x2, y2) {
  const sx = x2 - x1;
  const sy = y2 - y1;
  const denom = dx * sy - dy * sx;
  if (Math.abs(denom) < 1e-6) return null;
  const t = ((x1 - ax) * sy - (y1 - ay) * sx) / denom;
  const u = ((x1 - ax) * dy - (y1 - ay) * dx) / denom;
  if (t > 1.5 && u >= 0 && u <= 1) {
    return { t, u, x: ax + dx * t, y: ay + dy * t };
  }
  return null;
}

function rayCircleIntersect(ax, ay, dx, dy, cx, cy, r) {
  const fx = ax - cx;
  const fy = ay - cy;
  const b = 2 * (fx * dx + fy * dy);
  const c = fx * fx + fy * fy - r * r;
  const disc = b * b - 4 * c;
  if (disc < 0) return null;
  const t = (-b - Math.sqrt(disc)) / 2;
  if (t > 1.5) return { t, x: ax + dx * t, y: ay + dy * t };
  return null;
}

function rayRectIntersect(ax, ay, dx, dy, rect) {
  const sides = [
    [rect.x, rect.y, rect.x + rect.w, rect.y],
    [rect.x + rect.w, rect.y, rect.x + rect.w, rect.y + rect.h],
    [rect.x + rect.w, rect.y + rect.h, rect.x, rect.y + rect.h],
    [rect.x, rect.y + rect.h, rect.x, rect.y],
  ];
  let best = null;
  for (const [x1, y1, x2, y2] of sides) {
    const hit = segmentIntersect(ax, ay, dx, dy, x1, y1, x2, y2);
    if (hit && (!best || hit.t < best.t)) best = hit;
  }
  return best;
}

function distToSegment(px, py, x1, y1, x2, y2) {
  const vx = x2 - x1;
  const vy = y2 - y1;
  const wx = px - x1;
  const wy = py - y1;
  const c1 = wx * vx + wy * vy;
  if (c1 <= 0) return Math.hypot(px - x1, py - y1);
  const c2 = vx * vx + vy * vy;
  if (c2 <= c1) return Math.hypot(px - x2, py - y2);
  const b = c1 / c2;
  return Math.hypot(px - (x1 + b * vx), py - (y1 + b * vy));
}

export function createLensBeamGame(ctx, api) {
  let levelIdx = 0;
  let sandbox = false;
  let level = null;
  let elements = [];
  let selectedId = null;
  let dragMode = null; // "move" | "rotate"
  let dragOffset = { x: 0, y: 0 };
  let charge = 0;
  let won = false;
  let time = 0;
  let lastHitGems = 0;
  let prevTargetHit = false;
  let segments = [];
  let hitGemsSet = new Set();
  let nextSandboxId = 10;

  function loadLevel(idx, isSandbox = false) {
    sandbox = isSandbox;
    levelIdx = Math.max(0, Math.min(LENS_LEVELS.length - 1, idx));
    if (sandbox) {
      level = {
        name: "Optics Sandbox",
        hint: "Add mirrors, convex lenses, or prisms and drag/rotate freely to experiment with light!",
        emitter: { x: 38, y: 220, angle: 0 },
        target: { x: 315, y: 220, r: 22 },
        gems: [],
        obstacles: [],
        elements: [
          { id: "m1", type: "mirror", x: 165, y: 120, angle: 0.4, len: 68 },
          { id: "l1", type: "lens", x: 195, y: 220, angle: Math.PI / 2, len: 84, f: 110 },
          { id: "p1", type: "prism", x: 165, y: 340, angle: 0, size: 46, bend: -0.65 },
        ],
      };
    } else {
      level = LENS_LEVELS[levelIdx];
    }
    elements = cloneElements(level.elements);
    selectedId = elements[0]?.id || null;
    charge = 0;
    won = false;
    prevTargetHit = false;
    hitGemsSet = new Set();
    traceRays();
    updateUI();
  }

  function elementEndpoints(el) {
    const half = (el.len || el.size || 60) / 2;
    const c = Math.cos(el.angle);
    const s = Math.sin(el.angle);
    return {
      x1: el.x - c * half,
      y1: el.y - s * half,
      x2: el.x + c * half,
      y2: el.y + s * half,
    };
  }

  function traceRays() {
    segments = [];
    hitGemsSet = new Set();
    let ox = level.emitter.x;
    let oy = level.emitter.y;
    let angle = level.emitter.angle;
    let color = "#EF4444";
    let targetHit = false;

    for (let bounce = 0; bounce < 10; bounce++) {
      const dx = Math.cos(angle);
      const dy = Math.sin(angle);
      let best = { t: 900, type: "wall", x: ox + dx * 900, y: oy + dy * 900 };

      // Canvas bounds
      const bounds = [
        [0, 0, W, 0],
        [W, 0, W, H],
        [W, H, 0, H],
        [0, H, 0, 0],
      ];
      for (const [x1, y1, x2, y2] of bounds) {
        const hit = segmentIntersect(ox, oy, dx, dy, x1, y1, x2, y2);
        if (hit && hit.t < best.t) best = { ...hit, type: "wall" };
      }

      // Obstacles
      for (const obs of level.obstacles) {
        const hit = rayRectIntersect(ox, oy, dx, dy, obs);
        if (hit && hit.t < best.t) best = { ...hit, type: "obstacle" };
      }

      // Target star
      const thit = rayCircleIntersect(ox, oy, dx, dy, level.target.x, level.target.y, level.target.r);
      if (thit && thit.t < best.t) best = { ...thit, type: "target" };

      // Optical elements
      for (const el of elements) {
        if (el.type === "mirror" || el.type === "lens") {
          const { x1, y1, x2, y2 } = elementEndpoints(el);
          const hit = segmentIntersect(ox, oy, dx, dy, x1, y1, x2, y2);
          if (hit && hit.t < best.t) best = { ...hit, type: el.type, el };
        } else if (el.type === "prism") {
          const hit = rayCircleIntersect(ox, oy, dx, dy, el.x, el.y, (el.size || 46) * 0.48);
          if (hit && hit.t < best.t) best = { ...hit, type: "prism", el };
        }
      }

      // Check gem collection along this segment
      level.gems.forEach((gem, idx) => {
        if (distToSegment(gem.x, gem.y, ox, oy, best.x, best.y) <= 18) {
          hitGemsSet.add(idx);
        }
      });

      segments.push({ x1: ox, y1: oy, x2: best.x, y2: best.y, color });

      if (best.type === "target") {
        targetHit = true;
        break;
      }
      if (best.type === "wall" || best.type === "obstacle") break;

      if (best.type === "mirror") {
        const nx = -Math.sin(best.el.angle);
        const ny = Math.cos(best.el.angle);
        const dot = dx * nx + dy * ny;
        const rx = dx - 2 * dot * nx;
        const ry = dy - 2 * dot * ny;
        angle = Math.atan2(ry, rx);
        ox = best.x;
        oy = best.y;
      } else if (best.type === "lens") {
        // Thin-lens style deflection proportional to distance from center
        const half = (best.el.len || 84) / 2;
        const offset = (best.u - 0.5) * 2 * half;
        const focal = best.el.f || 110;
        const nx = -Math.sin(best.el.angle);
        const ny = Math.cos(best.el.angle);
        const dirSign = (dx * nx + dy * ny) >= 0 ? 1 : -1;
        angle = angle - dirSign * Math.atan2(offset, focal);
        ox = best.x + Math.cos(angle) * 2;
        oy = best.y + Math.sin(angle) * 2;
        color = "#F59E0B";
      } else if (best.type === "prism") {
        const bend = best.el.bend || -0.7;
        angle = angle + bend + Math.sin(best.el.angle) * 0.55;
        ox = best.x + Math.cos(angle) * 2;
        oy = best.y + Math.sin(angle) * 2;
        color = "#8B5CF6";
      }
    }

    if (hitGemsSet.size > lastHitGems) {
      playGemPing(hitGemsSet.size - 1);
    }
    lastHitGems = hitGemsSet.size;
    if (targetHit && !prevTargetHit) {
      playLaserLock();
    }
    prevTargetHit = targetHit;
    return targetHit;
  }

  function updateUI() {
    const gemTotal = level.gems.length;
    api.setBanner(
      sandbox
        ? `<span><strong>Optics Sandbox</strong> — Free Play</span><span>${elements.length} pieces</span>`
        : `<span><strong>${level.name}</strong></span><span>Gems: ${hitGemsSet.size}/${gemTotal}</span>`
    );

    if (sandbox) {
      api.setControls(`
        <button class="ctrl-btn" data-act="add-mirror">+ Mirror</button>
        <button class="ctrl-btn" data-act="add-lens">+ Lens</button>
        <button class="ctrl-btn" data-act="add-prism">+ Prism</button>
        <button class="ctrl-btn" data-act="rot-l">⟲ -15°</button>
        <button class="ctrl-btn" data-act="rot-r">+15° ⟳</button>
        <button class="ctrl-btn danger" data-act="remove">Remove</button>
      `, onControlClick);
    } else {
      api.setControls(`
        <button class="ctrl-btn" data-act="rot-l2">⟲ -15°</button>
        <button class="ctrl-btn" data-act="rot-l">-5°</button>
        <span class="ctrl-stat">Rotate</span>
        <button class="ctrl-btn" data-act="rot-r">+5°</button>
        <button class="ctrl-btn" data-act="rot-r2">+15° ⟳</button>
      `, onControlClick);
    }
  }

  function onControlClick(act) {
    const sel = elements.find((e) => e.id === selectedId);
    if (act === "rot-l" && sel) { sel.angle -= (5 * Math.PI) / 180; playOpticsRotate(); }
    else if (act === "rot-r" && sel) { sel.angle += (5 * Math.PI) / 180; playOpticsRotate(); }
    else if (act === "rot-l2" && sel) { sel.angle -= (15 * Math.PI) / 180; playOpticsRotate(); }
    else if (act === "rot-r2" && sel) { sel.angle += (15 * Math.PI) / 180; playOpticsRotate(); }
    else if (act === "add-mirror") {
      const id = `m${nextSandboxId++}`;
      elements.push({ id, type: "mirror", x: 180, y: 200, angle: 0.35, len: 68 });
      selectedId = id;
      playOpticsPlace();
    } else if (act === "add-lens") {
      const id = `l${nextSandboxId++}`;
      elements.push({ id, type: "lens", x: 180, y: 260, angle: Math.PI / 2, len: 84, f: 110 });
      selectedId = id;
      playOpticsPlace();
    } else if (act === "add-prism") {
      const id = `p${nextSandboxId++}`;
      elements.push({ id, type: "prism", x: 210, y: 170, angle: 0, size: 46, bend: -0.68 });
      selectedId = id;
      playOpticsPlace();
    } else if (act === "remove" && sel) {
      elements = elements.filter((e) => e.id !== selectedId);
      selectedId = elements[0]?.id || null;
      playOpticsRotate();
    }
    traceRays();
    updateUI();
  }

  function hitTestElement(px, py) {
    for (let i = elements.length - 1; i >= 0; i--) {
      const el = elements[i];
      if (el.id === selectedId) {
        const knobDist = el.type === "prism" ? 34 : (el.len || 68) / 2 + 16;
        const kx = el.x + Math.cos(el.angle) * knobDist;
        const ky = el.y + Math.sin(el.angle) * knobDist;
        if (Math.hypot(px - kx, py - ky) <= 18) {
          return { el, mode: "rotate" };
        }
      }
      if (el.type === "prism") {
        if (Math.hypot(px - el.x, py - el.y) <= 28) return { el, mode: "move" };
      } else {
        const { x1, y1, x2, y2 } = elementEndpoints(el);
        if (distToSegment(px, py, x1, y1, x2, y2) <= 20) return { el, mode: "move" };
      }
    }
    return null;
  }

  function onPointerDown(px, py) {
    if (won) return;
    const hit = hitTestElement(px, py);
    if (hit) {
      selectedId = hit.el.id;
      dragMode = hit.mode;
      dragOffset = { x: px - hit.el.x, y: py - hit.el.y };
      playOpticsPlace();
    } else if (sandbox && Math.hypot(px - level.target.x, py - level.target.y) < 30) {
      dragMode = "move-target";
    }
  }

  function onPointerMove(px, py) {
    if (!dragMode || won) return;
    if (dragMode === "move-target") {
      level.target.x = Math.max(28, Math.min(W - 28, px));
      level.target.y = Math.max(28, Math.min(H - 28, py));
      traceRays();
      return;
    }
    const sel = elements.find((e) => e.id === selectedId);
    if (!sel) return;
    if (dragMode === "move") {
      sel.x = Math.max(26, Math.min(W - 26, px - dragOffset.x));
      sel.y = Math.max(26, Math.min(H - 26, py - dragOffset.y));
    } else if (dragMode === "rotate") {
      sel.angle = Math.atan2(py - sel.y, px - sel.x);
    }
    traceRays();
    updateUI();
  }

  function onPointerUp() {
    dragMode = null;
  }

  function update(dt) {
    time += dt;
    const targetHit = traceRays();
    if (!sandbox && !won) {
      if (targetHit) {
        charge = Math.min(1, charge + dt * 1.9);
        if (charge >= 1) {
          won = true;
          playOpticsWin();
          const allGems = level.gems.length === 0 || hitGemsSet.size === level.gems.length;
          const stars = allGems ? 3 : hitGemsSet.size > 0 ? 2 : 1;
          const score = 500 + hitGemsSet.size * 250 + stars * 150;
          api.onWin({ stars, score, title: allGems ? "Flawless Optics!" : "Beam Connected!" });
        }
      } else {
        charge = Math.max(0, charge - dt * 2.5);
      }
    }
  }

  function drawStar(cx, cy, outerR, innerR, fill, stroke) {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }

  function render() {
    ctx.save();
    ctx.fillStyle = "#0F172A";
    ctx.fillRect(0, 0, W, H);

    // Subtle optics grid
    if (api.showGuides()) {
      ctx.strokeStyle = "rgba(148, 163, 184, 0.12)";
      ctx.lineWidth = 1;
      for (let x = 30; x < W; x += 30) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, H);
        ctx.stroke();
      }
      for (let y = 30; y < H; y += 30) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(W, y);
        ctx.stroke();
      }
    }

    // Obstacles
    for (const obs of level.obstacles) {
      ctx.fillStyle = "#334155";
      ctx.strokeStyle = "#64748B";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(obs.x, obs.y, obs.w, obs.h, 6);
      ctx.fill();
      ctx.stroke();
    }

    // Bonus Gems
    level.gems.forEach((gem, idx) => {
      const lit = hitGemsSet.has(idx);
      ctx.save();
      ctx.translate(gem.x, gem.y);
      ctx.rotate(time * (lit ? 2.4 : 0.8));
      ctx.fillStyle = lit ? "#38BDF8" : "rgba(56, 189, 248, 0.25)";
      ctx.strokeStyle = lit ? "#E0F2FE" : "#38BDF8";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -11);
      ctx.lineTo(9, 0);
      ctx.lineTo(0, 11);
      ctx.lineTo(-9, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    });

    // Laser Beams
    for (const seg of segments) {
      ctx.lineCap = "round";
      ctx.strokeStyle = seg.color + "55";
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(seg.x1, seg.y1);
      ctx.lineTo(seg.x2, seg.y2);
      ctx.stroke();

      ctx.strokeStyle = seg.color;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(seg.x1, seg.y1);
      ctx.lineTo(seg.x2, seg.y2);
      ctx.stroke();

      ctx.save();
      ctx.strokeStyle = "rgba(255,255,255,0.85)";
      ctx.lineWidth = 1.4;
      ctx.setLineDash([8, 12]);
      ctx.lineDashOffset = -time * 65;
      ctx.beginPath();
      ctx.moveTo(seg.x1, seg.y1);
      ctx.lineTo(seg.x2, seg.y2);
      ctx.stroke();
      ctx.restore();
    }

    // Emitter
    ctx.save();
    ctx.translate(level.emitter.x, level.emitter.y);
    ctx.rotate(level.emitter.angle);
    ctx.fillStyle = "#EF4444";
    ctx.strokeStyle = "#FCA5A5";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-18, -11, 30, 22, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#FEF08A";
    ctx.beginPath();
    ctx.arc(12, 0, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Target Star + charge halo
    ctx.save();
    if (charge > 0) {
      ctx.strokeStyle = "#FACC15";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(level.target.x, level.target.y, level.target.r + 7, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * charge);
      ctx.stroke();
    }
    ctx.fillStyle = charge > 0 ? "rgba(250, 204, 21, 0.25)" : "rgba(250, 204, 21, 0.1)";
    ctx.beginPath();
    ctx.arc(level.target.x, level.target.y, level.target.r + 4 + Math.sin(time * 4) * 2, 0, Math.PI * 2);
    ctx.fill();
    drawStar(level.target.x, level.target.y, 17, 7.5, charge > 0 ? "#FDE047" : "#F59E0B", "#FFFBEB");
    ctx.restore();

    // Optical Elements
    for (const el of elements) {
      const isSel = el.id === selectedId;
      ctx.save();
      ctx.translate(el.x, el.y);
      ctx.rotate(el.angle);

      if (el.type === "mirror") {
        const half = (el.len || 68) / 2;
        ctx.strokeStyle = isSel ? "#60A5FA" : "#94A3B8";
        ctx.lineWidth = 8;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(-half, 0);
        ctx.lineTo(half, 0);
        ctx.stroke();

        ctx.strokeStyle = "#E0F2FE";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-half, 0);
        ctx.lineTo(half, 0);
        ctx.stroke();
      } else if (el.type === "lens") {
        const half = (el.len || 84) / 2;
        ctx.fillStyle = isSel ? "rgba(96, 165, 250, 0.35)" : "rgba(147, 197, 253, 0.22)";
        ctx.strokeStyle = isSel ? "#93C5FD" : "#BFDBFE";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.ellipse(0, 0, half, 12, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (el.type === "prism") {
        const s = (el.size || 46) / 2;
        ctx.fillStyle = isSel ? "rgba(167, 139, 250, 0.35)" : "rgba(196, 181, 253, 0.2)";
        ctx.strokeStyle = isSel ? "#C4B5FD" : "#DDD6FE";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(0, -s);
        ctx.lineTo(s * 0.95, s * 0.75);
        ctx.lineTo(-s * 0.95, s * 0.75);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      // Rotate handle knob on selected element
      if (isSel) {
        const knobDist = el.type === "prism" ? 34 : (el.len || 68) / 2 + 16;
        ctx.strokeStyle = "rgba(96, 165, 250, 0.65)";
        ctx.lineWidth = 1.5;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(knobDist, 0);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = "#2563EB";
        ctx.strokeStyle = "#FFFFFF";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(knobDist, 0, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      ctx.restore();
    }

    ctx.restore();
  }

  return {
    logicalWidth: W,
    logicalHeight: H,
    totalLevels: LENS_LEVELS.length,
    loadLevel,
    getHint: () => level.hint,
    update,
    render,
    onPointerDown,
    onPointerMove,
    onPointerUp,
  };
}
