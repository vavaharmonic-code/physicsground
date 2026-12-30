/* MagFloat Stack — Stack N/S magnetic bars! Opposite poles snap tight; same poles levitate & wobble! */
import { playCartoonBonk, playCoinPickup, playMagnetToggle, playWin } from "../audio.js";

const W = 360;
const H = 460;
const BASE_Y = 398;

const LEVELS = Array.from({ length: 25 }, (_, i) => ({
  name: [
    "First Snap", "Levitation 1", "Alternating", "Float Balance", "Swaying Crane",
    "Twin Hover", "Repel Spring", "Polar Tower", "Windy Lab", "Steady Hold",
    "High Cushion", "Tight Base", "Double Hover", "Speed Drop", "Flip Master",
    "Breeze Stack", "Float Spire", "Magnet Surge", "Narrow Bars", "Apex Cushion",
    "Quantum Tower", "Tesla Stack", "Omega Float", "Flux Spire", "MagFloat King",
  ][i],
  targetBlocks: 4 + Math.min(8, Math.floor(i / 3)),
  barW: Math.max(54, 96 - i * 1.5),
  craneSpeed: 1.5 + i * 0.08,
  craneAmp: Math.min(115, 72 + i * 2),
  breeze: i >= 7 ? (i % 2 === 0 ? 1 : -1) * (10 + (i - 6) * 2.5) : 0,
  requireLevitate: i >= 1 && i % 2 === 1,
}));

