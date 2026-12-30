/* Gear & Windmill Chain — Snap Small/Medium/Large gears to drive the water pump at the target RPM! */
import { playSwitchClick, playWin } from "../audio.js";

const W = 360;
const H = 460;

const GEAR_TYPES = {
  small:  { label: "Small",  teeth: 8,  r: 22, color: "#38BDF8" },
  medium: { label: "Medium", teeth: 12, r: 31, color: "#F59E0B" },
  large:  { label: "Large",  teeth: 16, r: 40, color: "#10B981" },
};

const GEAR_KEYS = ["small", "medium", "large"];

const LEVELS = Array.from({ length: 20 }, (_, i) => {
  const inputRpm = 45 + (i % 3) * 15;
  const inputTeeth = i % 2 === 0 ? 12 : 16;
  // Pick a guaranteed solvable solution pair (and optional 3rd gear)
  const g0 = GEAR_KEYS[(i * 2) % 3];
  const g1 = GEAR_KEYS[(i + 1) % 3];
  const g2 = i >= 4 ? GEAR_KEYS[(i + 2) % 3] : null;
  let solRpm = inputRpm * (inputTeeth / GEAR_TYPES[g0].teeth) * (GEAR_TYPES[g1].teeth / 12);
  if (g2) solRpm *= 12 / GEAR_TYPES[g2].teeth;
  const exact = Math.round(solRpm);
  const tol = Math.max(5, 11 - Math.floor(i / 5));
  const hint = exact > inputRpm + 8 ? "Speed Boost" : exact < inputRpm - 8 ? "High Torque" : "Even Speed";
  return {
    name: [
      "First Windmill", "Speed Boost", "Heavy Torque", "Water Flow", "Gear Bridge",
      "Fast Pump", "Slow & Strong", "Twin Shafts", "Ratio Test", "Village Well",
      "Valley Mill", "Turbo Wheel", "Deep Pump", "Precision Set", "Garden Sprink",
      "High Pressure", "Gear Sync", "Farm Relay", "Hydro Rush", "Gear Master",
    ][i],
    inputRpm,
    inputTeeth,
    targetMin: Math.max(10, exact - tol),
    targetMax: exact + tol,
    goalLabel: hint,
    slots: [
      { id: 0, x: 146, y: 230, size: null },
      { id: 1, x: 214, y: 230, size: null },
      ...(i >= 4 ? [{ id: 2, x: 180, y: 164, size: null }] : []),
    ],
  };
});

