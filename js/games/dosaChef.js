/* Dosa & Appam Flip — Flip a golden dosa/appam off springs & tilted plates for a 360° plate landing! */
import { playCartoonBonk, playSpringBoing, playWin } from "../audio.js";

const W = 360;
const H = 460;

const LEVELS = Array.from({ length: 20 }, (_, i) => ({
  name: [
    "Morning Tawa", "Spring Hop", "Tilted Plate", "Appam Arc", "High Bounce",
    "Double Spring", "Fan Kitchen", "Steel Ramp", "Crisp Flip", "Corner Serve",
    "Breakfast Rush", "Triple Bounce", "Windy Stove", "Chef Special", "Twin Plates",
    "Sky Tawa", "Golden Spin", "Grand Kitchen", "Royal Appam", "Master Chef",
  ][i],
  snack: i % 2 === 0 ? "Dosa" : "Appam",
  pan: { x: 64, y: 368 },
  plate: { x: 292 - (i % 3) * 14, y: 362 - (i % 4) * 32, w: Math.max(58, 86 - i * 1.2) },
  springs: [
    { x: 176, y: 378 - (i % 3) * 20, w: 54 },
    ...(i >= 5 ? [{ x: 228, y: 274 - (i % 2) * 18, w: 46 }] : []),
  ],
  fan: i >= 3 ? { x: 148, y: 185, power: 115 + i * 8 } : null,
}));

