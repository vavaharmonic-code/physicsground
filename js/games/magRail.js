/* MagLev Rail — Flip polarity mid-flight to ride N/S magnetic hyperloop rails & blast gates! */
import { playCoinPickup, playMagnetHazard, playMagnetToggle, playSwitchClick, playWin } from "../audio.js";

const W = 360;
const H = 460;
const TOP_RAIL_Y = 148;
const BOT_RAIL_Y = 318;
const POD_X = 86;

const LEVELS = Array.from({ length: 25 }, (_, i) => {
  const length = 1650 + i * 165;
  const speed = 152 + Math.min(130, i * 6);
  const gates = [];
  const blocks = [];
  const coins = [];

  const segments = 5 + Math.floor(i * 0.65);
  const gap = (length - 440) / segments;

  for (let s = 0; s < segments; s++) {
    const gx = 320 + s * gap;
    const lane = ((s + i) % 2 === 0) ? "top" : "bot";
    const altLane = lane === "top" ? "bot" : "top";
    const pol = ((s * 3 + i) % 2 === 0) ? "N" : "S";

    // Polarity gate on target lane (must match N/S to pass!)
    gates.push({
      x: gx,
      lane,
      y: lane === "top" ? TOP_RAIL_Y : BOT_RAIL_Y,
      pol,
      passed: false,
      hit: false,
    });

    // Red barrier hazard on the opposite lane on intermediate+ levels
    if (i >= 2 && s % 2 === 1) {
      blocks.push({
        x: gx,
        lane: altLane,
        y: altLane === "top" ? TOP_RAIL_Y : BOT_RAIL_Y,
        w: 22,
        h: 48,
      });
    }

    // Floating magnetic coins leading along the safe lane
    coins.push({
      x: gx - gap * 0.32,
      y: (lane === "top" ? TOP_RAIL_Y : BOT_RAIL_Y),
      got: false,
    });
    if (i >= 5 && s % 3 === 0) {
      coins.push({
        x: gx + gap * 0.25,
        y: (TOP_RAIL_Y + BOT_RAIL_Y) / 2,
        got: false,
      });
    }
  }

  return {
    name: [
      "First Levitation", "North Express", "Rail Switch", "Twin Gates", "Coil Run",
      "Hyperloop 1", "Polarity Jump", "Magnet Tunnel", "Spark Sprint", "Dual Flux",
      "Turbo Track", "Iron Rush", "Neon Switch", "Flux Express", "Gauss Rail",
      "Superconduct", "Polarity Storm", "Zero Friction", "Apex Hyperloop", "Magnet Wave",
      "Pulse Corridor", "Quantum Track", "Omega Rail", "Velocity Core", "MagLev Legend",
    ][i],
    length,
    speed,
    gates,
    blocks,
    coins,
  };
});

