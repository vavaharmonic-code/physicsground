/* Hammer Climb (Getting Over It style) — Pivot a sledgehammer to climb rocky peaks! */
import { playAyyoFall, playHammerClang, playWin } from "../audio.js";

const W = 360;
const H = 460;

const FALL_QUOTES = [
  "ஐயோ போச்சே!! 😭", "திரும்ப முதல்ல இருந்து!", "சறுக்கிடுச்சே!!",
  "மலை 1 - நீ 0!", "பார்த்து ஏறுடா!", "முயற்சி போச்சு!",
];

function makeMountain(idx) {
  const ledges = [{ x: 180, y: 422, w: 320, h: 48 }];
  const steps = 6 + Math.floor(idx * 0.65);
  let cx = 180, cy = 350;
  for (let s = 0; s < steps; s++) {
    cx = s % 2 === 0 ? 96 + ((idx * 17 + s * 23) % 58) : 206 + ((idx * 13 + s * 19) % 62);
    const w = Math.max(66, 118 - idx * 2.5 - (s % 2) * 10);
    ledges.push({ x: cx, y: cy, w, h: 24, ice: idx >= 4 && s % 3 === 2 });
    cy -= 78 + (idx % 3) * 8;
  }
  return {
    name: [
      "First Boulder", "Steep Ledge", "Pot Trouble", "Slippery Rock", "Ice Shelf",
      "Twin Crags", "Narrow Peak", "Echo Cliff", "Hammer Ridge", "Overhang",
      "Frozen Wall", "Fall Valley", "Rage Summit", "Sky Spire", "Pot Master",
    ][idx],
    ledges,
    summitY: cy + 32,
    summitX: cx,
    theme: [
      { top: "#38BDF8", bot: "#E0F2FE", rock: "#475569", cap: "#64748B" },
      { top: "#FB923C", bot: "#FFEDD5", rock: "#57534E", cap: "#78716C" },
      { top: "#6366F1", bot: "#E0E7FF", rock: "#334155", cap: "#475569" },
    ][idx % 3],
  };
}

const LEVELS = Array.from({ length: 15 }, (_, i) => makeMountain(i));