export function createDosaChefGame(ctx, api) {
  let levelIdx = 0;
  let sandbox = false;
  let cfg = LEVELS[0];
  let snack = null;
  let state = "ready"; // ready | fly | done
  let dragStart = null;
  let dragCurr = null;
  let spinAccum = 0;
  let tries = 0;
  let msg = "";
  let msgT = 0;
  let clock = 0;
  let resetTimer = null;
  let lastHud = 0;

  function clearTimer() {
    if (resetTimer !== null) { clearTimeout(resetTimer); resetTimer = null; }
  }
  function say(t) { msg = t; msgT = 1.4; }

  function resetSnack() {
    clearTimer();
    snack = { x: cfg.pan.x, y: cfg.pan.y - 16, vx: 0, vy: 0, ang: 0, vang: 0 };
    state = "ready";
    spinAccum = 0;
    dragStart = null;
    dragCurr = null;
  }

  function loadLevel(idx, isSandbox = false) {
    sandbox = isSandbox;
    levelIdx = Math.max(0, Math.min(LEVELS.length - 1, idx));
    cfg = LEVELS[levelIdx];
    tries = 0;
    msg = "";
    msgT = 0;
    resetSnack();
    renderControls();
    updateBanner();
  }

  function launch(vx = 215, vy = -445, spin = 10.5) {
    if (state !== "ready") return;
    state = "fly";
    tries += 1;
    snack.vx = vx;
    snack.vy = vy;
    snack.vang = spin;
    spinAccum = 0;
    playSpringBoing();
    updateBanner();
  }

  function renderControls() {
    api.setControls(`
      <button class="ctrl-btn primary" data-act="flip">FLIP ${cfg.snack.toUpperCase()}!</button>
      <button class="ctrl-btn" data-act="reset">RESET</button>
    `, (act) => {
      if (act === "flip") launch(188 + (cfg.plate.x - 280) * 0.45, -430, 10.2);
      if (act === "reset") loadLevel(levelIdx, sandbox);
    });
  }

  function updateBanner() {
    const flips = Math.floor(Math.abs(spinAccum) / (Math.PI * 1.6));
    api.setBanner(`
      <span><strong>${cfg.name}</strong> • ${cfg.snack} • Flips: ${flips}</span>
      <span>Tries: ${tries}</span>
    `);
  }

  function update(dt) {
    const cDt = Math.min(dt, 0.032);
    clock += cDt;

    if (state === "fly") {
      snack.vy += 680 * cDt;
      if (cfg.fan && Math.abs(snack.y - cfg.fan.y) < 58 && snack.x > 60 && snack.x < 300) {
        snack.vx += cfg.fan.power * 0.65 * cDt;
      }
      snack.x += snack.vx * cDt;
      snack.y += snack.vy * cDt;
      snack.ang += snack.vang * cDt;
      spinAccum += snack.vang * cDt;

      // Kitchen wall bounce
      if (snack.x < 22) { snack.x = 22; snack.vx = Math.abs(snack.vx) * 0.65; }
      if (snack.x > W - 22) { snack.x = W - 22; snack.vx = -Math.abs(snack.vx) * 0.65; }

      // Bouncy springs!
      for (const sp of cfg.springs) {
        if (Math.abs(snack.x - sp.x) < sp.w / 2 + 16 && Math.abs(snack.y - sp.y) < 20 && snack.vy > 0) {
          snack.y = sp.y - 16;
          snack.vy = -410;
          snack.vx += 32;
          snack.vang += 2.2;
          playSpringBoing();
          say("BOING! FLIP!");
        }
      }

      // Target Serving Plate check
      const pl = cfg.plate;
      if (Math.abs(snack.x - pl.x) < pl.w / 2 + 10 && Math.abs(snack.y - (pl.y - 8)) < 20 && snack.vy > 0) {
        const flips = Math.floor(Math.abs(spinAccum) / (Math.PI * 1.4));
        if (!sandbox) {
          state = "done";
          snack.x = pl.x;
          snack.y = pl.y - 10;
          snack.ang = 0;
          snack.vx = 0; snack.vy = 0;
          playWin();
          const stars = flips >= 2 ? 3 : flips >= 1 ? 2 : 1;
          api.onWin({ stars, score: Math.max(500, 1100 + flips * 260 - tries * 60 + levelIdx * 30), title: `Tasty ${cfg.snack} Serve!` });
        } else {
          snack.y = pl.y - 10; snack.vy = 0; snack.vx = 0; state = "ready";
        }
      }

      // Floor miss
      if (snack.y > H - 24) {
        playCartoonBonk(0.6);
        say("OOPS! DROPPED IT!");
        state = "done";
        clearTimer();
        resetTimer = setTimeout(() => { if (state === "done") resetSnack(); }, 800);
      }
    }

    if (msgT > 0) msgT = Math.max(0, msgT - cDt);
    if (performance.now() - lastHud > 100) { lastHud = performance.now(); updateBanner(); }
  }

  function render() {
    // Warm sunlit South Indian kitchen backdrop
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#FEF3C7");
    bg.addColorStop(1, "#FDE68A");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Kitchen counter tiles
    ctx.fillStyle = "#B45309";
    ctx.fillRect(0, 404, W, 56);
    ctx.fillStyle = "#92400E";
    ctx.fillRect(0, 404, W, 8);

    // Fan if present
    if (cfg.fan) {
      ctx.strokeStyle = "rgba(56, 189, 248, 0.45)";
      ctx.lineWidth = 2.5;
      ctx.setLineDash([8, 10]);
      ctx.lineDashOffset = -clock * 140;
      for (const oy of [-16, 0, 16]) {
        ctx.beginPath(); ctx.moveTo(40, cfg.fan.y + oy); ctx.lineTo(310, cfg.fan.y + oy); ctx.stroke();
      }
      ctx.setLineDash([]);
      ctx.save();
      ctx.translate(32, cfg.fan.y);
      ctx.fillStyle = "#0F172A";
      ctx.beginPath(); ctx.arc(0, 0, 18, 0, Math.PI * 2); ctx.fill();
      ctx.rotate(clock * 16);
      ctx.fillStyle = "#38BDF8";
      for (let b = 0; b < 3; b++) { ctx.rotate((Math.PI * 2) / 3); ctx.beginPath(); ctx.ellipse(0, -9, 4, 9, 0, 0, Math.PI * 2); ctx.fill(); }
      ctx.restore();
    }

    // Sizzling Tawa Pan
    ctx.fillStyle = "#1E293B";
    ctx.beginPath(); ctx.roundRect(cfg.pan.x - 36, cfg.pan.y - 4, 72, 14, 6); ctx.fill();
    ctx.fillRect(cfg.pan.x - 62, cfg.pan.y, 28, 7);

    // Springs
    for (const sp of cfg.springs) {
      ctx.strokeStyle = "#64748B";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(sp.x - 16, sp.y + 22);
      ctx.lineTo(sp.x + 16, sp.y + 14);
      ctx.lineTo(sp.x - 16, sp.y + 6);
      ctx.lineTo(sp.x + 16, sp.y);
      ctx.stroke();
      ctx.fillStyle = "#10B981";
      ctx.strokeStyle = "#064E3B";
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(sp.x - sp.w / 2, sp.y - 7, sp.w, 12, 5); ctx.fill(); ctx.stroke();
    }

    // Serving Steel Plate
    const pl = cfg.plate;
    ctx.fillStyle = "#E2E8F0";
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.ellipse(pl.x, pl.y, pl.w / 2, 10, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#059669";
    ctx.font = "800 9.5px Inter, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("SERVE", pl.x, pl.y + 22);

    // Golden Dosa / Appam
    ctx.save();
    ctx.translate(snack.x, snack.y);
    ctx.rotate(snack.ang);
    ctx.fillStyle = cfg.snack === "Dosa" ? "#D97706" : "#FEF3C7";
    ctx.strokeStyle = "#92400E";
    ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.ellipse(0, 0, 26, 9, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    if (cfg.snack === "Appam") {
      ctx.fillStyle = "#FDE68A";
      ctx.beginPath(); ctx.ellipse(0, 0, 12, 6, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();

    // Aim slingshot line
    if (state === "ready" && dragStart && dragCurr) {
      const dx = (dragCurr.x - dragStart.x) * 0.65;
      const dy = (dragCurr.y - dragStart.y) * 0.65;
      ctx.strokeStyle = "#DC2626";
      ctx.lineWidth = 3;
      ctx.setLineDash([5, 4]);
      ctx.beginPath(); ctx.moveTo(snack.x, snack.y); ctx.lineTo(snack.x + dx, snack.y + dy); ctx.stroke();
      ctx.setLineDash([]);
    } else if (state === "ready") {
      ctx.fillStyle = "rgba(15, 23, 42, 0.72)";
      ctx.beginPath(); ctx.roundRect(42, 16, W - 84, 26, 13); ctx.fill();
      ctx.fillStyle = "#FFFFFF";
      ctx.font = "700 10.5px Inter, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(`Drag to flick ${cfg.snack} onto the SERVE plate!`, W / 2, 33);
    }

    if (msgT > 0 && msg) {
      ctx.fillStyle = "rgba(15, 23, 42, 0.88)";
      ctx.beginPath(); ctx.roundRect(62, 54, W - 124, 34, 12); ctx.fill();
      ctx.fillStyle = "#FDE047";
      ctx.font = "800 13px Inter, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(msg, W / 2, 76);
    }
  }

  return {
    logicalWidth: W,
    logicalHeight: H,
    totalLevels: LEVELS.length,
    loadLevel,
    getHint: () => "Swipe UP and RIGHT (or tap FLIP!) to bounce your Dosa/Appam off springs & land a 360° flip on the serving plate!",
    update,
    render,
    onPointerDown(x, y) { if (state === "ready") { dragStart = { x, y }; dragCurr = { x, y }; } },
    onPointerMove(x, y) { if (dragStart) dragCurr = { x, y }; },
    onPointerUp(x, y) {
      if (state === "ready" && dragStart) {
        const vx = Math.max(80, Math.min(340, (x - dragStart.x) * 2.5));
        const vy = Math.max(-560, Math.min(-260, (y - dragStart.y) * 3.4));
        if (Math.hypot(x - dragStart.x, y - dragStart.y) > 16) launch(vx, vy, 9.5 + Math.abs(vy) * 0.004);
      }
      dragStart = null; dragCurr = null;
    },
    destroy() { clearTimer(); },
  };
}
