/* Bridge Snap — Lightweight Verlet physics truss bridge builder & stress test */
import { playBeamErase, playBeamPlace, playBridgeCollapse, playBridgeWin, playSnap, playStressCreak, playTruckStart } from "../audio.js";

const W = 360;
const H = 460;
const DECK_Y = 250;
const GRID_STEP = 50;

export const BRIDGE_LEVELS = [
  {
    name: "Small Gap",
    hint: "Draw Road across the gap, then add diagonal Steel triangles underneath for support!",
    budget: 360,
    leftCliff: 80,
    rightCliff: 280,
    truckWeight: 1.0,
    pillarX: null,
  },
  {
    name: "Canyon Truss",
    hint: "Triangles distribute tension! Build an overhead or under-deck truss along the whole span.",
    budget: 520,
    leftCliff: 55,
    rightCliff: 305,
    truckWeight: 1.15,
    pillarX: null,
  },
  {
    name: "Deep Gorge",
    hint: "Keep every steel triangle connected symmetrically to prevent red critical stress.",
    budget: 600,
    leftCliff: 55,
    rightCliff: 305,
    truckWeight: 1.38,
    pillarX: null,
  },
  {
    name: "Twin Pillars",
    hint: "Use the central stone pillar! Two short braced spans are stronger than one long beam.",
    budget: 520,
    leftCliff: 55,
    rightCliff: 305,
    truckWeight: 1.45,
    pillarX: 180,
  },
  {
    name: "Heavy Hauler",
    hint: "Maximum cargo load! Double-brace the center deck with steel triangles before testing.",
    budget: 760,
    leftCliff: 55,
    rightCliff: 305,
    truckWeight: 1.75,
    pillarX: null,
  },
];

// Expand to 15 escalating bridge engineering challenges
const _BR_NAMES = [
  "Valley Crossing", "Iron Arch", "River Pier", "Highline Span", "Cargo Test",
  "Double Truss", "Windy Ridge", "Steel Gorge", "Mega Freight", "Titan Bridge"
];
for (let i = 0; i < 10; i++) {
  const hasPillar = i % 3 === 1;
  BRIDGE_LEVELS.push({
    name: _BR_NAMES[i],
    hint: hasPillar
      ? "Brace both halves symmetrically onto the central stone pillar!"
      : "Use triangular steel trusses under the deck to keep beams green under the heavy van.",
    budget: hasPillar ? 600 + i * 18 : 660 + i * 26,
    leftCliff: 55,
    rightCliff: 305,
    truckWeight: +(1.35 + i * 0.1).toFixed(2),
    pillarX: hasPillar ? 180 : null,
  });
}

function costOf(mat, len) {
  return Math.round(len * (mat === "road" ? 0.95 : 0.62));
}