export function createHammerClimbGame(ctx, api) {
  let levelIdx = 0;
  let sandbox = false;
  let cfg = LEVELS[0];
  let player = { x: 180, y: 382, vx: 0, vy: 0, r: 16 };
  let hammer = { ang: -0.9, len: 68, hx: 180, hy: 320 };
  let pointer = null;
  let camY = 0;
  let highestY = 382;
  let fallStartY = 382;
  let falling = false;
  let falls = 0;
  let slowMo = 0;
  let quote = "";
  let quoteT = 0;
  let sparks = [];
  let won = false;
  let lastHud = 0;

  function say(q) { quote = q; quoteT = 2.0; }

  function updateHammerHead() {
    hammer.hx = player.x + Math.cos(hammer.ang) * hammer.len;
    hammer.hy = player.y - 6 + Math.sin(hammer.ang) * hammer.len;
  }

  function loadLevel(idx, isSandbox = false) {
    sandbox = isSandbox;
    levelIdx = Math.max(0, Math.min(LEVELS.length - 1, idx));
    cfg = LEVELS[levelIdx];
    player = { x: 180, y: 380, vx: 0, vy: 0, r: 16 };
    hammer = { ang: -0.9, len: 68, hx: 180, hy: 318 };
    pointer = null;
    camY = 0;
    highestY = 380;
    fallStartY = 380;
    falling = false;
    falls = 0;
    slowMo = 0;
    quote = "";
    quoteT = 0;
    sparks = [];
    won = false;
    updateHammerHead();
    renderControls();
    updateBanner();
  }

  function renderControls() {
    api.setControls(`
      <button class="ctrl-btn" data-act="hop">SMALL HOP</button>
      <button class="ctrl-btn primary" data-act="reset">RESTART</button>
    `, (act) => {
      if (act === "hop" && Math.abs(player.vy) < 0.8) { player.vy = -6.2; playHammerClang(); }
      if (act === "reset") loadLevel(levelIdx, sandbox);
    });
  }

  function updateBanner() {
    const progress = Math.max(0, Math.min(100, Math.round(((380 - player.y) / (380 - cfg.summitY)) * 100)));
    api.setBanner(`
      <span><strong>${cfg.name}</strong> • ${progress}%</span>
      <span>Falls: ${falls}</span>
    `);
  }

  function rectHit(px, py, r, l) {
    const cx = Math.max(l.x - l.w / 2, Math.min(px, l.x + l.w / 2));
    const cy = Math.max(l.y - l.h / 2, Math.min(py, l.y + l.h / 2));
    const dx = px - cx, dy = py - cy;
    return { hit: dx * dx + dy * dy < r * r, cx, cy, dx, dy };
  }

  function update(dt) {
    const rawDt = Math.min(dt, 0.032);
    const scale = slowMo > 0 ? 0.42 : 1;
    if (slowMo > 0) slowMo = Math.max(0, slowMo - rawDt);
    const cDt = rawDt * scale;

    if (!won) {
      const prevHx = hammer.hx, prevHy = hammer.hy;
      if (pointer) {
        const targetAng = Math.atan2(pointer.y + camY - (player.y - 6), pointer.x - player.x);
        const diff = Math.atan2(Math.sin(targetAng - hammer.ang), Math.cos(targetAng - hammer.ang));
        hammer.ang += diff * Math.min(1, cDt * 18);
      }
      updateHammerHead();

      // Check hammer head pushing against ledges -> propels climber!
      let hooked = false;
      for (const l of cfg.ledges) {
        const col = rectHit(hammer.hx, hammer.hy, 11, l);
        if (col.hit) {
          hooked = true;
          const dvx = (hammer.hx - prevHx);
          const dvy = (hammer.hy - prevHy);
          const grip = l.ice ? 0.35 : 0.92;
          // Push body OPPOSITE to hammer swing velocity!
          player.vx += -dvx * 0.58 * grip;
          player.vy += -dvy * 0.72 * grip;
          // Keep head softly on top of rock
          if (Math.hypot(dvx, dvy) > 4.2) {
            playHammerClang();
            sparks.push({ x: col.cx, y: col.cy, vx: (Math.random() - 0.5) * 90, vy: -60 - Math.random() * 50, life: 0.45 });
          }
          break;
        }
      }

      // Gravity & motion
      player.vy += (hooked ? 6.5 : 15.8) * cDt;
      player.vx = Math.max(-9.5, Math.min(9.5, player.vx * 0.93));
      player.vy = Math.max(-11.5, Math.min(12, player.vy));
      player.x += player.vx * cDt * 48;
      player.y += player.vy * cDt * 48;
      player.x = Math.max(18, Math.min(W - 18, player.x));

      // Pot body collisions with ledges
      for (const l of cfg.ledges) {
        const col = rectHit(player.x, player.y, player.r, l);
        if (col.hit) {
          const dist = Math.hypot(col.dx, col.dy) || 1;
          const pen = player.r - dist;
          player.x += (col.dx / dist) * pen;
          player.y += (col.dy / dist) * pen;
          if (col.dy < -4 && player.vy > 0) {
            // Check dramatic big fall!
            if (falling && player.y - fallStartY > 95) {
              falls += 1;
              slowMo = 0.45;
              playAyyoFall();
              say(FALL_QUOTES[Math.floor(Math.random() * FALL_QUOTES.length)]);
            }
            falling = false;
            player.vy = 0;
            player.vx *= l.ice ? 0.96 : 0.72;
          } else if (col.dy > 4 && player.vy < 0) {
            player.vy = 0;
          }
        }
      }

      // Detect start of big fall
      if (player.vy > 4.2 && !falling) { falling = true; fallStartY = player.y; }
      if (player.y < highestY) highestY = player.y;

      updateHammerHead();

      // Summit win!
      if (!sandbox && Math.hypot(player.x - cfg.summitX, player.y - (cfg.summitY - 22)) < 42) {
        won = true;
        playWin();
        const stars = falls === 0 ? 3 : falls <= 2 ? 2 : 1;
        api.onWin({ stars, score: 1000 + stars * 300 - falls * 90, title: falls === 0 ? "அருமையான ஏற்றம்!" : `வெற்றி! (${falls} முறை விழுந்தீங்க!)` });
      }
    }

    const targetCam = Math.min(0, player.y - 290);
    camY += (targetCam - camY) * 0.1;

    sparks.forEach((s) => { s.x += s.vx * rawDt; s.y += s.vy * rawDt; s.life -= rawDt * 2; });
    sparks = sparks.filter((s) => s.life > 0);
    if (quoteT > 0) quoteT = Math.max(0, quoteT - rawDt);

    if (performance.now() - lastHud > 90) { lastHud = performance.now(); updateBanner(); }
  }

  function render() {
    const th = cfg.theme;
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, th.top);
    bg.addColorStop(1, th.bot);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.translate(0, -camY);

    // Mountain ledges
    for (const l of cfg.ledges) {
      ctx.fillStyle = l.ice ? "#BAE6FD" : th.rock;
      ctx.strokeStyle = "#0F172A";
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(l.x - l.w / 2, l.y - l.h / 2, l.w, l.h, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = l.ice ? "#FFFFFF" : th.cap;
      ctx.fillRect(l.x - l.w / 2 + 4, l.y - l.h / 2 + 2, l.w - 8, 5);
    }

    // Golden Summit Flag
    ctx.strokeStyle = "#0F172A";
    ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(cfg.summitX, cfg.summitY - 12); ctx.lineTo(cfg.summitX, cfg.summitY - 62); ctx.stroke();
    ctx.fillStyle = "#FACC15";
    ctx.beginPath(); ctx.moveTo(cfg.summitX, cfg.summitY - 62); ctx.lineTo(cfg.summitX + 34, cfg.summitY - 49); ctx.lineTo(cfg.summitX, cfg.summitY - 36); ctx.closePath(); ctx.fill();

    // Climber's Hammer
    ctx.strokeStyle = "#92400E";
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(player.x, player.y - 6); ctx.lineTo(hammer.hx, hammer.hy); ctx.stroke();
    ctx.save();
    ctx.translate(hammer.hx, hammer.hy);
    ctx.rotate(hammer.ang);
    ctx.fillStyle = "#334155";
    ctx.strokeStyle = "#0F172A";
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.roundRect(-7, -13, 14, 26, 3); ctx.fill(); ctx.stroke();
    ctx.restore();

    // Climber in pot!
    ctx.save();
    ctx.translate(player.x, player.y);
    // Head & torso
    ctx.fillStyle = "#FDE68A";
    ctx.strokeStyle = "#0F172A";
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(0, -18, 8.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#EF4444";
    ctx.fillRect(-7, -10, 14, 12);
    // Iron Cauldron Pot
    ctx.fillStyle = "#1E293B";
    ctx.beginPath(); ctx.arc(0, 2, 16, 0, Math.PI); ctx.fill(); ctx.stroke();
    ctx.fillRect(-16, -2, 32, 6);
    ctx.restore();

    // Sparks
    ctx.fillStyle = "#FDE047";
    for (const s of sparks) {
      ctx.globalAlpha = Math.max(0, s.life * 2);
      ctx.beginPath(); ctx.arc(s.x, s.y, 3, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.restore();

    // Big funny Tamil fall banner
    if (quoteT > 0 && quote) {
      ctx.save();
      ctx.fillStyle = "rgba(15, 23, 42, 0.9)";
      ctx.strokeStyle = "#F59E0B";
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.roundRect(22, 22, W - 44, 42, 14); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#FDE047";
      ctx.font = "700 14.5px 'Noto Sans Tamil', Inter, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(quote, W / 2, 48);
      ctx.restore();
    }
  }

  return {
    logicalWidth: W,
    logicalHeight: H,
    totalLevels: LEVELS.length,
    loadLevel,
    getHint: () => "Drag around the climber to swing the hammer, hook ledges above, and push DOWN to vault up! Don't fall!",
    update,
    render,
    onPointerDown(x, y) { pointer = { x, y }; },
    onPointerMove(x, y) { if (pointer) pointer = { x, y }; },
    onPointerUp() { pointer = null; },
    destroy() {},
  };
}
