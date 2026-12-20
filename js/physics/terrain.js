/* Procedural 2D terrain generator for Physics Car Race & Stunt Bike Race
 * Generates smooth hills, steep ramps, gap jumps, and wooden bridges
 * as Matter.js static bodies plus coins, fuel cans, and finish line.
 */

export const CAR_LEVELS = [
  { name: "Rolling Hills", theme: "meadow", length: 2400, amp: 52, freq: 0.0042, bridgeAt: null, gapAt: null, steep: 1.0 },
  { name: "Timber Bridge", theme: "canyon", length: 2650, amp: 64, freq: 0.0046, bridgeAt: 1120, gapAt: null, steep: 1.1 },
  { name: "Ridge Climber", theme: "sunset", length: 2850, amp: 76, freq: 0.005, bridgeAt: null, gapAt: 1380, steep: 1.25 },
  { name: "Summit Rally", theme: "alpine", length: 3100, amp: 84, freq: 0.0052, bridgeAt: 980, gapAt: 1960, steep: 1.32 },
];

export const BIKE_LEVELS = [
  { name: "First Stunts", theme: "sunset", length: 2350, amp: 56, freq: 0.0045, bridgeAt: null, gapAt: null, rampBoost: 1.0 },
  { name: "Canyon Flip", theme: "canyon", length: 2600, amp: 66, freq: 0.0049, bridgeAt: null, gapAt: 1150, rampBoost: 1.2 },
  { name: "Plank Jump", theme: "meadow", length: 2850, amp: 72, freq: 0.005, bridgeAt: 1080, gapAt: 1850, rampBoost: 1.25 },
  { name: "Skyline Pro", theme: "alpine", length: 3100, amp: 82, freq: 0.0053, bridgeAt: 1520, gapAt: 960, rampBoost: 1.35 },
];

// Expand both Car Race and Stunt Bike Race to 15 progressive stages
const _TERRAIN_THEMES = ["meadow", "canyon", "sunset", "alpine"];
const _CAR_EXTRA = [
  "Dusty Trail", "Red Rock Run", "Switchback", "River Plank", "Foggy Peak",
  "Canyon Leap", "Iron Ridge", "Thunder Valley", "Cloud Summit", "Ice Climber", "Rally Legend"
];
const _BIKE_EXTRA = [
  "Desert Whip", "Double Air", "Cliff Hanger", "Sunset Loop", "Wood Kicker",
  "Ridge Flyer", "Apex Jump", "Nitro Valley", "Storm Peak", "Sky Acrobat", "Stunt Champion"
];
for (let i = 0; i < 11; i++) {
  const th = _TERRAIN_THEMES[i % 4];
  CAR_LEVELS.push({
    name: _CAR_EXTRA[i],
    theme: th,
    length: 2800 + i * 160,
    amp: Math.min(96, 62 + i * 3.2),
    freq: +(0.0046 + (i % 4) * 0.00025).toFixed(5),
    bridgeAt: i % 2 === 0 ? 960 + (i % 3) * 140 : null,
    gapAt: i % 2 === 1 || i >= 5 ? 1680 + (i % 3) * 150 : null,
    steep: +(1.15 + i * 0.04).toFixed(2),
  });
  BIKE_LEVELS.push({
    name: _BIKE_EXTRA[i],
    theme: _TERRAIN_THEMES[(i + 2) % 4],
    length: 2700 + i * 155,
    amp: Math.min(94, 62 + i * 3),
    freq: +(0.0047 + (i % 4) * 0.00025).toFixed(5),
    bridgeAt: i % 3 === 1 ? 1050 + (i % 2) * 180 : null,
    gapAt: i % 2 === 0 || i >= 4 ? 1420 + (i % 3) * 190 : null,
    rampBoost: +(1.2 + i * 0.04).toFixed(2),
  });
}

const THEMES = {
  meadow: { skyTop: "#BAE6FD", skyBot: "#F0FDF4", hill: "#86EFAC", ground: "#15803D", top: "#22C55E" },
  canyon: { skyTop: "#FED7AA", skyBot: "#FFF7ED", hill: "#FDBA74", ground: "#9A3412", top: "#EA580C" },
  sunset: { skyTop: "#FECACA", skyBot: "#FEF3C7", hill: "#FCA5A5", ground: "#7C2D12", top: "#DC2626" },
  alpine: { skyTop: "#BFDBFE", skyBot: "#EFF6FF", hill: "#CBD5E1", ground: "#334155", top: "#F8FAFC" },
};

export function getTheme(name) {
  return THEMES[name] || THEMES.meadow;
}

