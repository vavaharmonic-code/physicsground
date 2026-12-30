/* Bottle Flip Twist — Half-full sloshing water bottle flipping across spinning fans! */
import { playBottleClink, playCartoonBonk, playWaterSplash, playWin } from "../audio.js";

const W = 360;
const H = 460;

const LEVELS = Array.from({ length: 15 }, (_, i) => ({
  name: [
    "Table Warmup", "Ceiling Fan", "Side Breeze", "High Shelf", "Twin Fans",
    "Moving Ledge", "Mini Cup Top", "Turbo Fan", "Wind Tunnel", "Narrow Edge",
    "Double Gust", "Sky Table", "Pro Spin", "Storm Room", "Flip Legend",
  ][i],
  targetFlips: 2 + Math.floor(i / 4),
  platW: Math.max(54, 126 - i * 4.5),
  platX: 180 + ((i % 2 === 0 ? 1 : -1) * Math.min(68, i * 10)),
  platY: 344 - (i % 3) * 26,
  moveAmp: i >= 5 ? 24 + (i % 4) * 14 : 0,
  fans: i === 0 ? [] : i < 4
    ? [{ x: i % 2 === 0 ? 52 : 308, y: 210, dir: i % 2 === 0 ? 1 : -1, power: 110 + i * 25, spin: 0 }]
    : [
        { x: 46, y: 175, dir: 1, power: 135 + i * 10, spin: 0 },
        { x: 314, y: 245, dir: -1, power: 115 + i * 8, spin: 0 },
      ],
}));