export function createBridgeSnapGame(ctx, api) {
  let levelIdx = 0;
  let sandbox = false;
  let level = null;
  let mode = "build"; // "build" | "test"
  let tool = "road";  // "road" | "steel" | "erase"
  let nodes = [];
  let struts = [];
  let selectedNode = null;
  let dragPos = null;
  let truck = null;
  let particles = [];
  let snappedCount = 0;
  let lastCreakTime = 0;
  let won = false;
  let failed = false;
  let sandboxWeight = 1.2;

  function buildGridNodes() {
    nodes = [];
    const xs = [30, 80, 130, 180, 230, 280, 330];
    const ys = [DECK_Y - 50, DECK_Y, DECK_Y + 50];
    for (const y of ys) {
      for (const x of xs) {
        if (x < level.leftCliff - 50 || x > level.rightCliff + 50) continue;
        const onLeftLedge = x <= level.leftCliff && y >= DECK_Y;
        const onRightLedge = x >= level.rightCliff && y >= DECK_Y;
        const onPillar = level.pillarX !== null && Math.abs(x - level.pillarX) < 4 && y >= DECK_Y;
        const fixed = onLeftLedge || onRightLedge || onPillar;
        nodes.push({
          id: `${x}_${y}`,
          x,
          y,
          oldX: x,
          oldY: y,
          origX: x,
          origY: y,
          fixed,
        });
      }
    }
  }

  function findNodeByCoords(x, y) {
    return nodes.find((n) => Math.abs(n.origX - x) < 4 && Math.abs(n.origY - y) < 4);
  }

  function prefillStarterDeck() {
    struts = [];
    const deckNodes = nodes
      .filter((n) => n.origY === DECK_Y)
      .sort((a, b) => a.origX - b.origX);
    for (let i = 0; i < deckNodes.length - 1; i++) {
      const a = deckNodes[i];
      const b = deckNodes[i + 1];
      if (a.origX >= level.leftCliff && b.origX <= level.rightCliff) {
        struts.push(makeStrut(a, b, "road"));
      }
    }
  }

  function makeStrut(a, b, mat) {
    const restLen = Math.hypot(b.origX - a.origX, b.origY - a.origY);
  return {
      aId: a.id,
      bId: b.id,
      mat,
      restLen,
      cost: costOf(mat, restLen),
      stress: 0,
      broken: false,
      maxStrain: mat === "road" ? 0.16 : 0.22,
    };
  }

  function spentBudget() {
    return struts.reduce((sum, s) => sum + s.cost, 0);
  }

  function loadLevel(idx, isSandbox = false) {
    sandbox = isSandbox;
    levelIdx = Math.max(0, Math.min(BRIDGE_LEVELS.length - 1, idx));
    if (sandbox) {
      level = {
        name: "Bridge Sandbox",
        hint: "Unlimited budget! Build any truss design and test Light, Medium, or Heavy trucks.",
        budget: 9999,
        leftCliff: 55,
        rightCliff: 305,
        truckWeight: sandboxWeight,
        pillarX: null,
      };
    } else {
      level = BRIDGE_LEVELS[levelIdx];
    }
    mode = "build";
    tool = "steel";
    selectedNode = null;
    dragPos = null;
    snappedCount = 0;
    won = false;
    failed = false;
    particles = [];
    buildGridNodes();
    prefillStarterDeck();
    resetTruck();
    updateUI();
  }

  function resetTruck() {
    truck = {
      x: 34,
      y: DECK_Y - 12,
      vx: 0,
      vy: 0,
      angle: 0,
      driving: false,
      weight: sandbox ? sandboxWeight : level.truckWeight,
    };
  }

  function resetToBuildMode() {
    mode = "build";
    won = false;
    failed = false;
    snappedCount = 0;
    particles = [];
    for (const n of nodes) {
      n.x = n.origX;
      n.y = n.origY;
      n.oldX = n.origX;
      n.oldY = n.origY;
    }
    for (const s of struts) {
      s.broken = false;
      s.stress = 0;
    }
    resetTruck();
    updateUI();
  }

  function updateUI() {
    const left = Math.max(0, level.budget - spentBudget());
    api.setBanner(
      sandbox
        ? `<span><strong>Bridge Sandbox</strong> • Truck: ${truck.weight.toFixed(1)}t</span><span>${struts.length} beams</span>`
        : `<span><strong>${level.name}</strong></span><span>Budget: $${left} / $${level.budget}</span>`
    );

    if (mode === "test") {
      api.setControls(`
        <button class="ctrl-btn primary" data-act="stop">← Stop &amp; Edit</button>
        <span class="ctrl-stat">Snaps: ${snappedCount}</span>
      `, onControlClick);
      return;
    }

    const weightBtn = sandbox
      ? `<button class="ctrl-btn" data-act="cycle-wt">Wt: ${sandboxWeight.toFixed(1)}t</button>`
      : "";

    api.setControls(`
      <button class="ctrl-btn ${tool === "road" ? "active" : ""}" data-act="tool-road">Road</button>
      <button class="ctrl-btn ${tool === "steel" ? "active" : ""}" data-act="tool-steel">Steel</button>
      <button class="ctrl-btn ${tool === "erase" ? "active" : ""}" data-act="tool-erase">Erase</button>
      ${weightBtn}
      <button class="ctrl-btn success" data-act="test">▶ Test Load</button>
    `, onControlClick);
  }

  function onControlClick(act) {
    if (act === "tool-road") { tool = "road"; playBeamPlace("road"); }
    else if (act === "tool-steel") { tool = "steel"; playBeamPlace("steel"); }
    else if (act === "tool-erase") { tool = "erase"; playBeamErase(); }
    else if (act === "cycle-wt") {
      sandboxWeight = sandboxWeight < 1.3 ? 1.5 : sandboxWeight < 1.9 ? 2.2 : 1.0;
      truck.weight = sandboxWeight;
      playBeamPlace("steel");
    } else if (act === "test") {
      mode = "test";
      won = false;
      failed = false;
      snappedCount = 0;
      for (const n of nodes) {
        n.x = n.origX;
        n.y = n.origY;
        n.oldX = n.origX;
        n.oldY = n.origY;
      }
      for (const s of struts) {
        s.broken = false;
        s.stress = 0;
      }
      resetTruck();
      truck.driving = true;
      playTruckStart();
    } else if (act === "stop") {
      playBeamErase();
      resetToBuildMode();
      return;
    }
    updateUI();
  }

  function getNode(id) {
    return nodes.find((n) => n.id === id);
  }

  function findClosestNode(px, py, maxDist = 26) {
    let best = null;
    let bestD = maxDist;
    for (const n of nodes) {
      const d = Math.hypot(px - n.x, py - n.y);
      if (d < bestD) {
        bestD = d;
        best = n;
      }
    }
    return best;
  }

  function distPointToSeg(px, py, ax, ay, bx, by) {
    const vx = bx - ax;
    const vy = by - ay;
    const wx = px - ax;
    const wy = py - ay;
    const c1 = wx * vx + wy * vy;
    if (c1 <= 0) return Math.hypot(px - ax, py - ay);
    const c2 = vx * vx + vy * vy;
    if (c2 <= c1) return Math.hypot(px - bx, py - by);
    const t = c1 / c2;
    return Math.hypot(px - (ax + t * vx), py - (ay + t * vy));
  }

  function tryAddStrut(a, b) {
    if (!a || !b || a.id === b.id) return;
    const dist = Math.hypot(b.origX - a.origX, b.origY - a.origY);
    if (dist > 82) {
      api.toast("Connect nearby nodes (max beam length exceeded).");
      return;
    }
    const exists = struts.some(
      (s) => (s.aId === a.id && s.bId === b.id) || (s.aId === b.id && s.bId === a.id)
    );
    if (exists) return;
    const strut = makeStrut(a, b, tool);
    if (!sandbox && spentBudget() + strut.cost > level.budget) {
      api.toast("Over budget! Remove a beam or switch to Steel.");
      return;
    }
    struts.push(strut);
    playBeamPlace(tool);
    updateUI();
  }

  function onPointerDown(px, py) {
    if (mode !== "build") return;
    if (tool === "erase") {
      const idx = struts.findIndex((s) => {
        const a = getNode(s.aId);
        const b = getNode(s.bId);
        if (!a || !b) return false;
        return distPointToSeg(px, py, a.x, a.y, b.x, b.y) < 12;
      });
      if (idx >= 0) {
        struts.splice(idx, 1);
        playBeamErase();
        updateUI();
      }
      return;
    }
    const node = findClosestNode(px, py);
    if (node) {
      selectedNode = node;
      dragPos = { x: px, y: py };
    }
  }

  function onPointerMove(px, py) {
    if (mode !== "build" || !selectedNode) return;
    dragPos = { x: px, y: py };
  }

  function onPointerUp(px, py) {
    if (mode !== "build" || !selectedNode) return;
    const target = findClosestNode(px, py);
    if (target && target.id !== selectedNode.id) {
      tryAddStrut(selectedNode, target);
    }
    selectedNode = null;
    dragPos = null;
  }

  function spawnSnapParticles(x, y) {
    for (let i = 0; i < 10; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 40 + Math.random() * 90;
      particles.push({ x, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd - 30, life: 1 });
    }
  }

  function deckHeightAt(x) {
    if (x <= level.leftCliff || x >= level.rightCliff) return { y: DECK_Y, slope: 0, supported: true };
    let bestY = Infinity;
    let bestSlope = 0;
    for (const s of struts) {
      if (s.broken || s.mat !== "road") continue;
      const a = getNode(s.aId);
      const b = getNode(s.bId);
      if (!a || !b) continue;
      const minX = Math.min(a.x, b.x);
      const maxX = Math.max(a.x, b.x);
      if (x >= minX - 2 && x <= maxX + 2 && Math.abs(b.x - a.x) > 1) {
        const t = Math.max(0, Math.min(1, (x - a.x) / (b.x - a.x)));
        const y = a.y + (b.y - a.y) * t;
        if (y < bestY) {
          bestY = y;
          bestSlope = Math.atan2(b.y - a.y, b.x - a.x);
          if (b.x < a.x) bestSlope = Math.atan2(a.y - b.y, a.x - b.x);
        }
      }
    }
    return bestY < Infinity
      ? { y: bestY, slope: Math.max(-0.45, Math.min(0.45, bestSlope)), supported: true }
      : { y: DECK_Y, slope: 0, supported: false };
  }

  function update(dt) {
    const cDt = Math.min(dt, 0.025);

    particles.forEach((p) => {
      p.vy += 260 * cDt;
      p.x += p.vx * cDt;
      p.y += p.vy * cDt;
      p.life -= cDt * 1.8;
    });
    particles = particles.filter((p) => p.life > 0);

    if (mode !== "test" || won || failed) return;

    // 1. Advance truck
    if (truck.driving) {
      truck.x += 60 * cDt;
    }

    const support = deckHeightAt(truck.x);
    if (support.supported && Math.abs(truck.y - (support.y - 12)) < 26) {
      truck.y = support.y - 12;
      truck.vy = 0;
      truck.angle += (support.slope - truck.angle) * 0.25;
    } else {
      truck.vy += 420 * cDt;
      truck.y += truck.vy * cDt;
      truck.angle = Math.min(0.65, truck.angle + cDt * 0.9);
    }

    // Check failure (truck fell into canyon)
    if (truck.y > H + 10) {
      failed = true;
      playBridgeCollapse();
      api.onLose({ message: "Bridge collapsed! Add more steel triangles under high-stress beams." });
      resetToBuildMode();
      return;
    }

    // Check win (reached right cliff flag)
    if (!sandbox && truck.x >= level.rightCliff + 28) {
      won = true;
      playBridgeWin();
      const budgetRatio = spentBudget() / level.budget;
      const stars = snappedCount === 0 && budgetRatio <= 0.85
        ? 3
        : snappedCount === 0
        ? 2
        : 1;
      const score = Math.round(700 + (level.budget - spentBudget()) * 2 + stars * 150);
      api.onWin({ stars, score, title: stars === 3 ? "Master Engineer!" : "Bridge Held!" });
      return;
    }

    // 2. Verlet integration for bridge nodes
    const gravity = 280 * cDt * cDt;
    for (const n of nodes) {
      if (n.fixed) continue;
      const vx = (n.x - n.oldX) * 0.94;
      const vy = (n.y - n.oldY) * 0.94;
      n.oldX = n.x;
      n.oldY = n.y;
      n.x += vx;
      n.y += vy + gravity;
    }

    // Apply truck weight to nearest active road nodes
    if (support.supported && truck.x > level.leftCliff && truck.x < level.rightCliff) {
      for (const s of struts) {
        if (s.broken || s.mat !== "road") continue;
        const a = getNode(s.aId);
        const b = getNode(s.bId);
        if (!a || !b) continue;
        if (truck.x >= Math.min(a.x, b.x) - 4 && truck.x <= Math.max(a.x, b.x) + 4) {
          const load = 0.55 * truck.weight;
          if (!a.fixed) a.y += load;
          if (!b.fixed) b.y += load;
        }
      }
    }

    // 3. Constraint relaxation & real-time tension/snap
    for (let iter = 0; iter < 14; iter++) {
      for (const s of struts) {
        if (s.broken) continue;
        const a = getNode(s.aId);
        const b = getNode(s.bId);
        if (!a || !b) continue;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const d = Math.hypot(dx, dy) || 0.001;
        const diff = (d - s.restLen) / d;
        const strain = Math.abs(d - s.restLen) / s.restLen;

        if (iter === 13) {
          s.stress = Math.min(1.2, strain / s.maxStrain);
          if (s.stress >= 0.82 && s.stress < 1.0 && performance.now() - lastCreakTime > 380) {
            lastCreakTime = performance.now();
            playStressCreak();
          }
          if (s.stress >= 1.0) {
            s.broken = true;
            snappedCount += 1;
            playSnap();
            spawnSnapParticles((a.x + b.x) / 2, (a.y + b.y) / 2);
            updateUI();
            continue;
          }
        }

        const stiffness = 0.85;
        const ox = dx * 0.5 * diff * stiffness;
        const oy = dy * 0.5 * diff * stiffness;
        if (!a.fixed && !b.fixed) {
          a.x += ox;
          a.y += oy;
          b.x -= ox;
          b.y -= oy;
        } else if (!a.fixed) {
          a.x += ox * 2;
          a.y += oy * 2;
        } else if (!b.fixed) {
          b.x -= ox * 2;
          b.y -= oy * 2;
        }
      }
    }
  }

  function stressColor(s) {
    if (mode !== "test") return s.mat === "road" ? "#475569" : "#EA580C";
    if (s.stress < 0.52) return "#10B981"; // green
    if (s.stress < 0.84) return "#F59E0B"; // yellow/amber
    return "#EF4444";                      // critical red
  }

  function render() {
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, "#FED7AA");
    sky.addColorStop(0.6, "#FFF7ED");
    sky.addColorStop(1, "#FDBA74");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // Distant hills
    ctx.fillStyle = "rgba(234, 88, 12, 0.14)";
    ctx.beginPath();
    ctx.moveTo(0, 340);
    ctx.quadraticCurveTo(95, 290, 190, 330);
    ctx.quadraticCurveTo(285, 285, W, 325);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();

    // River / gorge water at bottom
    ctx.fillStyle = "rgba(56, 189, 248, 0.45)";
    ctx.fillRect(0, H - 36, W, 36);

    // Left & Right Stone Cliffs
    ctx.fillStyle = "#9A3412";
    ctx.beginPath();
    ctx.moveTo(0, DECK_Y);
    ctx.lineTo(level.leftCliff, DECK_Y);
    ctx.lineTo(level.leftCliff + 24, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(level.rightCliff, DECK_Y);
    ctx.lineTo(W, DECK_Y);
    ctx.lineTo(W, H);
    ctx.lineTo(level.rightCliff - 24, H);
    ctx.closePath();
    ctx.fill();

    // Cliff top ledge
    ctx.fillStyle = "#D97706";
    ctx.fillRect(0, DECK_Y, level.leftCliff, 10);
    ctx.fillRect(level.rightCliff, DECK_Y, W - level.rightCliff, 10);

    // Optional central pillar
    if (level.pillarX !== null) {
      ctx.fillStyle = "#7C2D12";
      ctx.fillRect(level.pillarX - 10, DECK_Y, 20, H - DECK_Y);
      ctx.fillStyle = "#D97706";
      ctx.fillRect(level.pillarX - 12, DECK_Y, 24, 9);
    }

    // Finish Flag on right cliff
    const flagX = level.rightCliff + 28;
    ctx.strokeStyle = "#7C2D12";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(flagX, DECK_Y);
    ctx.lineTo(flagX, DECK_Y - 38);
    ctx.stroke();
    ctx.fillStyle = "#10B981";
    ctx.beginPath();
    ctx.moveTo(flagX, DECK_Y - 38);
    ctx.lineTo(flagX + 22, DECK_Y - 30);
    ctx.lineTo(flagX, DECK_Y - 22);
    ctx.closePath();
    ctx.fill();

    // Build grid guide dots
    if (mode === "build" && api.showGuides()) {
      for (const n of nodes) {
        ctx.fillStyle = n.fixed ? "#DC2626" : "rgba(15, 23, 42, 0.28)";
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.fixed ? 6.5 : 4.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Struts
    for (const s of struts) {
      if (s.broken) continue;
      const a = getNode(s.aId);
      const b = getNode(s.bId);
      if (!a || !b) continue;
      ctx.strokeStyle = stressColor(s);
      ctx.lineWidth = s.mat === "road" ? 7 : 4.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }

    // Active drag beam preview
    if (mode === "build" && selectedNode && dragPos) {
      ctx.strokeStyle = tool === "road" ? "rgba(71,85,105,0.65)" : "rgba(234,88,12,0.65)";
      ctx.lineWidth = tool === "road" ? 6 : 3.5;
      ctx.setLineDash([6, 5]);
      ctx.beginPath();
      ctx.moveTo(selectedNode.x, selectedNode.y);
      ctx.lineTo(dragPos.x, dragPos.y);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Anchor joints
    for (const n of nodes) {
      if (!n.fixed && mode !== "build") continue;
      ctx.fillStyle = n.fixed ? "#FFFFFF" : "#F8FAFC";
      ctx.strokeStyle = n.fixed ? "#7C2D12" : "#475569";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.fixed ? 5.5 : 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Shaded 3D Cargo Van with depth faces, windshield glare, headlight cone & spinning alloy wheels
    draw3DVan(ctx, truck);

    // Snap spark particles
    for (const p of particles) {
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = "#EF4444";
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function draw3DVan(c, v) {
    const bounce = v.driving ? Math.sin(v.x * 0.32) * 0.9 : 0;
    const wheelRot = v.x * 0.14;

    c.save();
    c.translate(v.x, v.y + bounce);
    c.rotate(v.angle || 0);

    // Soft grounded contact shadow
    c.fillStyle = "rgba(15, 23, 42, 0.25)";
    c.beginPath();
    c.ellipse(0, 10, 26, 4.2, 0, 0, Math.PI * 2);
    c.fill();

    // Subtle headlight cone when driving
    if (v.driving) {
      const beam = c.createLinearGradient(23, 0, 62, 6);
      beam.addColorStop(0, "rgba(254, 240, 138, 0.5)");
      beam.addColorStop(1, "rgba(254, 240, 138, 0)");
      c.fillStyle = beam;
      c.beginPath();
      c.moveTo(23, -4);
      c.lineTo(62, -11);
      c.lineTo(62, 11);
      c.lineTo(23, 4);
      c.closePath();
      c.fill();
    }

    // Back-wheel shadow depth (3D parallax)
    c.fillStyle = "#0F172A";
    c.beginPath();
    c.arc(-14, 5, 5.2, 0, Math.PI * 2);
    c.arc(12, 5, 5.2, 0, Math.PI * 2);
    c.fill();

    // 3D Roof & Top Bevel Face (gives true isometric depth)
    const roofGrad = c.createLinearGradient(-24, -22, 18, -14);
    roofGrad.addColorStop(0, "#FFFFFF");
    roofGrad.addColorStop(1, "#CBD5E1");
    c.fillStyle = roofGrad;
    c.beginPath();
    c.moveTo(-25, -13);
    c.lineTo(-19, -20);
    c.lineTo(10, -20);
    c.lineTo(16, -13);
    c.closePath();
    c.fill();
    c.strokeStyle = "#94A3B8";
    c.lineWidth = 0.8;
    c.stroke();

    // Roof AC / Cargo Rack pod
    c.fillStyle = "#E2E8F0";
    c.strokeStyle = "#64748B";
    c.lineWidth = 0.9;
    c.beginPath();
    c.roundRect(-14, -23.5, 13, 4.5, 1.5);
    c.fill();
    c.stroke();

    // Side Body (Main 3D Shaded Metallic Panel)
    const bodyGrad = c.createLinearGradient(0, -14, 0, 7);
    bodyGrad.addColorStop(0, "#F8FAFC");
    bodyGrad.addColorStop(0.55, "#E2E8F0");
    bodyGrad.addColorStop(1, "#94A3B8");
    c.fillStyle = bodyGrad;
    c.beginPath();
    c.moveTo(-25, -13);
    c.lineTo(11, -13);
    c.lineTo(19, -4);
    c.lineTo(24, -1);
    c.lineTo(24, 6);
    c.lineTo(-25, 6);
    c.closePath();
    c.fill();
    c.strokeStyle = "#475569";
    c.lineWidth = 1.2;
    c.stroke();

    // Racing / Delivery Accent Stripe (Royal Blue + Orange accent)
    const stripeGrad = c.createLinearGradient(-25, 0, 24, 0);
    stripeGrad.addColorStop(0, "#EA580C");
    stripeGrad.addColorStop(0.55, "#F97316");
    stripeGrad.addColorStop(1, "#2563EB");
    c.fillStyle = stripeGrad;
    c.fillRect(-24.5, -2.5, 48, 3.8);

    // Recessed Side Cargo Panel Seam
    c.strokeStyle = "rgba(71, 85, 105, 0.35)";
    c.lineWidth = 0.9;
    c.beginPath();
    c.moveTo(-3, -12.5);
    c.lineTo(-3, 5.5);
    c.moveTo(-22, -10.5);
    c.lineTo(-6, -10.5);
    c.lineTo(-6, -4);
    c.lineTo(-22, -4);
    c.closePath();
    c.stroke();

    // Side Cab Window (dark tinted glass + sheen)
    const winGrad = c.createLinearGradient(0, -11, 14, -4);
    winGrad.addColorStop(0, "#0F172A");
    winGrad.addColorStop(0.65, "#1E3A5F");
    winGrad.addColorStop(1, "#38BDF8");
    c.fillStyle = winGrad;
    c.beginPath();
    c.moveTo(0, -11);
    c.lineTo(10, -11);
    c.lineTo(15.5, -4);
    c.lineTo(0, -4);
    c.closePath();
    c.fill();
    c.strokeStyle = "#334155";
    c.lineWidth = 0.8;
    c.stroke();

    // Diagonal glass reflection
    c.strokeStyle = "rgba(255,255,255,0.45)";
    c.lineWidth = 1.4;
    c.beginPath();
    c.moveTo(4, -10.5);
    c.lineTo(1.5, -4.5);
    c.stroke();

    // Front Windshield depth slice
    c.fillStyle = "#38BDF8";
    c.globalAlpha = 0.55;
    c.beginPath();
    c.moveTo(11, -13);
    c.lineTo(16, -13);
    c.lineTo(20.5, -4);
    c.lineTo(18.5, -4);
    c.closePath();
    c.fill();
    c.globalAlpha = 1;

    // Headlight & Taillight + Chrome Bumpers
    c.fillStyle = "#FEF08A";
    c.fillRect(21.5, -0.5, 3, 3.2);
    c.fillStyle = "#EF4444";
    c.fillRect(-25.5, -1, 2.2, 4.5);
    c.fillStyle = "#64748B";
    c.beginPath();
    c.roundRect(19.5, 4.2, 5.8, 2.8, 1);
    c.roundRect(-26, 4.2, 4.8, 2.6, 1);
    c.fill();

    // Recessed Wheel Arches
    c.fillStyle = "#1E293B";
    c.beginPath();
    c.arc(-13, 6.2, 6.9, Math.PI, 0);
    c.arc(13, 6.2, 6.9, Math.PI, 0);
    c.fill();

    // 3D Rotating Alloy Wheels
    for (const wx of [-13, 13]) {
      c.save();
      c.translate(wx, 6.4);
      // Outer tire
      const tireGrad = c.createRadialGradient(-1.5, -1.5, 1, 0, 0, 6);
      tireGrad.addColorStop(0, "#475569");
      tireGrad.addColorStop(1, "#0F172A");
      c.fillStyle = tireGrad;
      c.beginPath();
      c.arc(0, 0, 5.8, 0, Math.PI * 2);
      c.fill();
      // Alloy rim
      c.rotate(wheelRot);
      c.fillStyle = "#E2E8F0";
      c.beginPath();
      c.arc(0, 0, 3.1, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = "#475569";
      c.lineWidth = 0.9;
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2;
        c.beginPath();
        c.moveTo(0, 0);
        c.lineTo(Math.cos(a) * 3, Math.sin(a) * 3);
        c.stroke();
      }
      c.fillStyle = "#1E293B";
      c.beginPath();
      c.arc(0, 0, 1, 0, Math.PI * 2);
      c.fill();
      c.restore();
    }

    c.restore();
  }

  return {
    logicalWidth: W,
    logicalHeight: H,
    totalLevels: BRIDGE_LEVELS.length,
    loadLevel,
    getHint: () => level.hint,
    update,
    render,
    onPointerDown,
    onPointerMove,
    onPointerUp,
  };
}