export function createMagStackGame(ctx, api) {
  let levelIdx = 0;
  let sandbox = false;
  let cfg = LEVELS[0];
  let bars = [];
  let dropPol = "N";
  let craneX = W / 2;
  let clock = 0;
  let phase = "play"; // play | hold | done
  let holdT = 0;
  let levitates = 0;
  let snaps = 0;
  let msg = "";
  let msgT = 0;
  let sparks = [];
  let resetTimer = null;
  let lastHud = 0;

  function say(t) { msg = t; msgT = 1.4; }
  function clearTimer() {
    if (resetTimer !== null) { clearTimeout(resetTimer); resetTimer = null; }
  }

  function spawnSparks(x, y, color, count = 10) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = 35 + Math.random() * 110;
      sparks.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, color, life: 0.55 });
    }
  }

  function loadLevel(idx, isSandbox = false) {
    clearTimer();
    sandbox = isSandbox;
    levelIdx = Math.max(0, Math.min(LEVELS.length - 1, idx));
    cfg = LEVELS[levelIdx];
    bars = [
      // Fixed magnetic base bar
      { x: W / 2, y: BASE_Y, w: cfg.barW + 28, h: 24, pol: "S", vx: 0, vy: 0, settled: true, floating: false, isBase: true },
    ];
    dropPol = "N";
    clock = 0;
    phase = "play";
    holdT = 0;
    levitates = 0;
    snaps = 0;
    sparks = [];
    msg = "";
    msgT = 0;
    renderControls();
    updateBanner();
  }

  function flipPol() {
    dropPol = dropPol === "N" ? "S" : "N";
    playMagnetToggle(dropPol);
    renderControls();
  }

  function dropBar() {
    if (phase !== "play") return;
    bars.push({
      x: craneX,
      y: 74,
      w: cfg.barW,
      h: 22,
      pol: dropPol,
      vx: 0,
      vy: 40,
      settled: false,
      floating: false,
      isBase: false,
    });
    playMagnetToggle(dropPol);
    // Alternate helper preview
    dropPol = dropPol === "N" ? "S" : "N";
    renderControls();
    updateBanner();
  }

  function renderControls() {
    api.setControls(`
      <button class="ctrl-btn ${dropPol === "N" ? "danger" : "active"}" data-act="flip">POLARITY: ${dropPol}</button>
      <button class="ctrl-btn primary" data-act="drop">DROP BAR</button>
      <button class="ctrl-btn" data-act="reset">RETRY</button>
    `, (act) => {
      if (act === "flip") flipPol();
      if (act === "drop") dropBar();
      if (act === "reset") loadLevel(levelIdx, sandbox);
    });
  }

  function updateBanner() {
    const stacked = bars.length - 1;
    api.setBanner(`
      <span><strong>${cfg.name}</strong> • Bars: ${stacked}/${cfg.targetBlocks}</span>
      <span>${phase === "hold" ? `Hold: ${Math.max(0, 2 - holdT).toFixed(1)}s` : `⚡${levitates} Float • 🧲${snaps} Snap`}</span>
    `);
  }

  function update(dt) {
    const cDt = Math.min(dt, 0.032);
    clock += cDt;
    craneX = W / 2 + Math.sin(clock * cfg.craneSpeed) * cfg.craneAmp;

    if (phase !== "done") {
      for (let i = 1; i < bars.length; i++) {
        const b = bars[i];
        const below = bars[i - 1];
        const overlapX = Math.max(0, Math.min(b.x + b.w / 2, below.x + below.w / 2) - Math.max(b.x - b.w / 2, below.x - below.w / 2));
        const hasOverlap = overlapX > 12;

        // Gravity + side breeze
        b.vy += 480 * cDt;
        if (cfg.breeze !== 0 && !b.settled) {
          b.vx += cfg.breeze * Math.sin(clock * 2.1 + i) * cDt;
        }

        if (hasOverlap) {
          const samePol = b.pol === below.pol;
          const distY = below.y - below.h / 2 - (b.y + b.h / 2);

          if (samePol) {
            // MAGNETIC LEVITATION REPULSION! Hovers springily ~16px above below bar
            const targetGap = 16;
            if (distY < targetGap + 24 && distY > -14) {
              const force = (targetGap - distY) * 26;
              b.vy -= force * cDt * 6;
              b.vy *= 0.88;
              b.vx += (b.x - below.x) * 0.65 * cDt; // slightly unstable wobble!
              if (!b.settled) {
                b.settled = true;
                b.floating = true;
                levitates += 1;
                playCoinPickup();
                spawnSparks(b.x, b.y + b.h / 2, "#38BDF8", 12);
                say("மிதக்கும் காந்தம்! ✨");
              }
            }
          } else {
            // OPPOSITE POLE ATTRACTION! Snaps firmly onto top of below bar
            if (distY <= 10 && distY >= -16) {
              b.y = below.y - below.h / 2 - b.h / 2;
              if (b.vy > 0) b.vy = 0;
              b.vx *= 0.72;
              if (!b.settled) {
                b.settled = true;
                b.floating = false;
                snaps += 1;
                playCartoonBonk(0.32);
                spawnSparks(b.x, b.y + b.h / 2, "#4ADE80", 10);
                say("ஒட்டிக்குச்சு! 🧲");
              }
            }
          }
        } else if (b.settled && b.y < BASE_Y) {
          // Lost magnetic support — starts falling!
          b.settled = false;
        }

        b.vx *= 0.96;
        b.x += b.vx * cDt;
        b.y += b.vy * cDt;

        // Prevent going below floor top
        if (b.y > H + 30 && !sandbox) {
          phase = "done";
          say("சரிஞ்சு விழுந்துடுச்சு!");
          api.onLose({ message: "Tower tipped off! Drop magnets closer to the center." });
          clearTimer();
          resetTimer = setTimeout(() => { if (phase === "done") loadLevel(levelIdx, sandbox); }, 1050);
          return;
        }
      }

      const stacked = bars.length - 1;
      if (!sandbox && phase === "play" && stacked >= cfg.targetBlocks && bars.every((b) => b.settled)) {
        phase = "hold";
        holdT = 0;
        say("நிலையாக வையுங்க...");
      } else if (phase === "hold") {
        holdT += cDt;
        if (holdT >= 1.9) {
          phase = "done";
          playWin();
          const stars = levitates >= 2 ? 3 : levitates >= 1 ? 2 : 1;
          api.onWin({ stars, score: 600 + stacked * 120 + levitates * 180 + snaps * 60 + levelIdx * 30, title: "அருமையான கோபுரம்!" });
        }
      }
    }

    sparks.forEach((s) => { s.x += s.vx * cDt; s.y += s.vy * cDt; s.life -= cDt * 1.9; });
    sparks = sparks.filter((s) => s.life > 0);
    if (msgT > 0) msgT = Math.max(0, msgT - cDt);
    if (performance.now() - lastHud > 100) { lastHud = performance.now(); updateBanner(); }
  }

  function render() {
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#0F172A");
    bg.addColorStop(1, "#1E293B");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle field background lines
    ctx.strokeStyle = "rgba(56, 189, 248, 0.08)";
    ctx.lineWidth = 1;
    for (let x = 36; x < W; x += 36) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }

    // Floor platform
    ctx.fillStyle = "#334155";
    ctx.fillRect(0, BASE_Y + 12, W, 50);

    // Crane drop bar
    if (phase === "play") {
      ctx.strokeStyle = "#94A3B8";
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(craneX, 0); ctx.lineTo(craneX, 52); ctx.stroke();
      ctx.strokeStyle = "rgba(250, 204, 21, 0.25)";
      ctx.setLineDash([4, 6]);
      ctx.beginPath(); ctx.moveTo(craneX, 74); ctx.lineTo(craneX, BASE_Y); ctx.stroke();
      ctx.setLineDash([]);

      const col = dropPol === "N" ? "#EF4444" : "#2563EB";
      ctx.fillStyle = col;
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(craneX - cfg.barW / 2, 52, cfg.barW, 22, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#FFFFFF";
      ctx.font = "800 12px Inter, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(dropPol, craneX, 67);
    }

    // Stacked magnet bars + levitation flux waves
    for (let i = 0; i < bars.length; i++) {
      const b = bars[i];
      if (i > 0 && b.floating && b.settled) {
        const below = bars[i - 1];
        ctx.strokeStyle = "rgba(56, 189, 248, 0.72)";
        ctx.lineWidth = 2;
        for (const ox of [-b.w * 0.28, 0, b.w * 0.28]) {
          const wobble = Math.sin(clock * 12 + i + ox) * 3;
          ctx.beginPath();
          ctx.moveTo(b.x + ox, below.y - below.h / 2 - 2);
          ctx.quadraticCurveTo(b.x + ox + wobble, (below.y + b.y) / 2, b.x + ox, b.y + b.h / 2 + 2);
          ctx.stroke();
        }
      }

      const col = b.pol === "N" ? "#EF4444" : "#2563EB";
      ctx.fillStyle = b.isBase ? "#475569" : col;
      ctx.strokeStyle = b.floating ? "#38BDF8" : "#FFFFFF";
      ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.roundRect(b.x - b.w / 2, b.y - b.h / 2, b.w, b.h, 6); ctx.fill(); ctx.stroke();

      ctx.fillStyle = "#FFFFFF";
      ctx.font = "800 12px Inter, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(b.isBase ? `BASE (${b.pol})` : b.pol, b.x, b.y + 4.5);
    }

    for (const s of sparks) {
      ctx.globalAlpha = Math.max(0, s.life * 2);
      ctx.fillStyle = s.color;
      ctx.beginPath(); ctx.arc(s.x, s.y, 3, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;

    if (msgT > 0 && msg) {
      ctx.fillStyle = "rgba(15, 23, 42, 0.9)";
      ctx.beginPath(); ctx.roundRect(54, 14, W - 108, 34, 12); ctx.fill();
      ctx.fillStyle = "#FDE047";
      ctx.font = "700 13px 'Noto Sans Tamil', Inter, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(msg, W / 2, 36);
    }
  }

  return {
    logicalWidth: W,
    logicalHeight: H,
    totalLevels: LEVELS.length,
    loadLevel,
    getHint: () => "Opposite poles (N on S) snap firmly. Same poles (N on N or S on S) LEVITATE on magnetic cushions for bonus stars!",
    update,
    render,
    onPointerDown() { if (phase === "play") dropBar(); },
    onPointerMove() {},
    onPointerUp() {},
    destroy() { clearTimer(); },
  };
}