export function buildTerrain(Matter, levelCfg, mode = "car") {
  const { Bodies, Composite } = Matter;
  const step = 48;
  const baseY = 330;
  const points = [];
  const bodies = [];
  const bridges = [];
  const coins = [];
  const fuels = [];

  const gapStart = levelCfg.gapAt;
  const gapEnd = gapStart !== null ? gapStart + (mode === "bike" ? 165 : 135) : null;
  const brStart = levelCfg.bridgeAt;
  const brEnd = brStart !== null ? brStart + 260 : null;

  function sampleY(x) {
    if (x < 220) return baseY;
    if (x > levelCfg.length - 180) return baseY - 24;
    const t = Math.min(1, (x - 220) / 260);
    const rampBoost = mode === "bike" ? levelCfg.rampBoost || 1 : levelCfg.steep || 1;
    let y =
      baseY +
      Math.sin(x * levelCfg.freq) * levelCfg.amp * t * 0.72 +
      Math.sin(x * levelCfg.freq * 2.15 + 1.2) * levelCfg.amp * 0.28 * t * rampBoost;

    // Gentle launch kicker right before a gap jump
    if (gapStart !== null && x >= gapStart - 130 && x <= gapStart) {
      const k = (x - (gapStart - 130)) / 130;
      y -= Math.sin(k * Math.PI * 0.5) * (mode === "bike" ? 58 : 34);
    }
    if (brStart !== null && x >= brStart - 20 && x <= brEnd + 20) {
      return baseY - 12;
    }
    return y;
  }

  // Generate height samples
  for (let x = -120; x <= levelCfg.length + 280; x += step) {
    const inGap = gapStart !== null && x > gapStart + 6 && x < gapEnd - 6;
    const inBridge = brStart !== null && x >= brStart && x <= brEnd;
    points.push({ x, y: sampleY(x), inGap, inBridge });
  }

  // Solid terrain segments
  for (let i = 0; i < points.length - 1; i++) {
    const p1 = points[i];
    const p2 = points[i + 1];
    if (p1.inGap || p2.inGap) continue;
    if (p1.inBridge && p2.inBridge) continue;

    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const len = Math.hypot(dx, dy);
    const ang = Math.atan2(dy, dx);
    const cx = (p1.x + p2.x) / 2;
    const cy = (p1.y + p2.y) / 2;
    const thickness = 56;
    const nx = -Math.sin(ang);
    const ny = Math.cos(ang);

    const seg = Bodies.rectangle(
      cx + nx * (thickness / 2 - 4),
      cy + ny * (thickness / 2 - 4),
      len + 6,
      thickness,
      {
        isStatic: true,
        angle: ang,
        friction: 0.92,
        restitution: 0.04,
        label: "terrain",
        collisionFilter: { category: 0x0001 },
      }
    );
    bodies.push(seg);
  }

  // Wooden bridge planks (slight realistic springy flex!)
  if (brStart !== null) {
    const plankCount = 7;
    const plankW = (brEnd - brStart) / plankCount;
    const by = baseY - 12;
    for (let i = 0; i < plankCount; i++) {
      const px = brStart + plankW * (i + 0.5);
      const plank = Bodies.rectangle(px, by + 6, plankW + 2, 12, {
        isStatic: true, // sturdy plank with wooden visual styling
        friction: 0.95,
        label: "bridge",
        collisionFilter: { category: 0x0001 },
      });
      bodies.push(plank);
      bridges.push({ x: px, y: by + 6, w: plankW - 2, h: 12 });
    }
  }

  // Invisible start wall so player cannot drive off the left edge
  bodies.push(
    Bodies.rectangle(-60, baseY - 140, 40, 380, { isStatic: true, label: "wall" })
  );

  // Place coin arcs & fuel cans along playable span
  for (let x = 360; x < levelCfg.length - 160; x += 210) {
    const y = sampleY(x);
    for (let c = 0; c < 3; c++) {
      const cx = x + c * 32;
      const cy = sampleY(cx) - (gapStart !== null && cx > gapStart - 40 && cx < gapEnd + 20 ? 92 : 34);
      coins.push({ x: cx, y: cy, collected: false });
    }
  }
  for (let x = 760; x < levelCfg.length - 260; x += 720) {
    const fy = sampleY(x) - 30;
    fuels.push({ x, y: fy, collected: false });
  }

  const finishX = levelCfg.length - 60;
  const finishY = sampleY(finishX);

  return {
    points,
    bodies,
    bridges,
    coins,
    fuels,
    finishX,
    finishY,
    theme: getTheme(levelCfg.theme),
    addToWorld(world) {
      Composite.add(world, bodies);
    },
  };
}