export function createBottleFlipGame(ctx, api) {
  let levelIdx = 0;
  let sandbox = false;
  let cfg = LEVELS[0];
  let bottle = null;
  let state = "ready"; // ready | fly | settle
  let dragStart = null;
  let dragCurr = null;
  let flipsDone = 0;
  let streak = 0;
  let fails = 0;
  let score = 0;
  let slosh = 0;
  let rotAccum = 0;
  let settleT = 0;
  let clock = 0;
  let msg = "";
  let msgT = 0;
  let drops = [];
  let lastHud = 0;

  function say(t) { msg = t; msgT = 1.4; }

  function platPos() {
    const ox = cfg.moveAmp ? Math.sin(clock * 1.35) * cfg.moveAmp : 0;
    return { x: cfg.platX + ox, y: cfg.platY, w: cfg.platW, h: 16 };
  }

  function resetBottle() {
    const p = platPos();
    bottle = {
      x: Math.max(54, Math.min(W - 54, p.x)),
      y: p.y - 36,
      vx: 0, vy: 0,
      ang: 0, vang: 0,
      waterLevel: 0.44,
    };
    state = "ready";
    rotAccum = 0;
    settleT = 0;
  }

  function loadLevel(idx, isSandbox = false) {
    sandbox = isSandbox;
    levelIdx = Math.max(0, Math.min(LEVELS.length - 1, idx));
    cfg = LEVELS[levelIdx];
    flipsDone = 0;
    streak = 0;
    fails = 0;
    score = 0;
    drops = [];
    clock = 0;
    msg = "";
    msgT = 0;
    resetBottle();
    renderControls();
    updateBanner();
  }

  function flip(vx = 0, vy = -435, spin = 10.6) {
    if (state !== "ready") return;
    state = "fly";
    bottle.vx = vx;
    bottle.vy = vy;
    bottle.vang = spin;
    playWaterSplash();
    rotAccum = 0;
  }

  function renderControls() {
    api.setControls(`
      <button class="ctrl-btn primary" data-act="flip">FLIP IT!</button>
      <button class="ctrl-btn" data-act="reset">RESET</button>
    `, (act) => {
      if (act === "flip") flip((Math.random() - 0.5) * 40, -455, 10.8);
      if (act === "reset") loadLevel(levelIdx, sandbox);
    });
  }

  function updateBanner() {
    api.setBanner(`
      <span><strong>${cfg.name}</strong> • Flips: ${flipsDone}/${cfg.targetFlips}</span>
      <span>Fails: ${fails}</span>
    `);
  }

  function splash(x, y, count = 10) {
    for (let i = 0; i < count; i++) {
      const a = -Math.PI * Math.random();
      const s = 40 + Math.random() * 120;
      drops.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 40, life: 0.75 });
    }
  }

  function update(dt) {
    const cDt = Math.min(dt, 0.032);
    clock += cDt;
    for (const f of cfg.fans) f.spin += cDt * 18;

    const p = platPos();

    if (state === "fly") {
      // Gravity + spinning fan wind gusts!
      bottle.vy += 880 * cDt;
      for (const f of cfg.fans) {
        const dy = Math.abs(bottle.y - f.y);
        if (dy < 62) {
          const factor = 1 - dy / 62;
          bottle.vx += f.dir * f.power * factor * cDt * 2.1;
          bottle.vang += f.dir * factor * cDt * 5.2;
        }
      }

      bottle.x += bottle.vx * cDt;
      bottle.y += bottle.vy * cDt;
      bottle.ang += bottle.vang * cDt;
      rotAccum += Math.abs(bottle.vang) * cDt;
      slosh = Math.sin(clock * 14) * 0.45 + bottle.vx * 0.002;

      // Side bounce
      if (bottle.x < 18) { bottle.x = 18; bottle.vx = Math.abs(bottle.vx) * 0.6; playBottleClink(); }
      if (bottle.x > W - 18) { bottle.x = W - 18; bottle.vx = -Math.abs(bottle.vx) * 0.6; playBottleClink(); }

      // Landing on platform or floor
      const onPlatX = bottle.x >= p.x - p.w / 2 - 6 && bottle.x <= p.x + p.w / 2 + 6;
      const surfaceY = onPlatX && bottle.y <= p.y + 8 ? p.y : H - 22;

      if (bottle.y + 28 >= surfaceY && bottle.vy > 0) {
        bottle.y = surfaceY - 28;
        const norm = Math.abs(Math.atan2(Math.sin(bottle.ang), Math.cos(bottle.ang)));
        const upright = norm < 0.48 || Math.abs(norm - Math.PI) < 0.34;
        const landedOnPlat = surfaceY === p.y;

        if (landedOnPlat && upright && rotAccum >= Math.PI * 1.45) {
          flipsDone += 1;
          streak += 1;
          score += 350 + (Math.abs(norm - Math.PI) < 0.34 ? 250 : 0);
          bottle.ang = Math.abs(norm - Math.PI) < 0.34 ? Math.PI : 0;
          bottle.vx = 0; bottle.vy = 0; bottle.vang = 0;
          state = "settle";
          settleT = 0.75;
          playBottleClink();
          splash(bottle.x, bottle.y - 10, 8);
          say(Math.abs(norm - Math.PI) < 0.34 ? "CAP LANDING!! 🔥" : "CLEAN FLIP!! +350");

          if (!sandbox && flipsDone >= cfg.targetFlips) {
            playWin();
            const stars = fails === 0 ? 3 : fails <= 2 ? 2 : 1;
            setTimeout(() => api.onWin({ stars, score, title: "Bottle Flip Master!" }), 550);
          }
        } else {
          // Hilarious fail tumble!
          fails += 1;
          streak = 0;
          playCartoonBonk(0.75);
          playWaterSplash();
          splash(bottle.x, bottle.y, 14);
          bottle.vy = -120;
          bottle.vx += (Math.random() - 0.5) * 140;
          bottle.vang = (Math.random() - 0.5) * 12;
          state = "settle";
          settleT = 0.9;
          say(cfg.fans.length && !landedOnPlat ? "காற்றில் பறந்துடுச்சு! 😂" : norm >= 0.48 ? "தப்பு சுழற்சி! தண்ணீர் சிந்திச்சு!" : "விளிம்பு ஆட்டம்!");
        }
      }
    } else if (state === "settle") {
      settleT -= cDt;
      bottle.vy += 600 * cDt;
      bottle.x += bottle.vx * cDt;
      bottle.y = Math.min(H - 50, bottle.y + bottle.vy * cDt);
      bottle.ang += bottle.vang * cDt;
      bottle.vx *= 0.92;
      bottle.vang *= 0.9;
      if (settleT <= 0 && (sandbox || flipsDone < cfg.targetFlips)) resetBottle();
    } else if (state === "ready" && cfg.moveAmp) {
      bottle.x = p.x;
      slosh *= 0.92;
    }

    drops.forEach((d) => { d.vy += 420 * cDt; d.x += d.vx * cDt; d.y += d.vy * cDt; d.life -= cDt * 1.4; });
    drops = drops.filter((d) => d.life > 0);
    if (msgT > 0) msgT = Math.max(0, msgT - cDt);

    if (performance.now() - lastHud > 100) { lastHud = performance.now(); updateBanner(); }
  }

  function render() {
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#E0F2FE");
    bg.addColorStop(1, "#F8FAFC");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Room floor
    ctx.fillStyle = "#CBD5E1";
    ctx.fillRect(0, H - 22, W, 22);

    // Spinning fans & wind streams
    for (const f of cfg.fans) {
      // Wind gusts
      ctx.strokeStyle = "rgba(56, 189, 248, 0.42)";
      ctx.lineWidth = 2.5;
      ctx.setLineDash([10, 12]);
      ctx.lineDashOffset = -clock * 160 * f.dir;
      for (const oy of [-18, 0, 18]) {
        ctx.beginPath();
        ctx.moveTo(f.x, f.y + oy);
        ctx.lineTo(f.x + f.dir * 260, f.y + oy);
        ctx.stroke();
      }
      ctx.setLineDash([]);

      // Fan housing & blades
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.fillStyle = "#0F172A";
      ctx.beginPath(); ctx.arc(0, 0, 22, 0, Math.PI * 2); ctx.fill();
      ctx.rotate(f.spin);
      ctx.fillStyle = "#38BDF8";
      for (let b = 0; b < 3; b++) {
        ctx.rotate((Math.PI * 2) / 3);
        ctx.beginPath(); ctx.ellipse(0, -11, 5, 11, 0, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = "#F8FAFC";
      ctx.beginPath(); ctx.arc(0, 0, 5, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // Target shelf / table
    const p = platPos();
    ctx.fillStyle = "#92400E";
    ctx.strokeStyle = "#78350F";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(p.x - p.w / 2, p.y, p.w, p.h, 5); ctx.fill(); ctx.stroke();

    // Bottle with visible sloshing water!
    if (bottle) {
      ctx.save();
      ctx.translate(bottle.x, bottle.y);
      ctx.rotate(bottle.ang);

      // Bottle silhouette clip for water
      ctx.beginPath();
      ctx.roundRect(-13, -18, 26, 46, 7);
      ctx.fillStyle = "rgba(226, 232, 240, 0.55)";
      ctx.fill();
      ctx.save();
      ctx.clip();
      ctx.fillStyle = "#0EA5E9";
      ctx.save();
      ctx.rotate(-bottle.ang * 0.6 + slosh);
      ctx.fillRect(-36, 4, 72, 42);
      ctx.restore();
      ctx.restore();

      // Outline & blue cap
      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(-13, -18, 26, 46, 7); ctx.stroke();
      ctx.fillStyle = "#1D4ED8";
      ctx.beginPath(); ctx.roundRect(-7, -28, 14, 11, 3); ctx.fill();
      // Label stripe
      ctx.fillStyle = "rgba(255,255,255,0.85)";
      ctx.fillRect(-12, -2, 24, 10);
      ctx.restore();
    }

    // Drag flick arrow
    if (state === "ready" && dragStart && dragCurr) {
      const dx = (dragCurr.x - dragStart.x);
      const dy = (dragCurr.y - dragStart.y);
      ctx.strokeStyle = "#2563EB";
      ctx.lineWidth = 3;
      ctx.setLineDash([5, 4]);
      ctx.beginPath(); ctx.moveTo(bottle.x, bottle.y); ctx.lineTo(bottle.x + dx * 0.7, bottle.y + dy * 0.7); ctx.stroke();
      ctx.setLineDash([]);
    }

    // Water splash droplets
    ctx.fillStyle = "#38BDF8";
    for (const d of drops) {
      ctx.globalAlpha = Math.max(0, d.life);
      ctx.beginPath(); ctx.arc(d.x, d.y, 3.2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;

    if (msgT > 0 && msg) {
      ctx.fillStyle = "rgba(15,23,42,0.86)";
      ctx.beginPath(); ctx.roundRect(42, 24, W - 84, 34, 12); ctx.fill();
      ctx.fillStyle = "#FDE047";
      ctx.font = "700 13px 'Noto Sans Tamil', Inter, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(msg, W / 2, 46);
    }
  }

  return {
    logicalWidth: W,
    logicalHeight: H,
    totalLevels: LEVELS.length,
    loadLevel,
    getHint: () => "Swipe UP against the fan wind (or tap FLIP IT!) to land your sloshing bottle upright on the shelf!",
    update,
    render,
    onPointerDown(x, y) { if (state === "ready") { dragStart = { x, y }; dragCurr = { x, y }; } },
    onPointerMove(x, y) { if (dragStart) dragCurr = { x, y }; },
    onPointerUp(x, y) {
      if (state === "ready" && dragStart) {
        const dx = (x - dragStart.x) * 2.2;
        const dy = Math.min(-280, (y - dragStart.y) * 3.8);
        if (Math.hypot(x - dragStart.x, y - dragStart.y) > 18) {
          flip(Math.max(-220, Math.min(220, dx)), Math.max(-560, dy), 9.2 + Math.abs(dy) * 0.004);
        }
      }
      dragStart = null; dragCurr = null;
    },
    destroy() {},
  };
}