export function createMagRailGame(ctx, api) {
  let levelIdx = 0;
  let sandbox = false;
  let cfg = LEVELS[0];
  let dist = 0;
  let podLane = "bot"; // top | bot
  let podPol = "N";    // N (red) | S (blue)
  let podY = BOT_RAIL_Y;
  let podVy = 0;
  let shields = 3;
  let coinsGot = 0;
  let gatesCleared = 0;
  let boostT = 0;
  let hitFlash = 0;
  let won = false;
  let failed = false;
  let resetTimer = null;
  let clock = 0;
  let particles = [];
  let lastHud = 0;
  let msg = "";
  let msgT = 0;

  function say(t) { msg = t; msgT = 1.1; }

  function clearTimer() {
    if (resetTimer !== null) {
      clearTimeout(resetTimer);
      resetTimer = null;
    }
  }

  function spawnBurst(x, y, color, count = 10) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = 40 + Math.random() * 140;
      particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, color, life: 0.55 });
    }
  }

  function flipLane() {
    if (won || failed) return;
    podLane = podLane === "top" ? "bot" : "top";
    playSwitchClick();
    spawnBurst(POD_X, podY, "#38BDF8", 6);
  }

  function flipPolarity() {
    if (won || failed) return;
    podPol = podPol === "N" ? "S" : "N";
    playMagnetToggle(podPol);
    spawnBurst(POD_X, podY, podPol === "N" ? "#EF4444" : "#3B82F6", 9);
    renderControls();
  }

  function onKeyDown(e) {
    if (e.code === "ArrowUp" || e.code === "KeyW") { podLane = "top"; playSwitchClick(); e.preventDefault(); }
    if (e.code === "ArrowDown" || e.code === "KeyS") { podLane = "bot"; playSwitchClick(); e.preventDefault(); }
    if (e.code === "Space" || e.code === "KeyF") { flipPolarity(); e.preventDefault(); }
  }

  function loadLevel(idx, isSandbox = false) {
    clearTimer();
    sandbox = isSandbox;
    levelIdx = Math.max(0, Math.min(LEVELS.length - 1, idx));
    const src = LEVELS[levelIdx];
    cfg = {
      ...src,
      gates: src.gates.map((g) => ({ ...g, passed: false, hit: false })),
      blocks: src.blocks.map((b) => ({ ...b })),
      coins: src.coins.map((c) => ({ ...c, got: false })),
    };
    dist = 0;
    podLane = "bot";
    podPol = "N";
    podY = BOT_RAIL_Y;
    podVy = 0;
    shields = 3;
    coinsGot = 0;
    gatesCleared = 0;
    boostT = 0;
    hitFlash = 0;
    won = false;
    failed = false;
    particles = [];
    msg = "";
    msgT = 0;
    window.addEventListener("keydown", onKeyDown);
    renderControls();
    updateBanner();
  }

  function renderControls() {
    api.setControls(`
      <button class="ctrl-btn primary" data-act="lane">↕ SWITCH RAIL</button>
      <button class="ctrl-btn ${podPol === "N" ? "danger" : "active"}" data-act="pol">POLARITY: ${podPol}</button>
      <button class="ctrl-btn" data-act="reset">RETRY</button>
    `, (act) => {
      if (act === "lane") flipLane();
      if (act === "pol") flipPolarity();
      if (act === "reset") loadLevel(levelIdx, sandbox);
    });
  }

  function updateBanner() {
    const pct = Math.max(0, Math.min(100, Math.round((dist / cfg.length) * 100)));
    api.setBanner(`
      <span><strong>${cfg.name}</strong> • ${pct}% • 🪙${coinsGot}</span>
      <span>Shield: ${"❤".repeat(Math.max(0, shields))}</span>
    `);
  }

  function damage(reason) {
    if (sandbox) return;
    shields -= 1;
    hitFlash = 0.65;
    playMagnetHazard();
    spawnBurst(POD_X, podY, "#F87171", 16);
    say(reason);
    if (shields <= 0) {
      failed = true;
      api.onLose({ message: "Shields depleted! Match N/S gates & switch rails early." });
      clearTimer();
      resetTimer = setTimeout(() => { if (failed) loadLevel(levelIdx, sandbox); }, 1050);
    }
  }

  function update(dt) {
    const cDt = Math.min(dt, 0.032);
    clock += cDt;

    if (!won && !failed) {
      const spd = cfg.speed + (boostT > 0 ? 85 : 0);
      if (boostT > 0) boostT = Math.max(0, boostT - cDt);
      if (hitFlash > 0) hitFlash = Math.max(0, hitFlash - cDt);
      dist += spd * cDt;

      // Magnetic spring pull onto target rail
      const targetY = podLane === "top" ? TOP_RAIL_Y : BOT_RAIL_Y;
      const spring = (targetY - podY) * 115;
      podVy = (podVy + spring * cDt) * 0.78;
      podY += podVy * cDt;

      // Trail sparks
      if (Math.random() < 0.55) {
        particles.push({
          x: POD_X - 18,
          y: podY + (Math.random() - 0.5) * 10,
          vx: -90 - Math.random() * 50,
          vy: (Math.random() - 0.5) * 18,
          color: podPol === "N" ? "#F87171" : "#60A5FA",
          life: 0.28,
        });
      }

      // Coins
      for (const c of cfg.coins) {
        if (c.got) continue;
        const sx = c.x - dist + POD_X;
        if (Math.hypot(sx - POD_X, c.y - podY) < 28) {
          c.got = true;
          coinsGot += 1;
          playCoinPickup();
          spawnBurst(sx, c.y, "#FACC15", 8);
        }
      }

      // Polarity Gates
      for (const g of cfg.gates) {
        if (g.passed || g.hit) continue;
        const sx = g.x - dist + POD_X;
        if (Math.abs(sx - POD_X) < 18 && Math.abs(g.y - podY) < 34) {
          if (podPol === g.pol) {
            g.passed = true;
            gatesCleared += 1;
            boostT = 0.55;
            playCoinPickup();
            spawnBurst(sx, g.y, "#4ADE80", 14);
            say("சூப்பர் வேகம்!");
          } else {
            g.hit = true;
            damage("துருவம் தப்பு!");
          }
        }
      }

      // Hazard barriers
      for (const b of cfg.blocks) {
        const sx = b.x - dist + POD_X;
        if (Math.abs(sx - POD_X) < b.w / 2 + 16 && Math.abs(b.y - podY) < b.h / 2 + 12) {
          b.x = -9999; // consume once
          damage("தடுப்பு மோதல்!");
        }
      }

      if (!sandbox && dist >= cfg.length) {
        won = true;
        playWin();
        const stars = shields === 3 ? 3 : shields === 2 ? 2 : 1;
        const score = 700 + shields * 250 + coinsGot * 80 + gatesCleared * 60 + levelIdx * 40;
        api.onWin({ stars, score, title: "சூப்பர் பயணம்!" });
      }
    }

    particles.forEach((p) => { p.x += p.vx * cDt; p.y += p.vy * cDt; p.life -= cDt * 1.8; });
    particles = particles.filter((p) => p.life > 0);
    if (msgT > 0) msgT = Math.max(0, msgT - cDt);

    if (performance.now() - lastHud > 90) { lastHud = performance.now(); updateBanner(); }
  }

  function render() {
    // Deep cyber-sky gradient
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#050B1A");
    bg.addColorStop(0.5, "#0F1E3A");
    bg.addColorStop(1, "#071021");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Parallax speed lines
    ctx.strokeStyle = "rgba(56, 189, 248, 0.08)";
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 8; i++) {
      const ly = 45 + i * 52;
      const ox = -((dist * (0.4 + (i % 3) * 0.15)) % 90);
      for (let x = ox; x < W; x += 90) {
        ctx.beginPath(); ctx.moveTo(x, ly); ctx.lineTo(x + 38, ly); ctx.stroke();
      }
    }

    // Draw Dual Hyperloop MagLev Rails
    for (const ry of [TOP_RAIL_Y, BOT_RAIL_Y]) {
      ctx.fillStyle = "#1E293B";
      ctx.fillRect(0, ry + 16, W, 8);
      ctx.strokeStyle = "#38BDF8";
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, ry + 16); ctx.lineTo(W, ry + 16); ctx.stroke();

      // Animated induction coils along rail
      const ox = -(dist % 42);
      ctx.fillStyle = "#0EA5E9";
      for (let x = ox; x < W; x += 42) {
        ctx.fillRect(x, ry + 18, 16, 4);
      }
    }

    // Finish Dock
    const finishX = cfg.length - dist + POD_X;
    if (finishX < W + 80) {
      ctx.fillStyle = "rgba(16, 185, 129, 0.25)";
      ctx.fillRect(finishX, 90, 48, H - 170);
      ctx.strokeStyle = "#4ADE80";
      ctx.lineWidth = 3;
      ctx.strokeRect(finishX, 90, 48, H - 170);
      ctx.fillStyle = "#A7F3D0";
      ctx.font = "800 10px Inter, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("DOCK", finishX + 24, 114);
    }

    // Coins
    for (const c of cfg.coins) {
      if (c.got) continue;
      const sx = c.x - dist + POD_X;
      if (sx < -20 || sx > W + 20) continue;
      ctx.fillStyle = "#FACC15";
      ctx.strokeStyle = "#FEF08A";
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(sx, c.y + Math.sin(clock * 6 + c.x) * 3, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }

    // Polarity Gates
    for (const g of cfg.gates) {
      const sx = g.x - dist + POD_X;
      if (sx < -30 || sx > W + 30) continue;
      const isN = g.pol === "N";
      ctx.globalAlpha = g.passed ? 0.3 : 1;
      ctx.fillStyle = isN ? "rgba(239, 68, 68, 0.28)" : "rgba(59, 130, 246, 0.28)";
      ctx.strokeStyle = isN ? "#EF4444" : "#3B82F6";
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(sx - 13, g.y - 34, 26, 68, 10); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#FFFFFF";
      ctx.font = "800 14px Inter, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(g.pol, sx, g.y + 5);
      ctx.globalAlpha = 1;
    }

    // Hazard Barriers
    for (const b of cfg.blocks) {
      const sx = b.x - dist + POD_X;
      if (sx < -30 || sx > W + 30) continue;
      ctx.fillStyle = "#F97316";
      ctx.strokeStyle = "#FFF7ED";
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(sx - b.w / 2, b.y - b.h / 2, b.w, b.h, 5); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#0F172A";
      ctx.font = "800 13px Inter, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("✕", sx, b.y + 5);
    }

    // Particles
    for (const p of particles) {
      ctx.globalAlpha = Math.max(0, p.life * 1.8);
      ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(p.x, p.y, 3.2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Hovering MagLev Pod
    ctx.save();
    ctx.translate(POD_X, podY);
    const col = podPol === "N" ? "#EF4444" : "#2563EB";
    const glow = boostT > 0 ? "#4ADE80" : col;
    ctx.shadowColor = glow;
    ctx.shadowBlur = boostT > 0 ? 18 : 12;
    ctx.fillStyle = col;
    ctx.strokeStyle = "#FFFFFF";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(-22, -14, 44, 28, 12);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Sleek cockpit window
    ctx.fillStyle = "#E0F2FE";
    ctx.beginPath(); ctx.roundRect(4, -8, 12, 16, 4); ctx.fill();

    // Polarity Badge
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "800 13px Inter, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(podPol, -7, 5);
    ctx.restore();

    // Magnetic cushion lines below pod
    const railY = podLane === "top" ? TOP_RAIL_Y + 16 : BOT_RAIL_Y + 16;
    ctx.strokeStyle = "rgba(56, 189, 248, 0.5)";
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 4]);
    ctx.beginPath(); ctx.moveTo(POD_X - 10, podY + 15); ctx.lineTo(POD_X - 10, railY); ctx.moveTo(POD_X + 10, podY + 15); ctx.lineTo(POD_X + 10, railY); ctx.stroke();
    ctx.setLineDash([]);

    // Hint chips on canvas top
    ctx.fillStyle = "rgba(15, 23, 42, 0.72)";
    ctx.beginPath(); ctx.roundRect(38, 22, W - 76, 26, 13); ctx.fill();
    ctx.fillStyle = "#E2E8F0";
    ctx.font = "700 10.5px Inter, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Tap top/bottom to switch rail • Match gate N/S!", W / 2, 39);

    if (hitFlash > 0) {
      ctx.fillStyle = `rgba(239, 68, 68, ${hitFlash * 0.35})`;
      ctx.fillRect(0, 0, W, H);
    }

    if (msgT > 0 && msg) {
      ctx.fillStyle = "rgba(15,23,42,0.9)";
      ctx.beginPath(); ctx.roundRect(72, H - 62, W - 144, 34, 12); ctx.fill();
      ctx.fillStyle = "#FDE047";
      ctx.font = "700 13px 'Noto Sans Tamil', Inter, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(msg, W / 2, H - 40);
    }
  }

  return {
    logicalWidth: W,
    logicalHeight: H,
    totalLevels: LEVELS.length,
    loadLevel,
    getHint: () => "Tap the upper or lower half to hop rails! Tap POLARITY (or Space) to match each gate's N (Red) or S (Blue) sign.",
    update,
    render,
    onPointerDown(_x, y) {
      if (won || failed) return;
      if (y < H / 2) podLane = "top";
      else podLane = "bot";
      playSwitchClick();
      spawnBurst(POD_X, podY, "#38BDF8", 6);
    },
    onPointerMove() {},
    onPointerUp() {},
    destroy() {
      clearTimer();
      window.removeEventListener("keydown", onKeyDown);
    },
  };
}