export function createGearChainGame(ctx, api) {
  let levelIdx = 0;
  let sandbox = false;
  let cfg = LEVELS[0];
  let selectedSize = "medium";
  let slots = [];
  let angles = [0, 0, 0, 0, 0];
  let holdT = 0;
  let won = false;
  let lastHud = 0;

  function loadLevel(idx, isSandbox = false) {
    sandbox = isSandbox;
    levelIdx = Math.max(0, Math.min(LEVELS.length - 1, idx));
    cfg = LEVELS[levelIdx];
    slots = cfg.slots.map((s) => ({ ...s, size: null }));
    angles = [0, 0, 0, 0, 0];
    holdT = 0;
    won = false;
    renderControls();
    updateBanner();
  }

  function computeOutput() {
    // Compound ratio chain: Windmill -> Slot 0 (divider) -> Slot 1 (multiplier) -> optional Slot 2 (reducer) -> Pump
    const s0 = slots[0]?.size;
    const s1 = slots[1]?.size;
    if (!s0 || !s1) return { connected: false, rpm: 0, dir: 0 };

    let rpm = cfg.inputRpm * (cfg.inputTeeth / GEAR_TYPES[s0].teeth) * (GEAR_TYPES[s1].teeth / 12);
    let dir = 1;
    if (slots[2]?.size) {
      rpm *= 12 / GEAR_TYPES[slots[2].size].teeth;
      dir = -1;
    }
    return { connected: true, rpm: Math.round(rpm), dir };
  }

  function renderControls() {
    api.setControls(`
      ${Object.entries(GEAR_TYPES).map(([k, v]) => `
        <button class="ctrl-btn ${selectedSize === k ? "active" : ""}" data-gear="${k}">${v.label} (${v.teeth}T)</button>
      `).join("")}
      <button class="ctrl-btn primary" data-act="clear">CLEAR</button>
    `, (act) => {
      if (act === "clear") {
        slots.forEach((s) => { s.size = null; });
        playSwitchClick();
        updateBanner();
      }
    });
    const wrap = document.getElementById("gameControls");
    wrap?.querySelectorAll("button[data-gear]").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectedSize = btn.dataset.gear;
        playSwitchClick();
        renderControls();
      });
    });
  }

  function updateBanner() {
    const out = computeOutput();
    const ok = out.connected && out.rpm >= cfg.targetMin && out.rpm <= cfg.targetMax;
    api.setBanner(`
      <span><strong>${cfg.name}</strong> • Pump: ${out.connected ? `${out.rpm} RPM` : "Disconnected"}</span>
      <span>Goal: ${cfg.targetMin}–${cfg.targetMax} RPM ${ok ? "✓" : ""}</span>
    `);
  }

  function drawGear(x, y, r, teeth, angle, color, label = "") {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.fillStyle = color;
    ctx.strokeStyle = "#0F172A";
    ctx.lineWidth = 2;
    ctx.beginPath();
    const outer = r + 5;
    const inner = r - 3;
    for (let i = 0; i < teeth * 2; i++) {
      const a = (i / (teeth * 2)) * Math.PI * 2;
      const rad = i % 2 === 0 ? outer : inner;
      if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
      else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner hub
    ctx.fillStyle = "#0F172A";
    ctx.beginPath(); ctx.arc(0, 0, Math.max(7, r * 0.28), 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath(); ctx.arc(0, 0, 3.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    if (label) {
      ctx.fillStyle = "#0F172A";
      ctx.font = "800 10px Inter, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(label, x, y + r + 18);
    }
  }

  function update(dt) {
    const cDt = Math.min(dt, 0.032);
    // Input windmill angle
    const inSpeed = (cfg.inputRpm / 60) * Math.PI * 2;
    angles[0] += inSpeed * cDt;

    const out = computeOutput();
    if (out.connected) {
      const s0 = GEAR_TYPES[slots[0].size];
      const s1 = GEAR_TYPES[slots[1].size];
      const sp1 = inSpeed * (cfg.inputTeeth / s0.teeth);
      const sp2 = sp1 * (s0.teeth / s1.teeth);
      angles[1] -= sp1 * cDt;
      angles[2] += sp2 * cDt;
      angles[3] = angles[3] + (out.rpm / 60) * Math.PI * 2 * cDt * (out.dir || 1);

      if (!sandbox && !won && out.rpm >= cfg.targetMin && out.rpm <= cfg.targetMax) {
        holdT += cDt;
        if (holdT >= 1.35) {
          won = true;
          playWin();
          api.onWin({ stars: 3, score: 750 + out.rpm * 8 + levelIdx * 35, title: "Water Pumping!" });
        }
      } else {
        holdT = Math.max(0, holdT - cDt * 1.4);
      }
    }

    if (performance.now() - lastHud > 100) { lastHud = performance.now(); updateBanner(); }
  }

  function render() {
    // Sunny countryside sky
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#BAE6FD");
    bg.addColorStop(0.65, "#E0F2FE");
    bg.addColorStop(1, "#DCFCE7");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Meadow floor
    ctx.fillStyle = "#16A34A";
    ctx.fillRect(0, 360, W, 100);

    // Windmill tower & blades (left)
    ctx.fillStyle = "#92400E";
    ctx.beginPath(); ctx.moveTo(42, 360); ctx.lineTo(54, 150); ctx.lineTo(74, 150); ctx.lineTo(86, 360); ctx.closePath(); ctx.fill();
    ctx.save();
    ctx.translate(64, 150);
    ctx.rotate(angles[0]);
    ctx.fillStyle = "#FEF3C7";
    ctx.strokeStyle = "#78350F";
    ctx.lineWidth = 2;
    for (let b = 0; b < 4; b++) {
      ctx.rotate(Math.PI / 2);
      ctx.beginPath(); ctx.roundRect(-6, -54, 12, 48, 3); ctx.fill(); ctx.stroke();
    }
    ctx.restore();

    // Belt connecting windmill shaft to slot 0
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 3;
    ctx.setLineDash([6, 4]);
    ctx.beginPath(); ctx.moveTo(64, 150); ctx.lineTo(slots[0].x, slots[0].y); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(slots[1].x, slots[1].y); ctx.lineTo(294, 230); ctx.stroke();
    if (slots[2]) {
      ctx.beginPath(); ctx.moveTo(slots[0].x, slots[0].y); ctx.lineTo(slots[2].x, slots[2].y); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(slots[2].x, slots[2].y); ctx.lineTo(slots[1].x, slots[1].y); ctx.stroke();
    }
    ctx.setLineDash([]);

    // Input gear on windmill shaft
    drawGear(64, 230, 26, cfg.inputTeeth, angles[0], "#FACC15", `IN ${cfg.inputRpm}RPM`);

    // Snap sockets + placed gears
    for (let i = 0; i < slots.length; i++) {
      const s = slots[i];
      if (!s.size) {
        ctx.fillStyle = "rgba(15, 23, 42, 0.14)";
        ctx.strokeStyle = "#475569";
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 4]);
        ctx.beginPath(); ctx.arc(s.x, s.y, 26, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = "#334155";
        ctx.font = "800 10px Inter, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("TAP", s.x, s.y + 4);
      } else {
        const g = GEAR_TYPES[s.size];
        drawGear(s.x, s.y, g.r, g.teeth, angles[i + 1], g.color, `${g.teeth}T`);
      }
    }

    // Water Pump (right)
    const out = computeOutput();
    const ok = out.connected && out.rpm >= cfg.targetMin && out.rpm <= cfg.targetMax;
    ctx.fillStyle = "#1E293B";
    ctx.fillRect(280, 230, 28, 130);
    drawGear(294, 230, 26, 12, angles[3], ok ? "#10B981" : "#94A3B8", `${out.rpm} RPM`);

    // Water jet when pump reaches target RPM!
    if (ok) {
      ctx.fillStyle = "#38BDF8";
      const h = 36 + Math.sin(holdT * 10) * 12;
      ctx.beginPath(); ctx.roundRect(284, 344 - h, 20, h + 16, 10); ctx.fill();
      ctx.fillStyle = "#0369A1";
      ctx.font = "800 11px Inter, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("FLOWING!", 294, 336 - h);
    }

    // Hint bar
    ctx.fillStyle = "rgba(15, 23, 42, 0.72)";
    ctx.beginPath(); ctx.roundRect(28, 14, W - 56, 26, 13); ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "700 10px Inter, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(`Pick Small/Medium/Large gear & tap sockets (${cfg.goalLabel})`, W / 2, 31);
  }

  return {
    logicalWidth: W,
    logicalHeight: H,
    totalLevels: LEVELS.length,
    loadLevel,
    getHint: () => "Pick Small (fast), Medium, or Large (strong torque) below, then tap each socket to hit the target Water Pump RPM!",
    update,
    render,
    onPointerDown(x, y) {
      if (won) return;
      for (const s of slots) {
        if (Math.hypot(x - s.x, y - s.y) < 38) {
          s.size = selectedSize;
          playSwitchClick();
          updateBanner();
          return;
        }
      }
    },
    onPointerMove() {},
    onPointerUp() {},
    destroy() {},
  };
}
