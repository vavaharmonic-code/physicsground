/* Gravity Flip Run — Fast-paced gravity-inversion corridor runner with coyote time, input buffering & endless sandbox */
import { playCoinPickup, playGravFlip, playSlowMoBoom, playWin } from "../audio.js";

const W = 360;
const H = 460;
const CEIL_Y = 74;
const FLOOR_Y = 386;
const BEST_KEY = "physics_ground_gravrun_best_v1";

const LEVELS = Array.from({ length: 15 }, (_, i) => ({
  name: [
    "Neon Corridor", "Ceiling Shift", "Core Sprint", "Drone Alley", "Flip Rush",
    "Twin Spikes", "Laser Track", "Hyper Speed", "Pulse Run", "Invert Pro",
    "Cyber Tube", "Double Drone", "Zero-G Dash", "Overdrive", "Gravity King",
  ][i],
  targetDist: 550 + i * 180,
  baseSpeed: 215 + i * 14,
  movingRate: Math.min(0.65, i * 0.055),
}));

export function createGravityFlipRunGame(ctx, api) {
  let levelIdx = 0;
  let sandbox = false; // Sandbox = Endless Mode!
  let cfg = LEVELS[0];

  let player = { x: 86, y: FLOOR_Y - 16, vy: 0, grav: 1, grounded: true, size: 24, squash: 1 };
  let coyoteTimer = 0;
  let flipBuffer = 0;
  let speed = 220;
  let dist = 0;
  let cores = 0;
  let bestEndless = 0;
  let obstacles = [];
  let pickups = [];
  let trails = [];
  let shake = 0;
  let spawnTimer = 0;
  let dead = false;
  let won = false;
  let clock = 0;
  let lastHud = 0;

  try { bestEndless = Number(localStorage.getItem(BEST_KEY) || 0); } catch {}

  function bindKeys() { window.addEventListener("keydown", onKeyDown); }
  function unbindKeys() { window.removeEventListener("keydown", onKeyDown); }
  function onKeyDown(e) {
    if (e.code === "Space" || e.code === "ArrowUp" || e.code === "ArrowDown" || e.code === "KeyW" || e.code === "KeyS") {
      e.preventDefault();
      queueFlip();
    }
  }

  function queueFlip() {
    if (dead || won) {
      if (dead) loadLevel(levelIdx, sandbox);
      return;
    }
    flipBuffer = 0.14; // generous 140ms input buffer!
  }

  function doFlip() {
    player.grav *= -1;
    player.grounded = false;
    coyoteTimer = 0;
    flipBuffer = 0;
    player.vy = player.grav * 220;
    player.squash = 0.62;
    playGravFlip(player.grav);
  }

  function loadLevel(idx, isSandbox = false) {
    sandbox = isSandbox;
    levelIdx = Math.max(0, Math.min(LEVELS.length - 1, idx));
    cfg = LEVELS[levelIdx];
    player = { x: 86, y: FLOOR_Y - 14, vy: 0, grav: 1, grounded: true, size: 24, squash: 1 };
    coyoteTimer = 0;
    flipBuffer = 0;
    speed = cfg.baseSpeed;
    dist = 0;
    cores = 0;
    obstacles = [];
    pickups = [];
    trails = [];
    shake = 0;
    spawnTimer = 0.7;
    dead = false;
    won = false;
    clock = 0;

    bindKeys();
    renderControls();
    updateBanner();
  }

  function renderControls() {
    api.setControls(`
      <button class="ctrl-btn primary" data-act="flip" style="min-width:168px;height:42px;font-size:13.5px;">⇅ FLIP GRAVITY (SPACE)</button>
      <button class="ctrl-btn" data-act="reset">RETRY</button>
    `, (act) => {
      if (act === "flip") queueFlip();
      if (act === "reset") loadLevel(levelIdx, sandbox);
    });
  }

  function updateBanner() {
    const m = Math.floor(dist / 10);
    const goal = Math.floor(cfg.targetDist / 10);
    api.setBanner(
      sandbox
        ? `<span><strong>ENDLESS</strong> • ${m}m • Cores: ${cores}</span><span>Best: ${bestEndless}m</span>`
        : `<span><strong>${cfg.name}</strong> • ${m}/${goal}m</span><span>Cores: ${cores}</span>`
    );
  }

  function spawnObstacle() {
    const onFloor = Math.random() < 0.5;
    const isMover = Math.random() < cfg.movingRate;
    const h = isMover ? 30 : 38 + Math.random() * 28;
    const w = isMover ? 26 : 24 + Math.random() * 14;
    if (isMover) {
      obstacles.push({
        kind: "drone",
        x: W + 40,
        y: (CEIL_Y + FLOOR_Y) / 2,
        w, h,
        baseY: (CEIL_Y + FLOOR_Y) / 2,
        phase: Math.random() * 6,
      });
    } else {
      obstacles.push({
        kind: "spike",
        onFloor,
        x: W + 40,
        y: onFloor ? FLOOR_Y - h / 2 : CEIL_Y + h / 2,
        w, h,
      });
    }
    // Spawn energy core arc on the safe lane
    const safeY = onFloor ? CEIL_Y + 46 : FLOOR_Y - 46;
    for (let k = 0; k < 2; k++) {
      pickups.push({ x: W + 42 + k * 34, y: safeY + (Math.random() - 0.5) * 18, collected: false });
    }
  }

  function update(dt) {
    const cDt = Math.min(dt, 0.032);
    clock += cDt;
    if (shake > 0) shake = Math.max(0, shake - cDt * 24);

    if (dead || won) return;

    // Input buffering + coyote time!
    if (coyoteTimer > 0) coyoteTimer = Math.max(0, coyoteTimer - cDt);
    if (flipBuffer > 0) {
      flipBuffer = Math.max(0, flipBuffer - cDt);
      if (player.grounded || coyoteTimer > 0) doFlip();
    }

    speed = Math.min(460, speed + cDt * (sandbox ? 6.5 : 4.2));
    dist += speed * cDt * 0.35;

    // Vertical gravity flip motion
    const wasGrounded = player.grounded;
    player.vy += player.grav * 2100 * cDt;
    player.y += player.vy * cDt;
    player.squash += (1 - player.squash) * Math.min(1, cDt * 12);

    const half = player.size / 2;
    if (player.y >= FLOOR_Y - half) {
      player.y = FLOOR_Y - half;
      player.vy = 0;
      player.grounded = true;
      coyoteTimer = 0.09;
    } else if (player.y <= CEIL_Y + half) {
      player.y = CEIL_Y + half;
      player.vy = 0;
      player.grounded = true;
      coyoteTimer = 0.09;
    } else {
      player.grounded = false;
      if (wasGrounded) coyoteTimer = 0.09;
    }

    // Spawn corridor hazards
    spawnTimer -= cDt;
    if (spawnTimer <= 0) {
      spawnObstacle();
      spawnTimer = Math.max(0.62, 1.35 - (speed - 200) * 0.0028);
    }

    // Move & collide obstacles
    for (const o of obstacles) {
      o.x -= speed * cDt;
      if (o.kind === "drone") {
        o.y = o.baseY + Math.sin(clock * 4.2 + o.phase) * 96;
      }
      if (
        Math.abs(player.x - o.x) < half + o.w / 2 - 5 &&
        Math.abs(player.y - o.y) < half + o.h / 2 - 5
      ) {
        dead = true;
        shake = 10;
        playSlowMoBoom();
        const m = Math.floor(dist / 10);
        if (sandbox && m > bestEndless) {
          bestEndless = m;
          try { localStorage.setItem(BEST_KEY, String(bestEndless)); } catch {}
        }
        api.onLose({ message: `Crashed at ${m}m! Tap FLIP or screen to restart instantly.` });
        return;
      }
    }
    obstacles = obstacles.filter((o) => o.x > -60);

    // Energy cores
    for (const p of pickups) {
      p.x -= speed * cDt;
      if (!p.collected && Math.hypot(player.x - p.x, player.y - p.y) < 24) {
        p.collected = true;
        cores += 1;
        playCoinPickup();
      }
    }
    pickups = pickups.filter((p) => p.x > -30 && !p.collected);

    // Runner trail
    trails.push({ x: player.x, y: player.y, life: 0.32 });
    trails.forEach((t) => { t.x -= speed * cDt; t.life -= cDt; });
    trails = trails.filter((t) => t.life > 0);

    // Stage clear
    if (!sandbox && dist >= cfg.targetDist) {
      won = true;
      const m = Math.floor(dist / 10);
      if (m > bestEndless) {
        bestEndless = m;
        try { localStorage.setItem(BEST_KEY, String(bestEndless)); } catch {}
      }
      playWin();
      const stars = cores >= 10 ? 3 : cores >= 5 ? 2 : 1;
      api.onWin({ stars, score: Math.round(600 + cores * 75 + levelIdx * 80), title: "Corridor Cleared!" });
    }

    if (performance.now() - lastHud > 80) { lastHud = performance.now(); updateBanner(); }
  }

  function render() {
    ctx.save();
    if (shake > 0) ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);

    // Cyber corridor backdrop
    ctx.fillStyle = "#0A0F1F";
    ctx.fillRect(0, 0, W, H);
    const speedOff = (clock * speed) % 48;
    ctx.strokeStyle = "rgba(56, 189, 248, 0.14)";
    ctx.lineWidth = 1.5;
    for (let x = -speedOff; x < W; x += 48) {
      ctx.beginPath(); ctx.moveTo(x, CEIL_Y); ctx.lineTo(x - 16, FLOOR_Y); ctx.stroke();
    }

    // Ceiling & floor rails
    const railG = ctx.createLinearGradient(0, 0, W, 0);
    railG.addColorStop(0, "#2563EB");
    railG.addColorStop(0.5, "#38BDF8");
    railG.addColorStop(1, "#6366F1");
    ctx.fillStyle = "#1E293B";
    ctx.fillRect(0, 0, W, CEIL_Y);
    ctx.fillRect(0, FLOOR_Y, W, H - FLOOR_Y);
    ctx.fillStyle = railG;
    ctx.fillRect(0, CEIL_Y - 5, W, 5);
    ctx.fillRect(0, FLOOR_Y, W, 5);

    // Progress bar inside ceiling header
    if (!sandbox) {
      const pct = Math.min(1, dist / cfg.targetDist);
      ctx.fillStyle = "rgba(255,255,255,0.16)";
      ctx.beginPath(); ctx.roundRect(24, 32, W - 48, 10, 5); ctx.fill();
      ctx.fillStyle = "#38BDF8";
      ctx.beginPath(); ctx.roundRect(24, 32, (W - 48) * pct, 10, 5); ctx.fill();
    }

    // Obstacles
    for (const o of obstacles) {
      if (o.kind === "drone") {
        ctx.fillStyle = "#F43F5E";
        ctx.strokeStyle = "#FECDD3";
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(o.x, o.y, o.w / 2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#FFFFFF";
        ctx.beginPath(); ctx.arc(o.x - 3, o.y, 3.5, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.fillStyle = "#EF4444";
        ctx.strokeStyle = "#FCA5A5";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        if (o.onFloor) {
          ctx.moveTo(o.x - o.w / 2, FLOOR_Y);
          ctx.lineTo(o.x, FLOOR_Y - o.h);
          ctx.lineTo(o.x + o.w / 2, FLOOR_Y);
        } else {
          ctx.moveTo(o.x - o.w / 2, CEIL_Y);
          ctx.lineTo(o.x, CEIL_Y + o.h);
          ctx.lineTo(o.x + o.w / 2, CEIL_Y);
        }
        ctx.closePath();
        ctx.fill(); ctx.stroke();
      }
    }

    // Collectible Energy Cores
    for (const p of pickups) {
      const pulse = 7 + Math.sin(clock * 8 + p.x) * 1.6;
      ctx.fillStyle = "#FACC15";
      ctx.shadowColor = "#FACC15";
      ctx.shadowBlur = 10;
      ctx.beginPath(); ctx.arc(p.x, p.y, pulse, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = "#FFFBEB";
      ctx.beginPath(); ctx.arc(p.x - 2, p.y - 2, 2.5, 0, Math.PI * 2); ctx.fill();
    }

    // Runner trail
    for (const t of trails) {
      ctx.fillStyle = `rgba(56, 189, 248, ${t.life * 1.6})`;
      ctx.beginPath(); ctx.roundRect(t.x - 7, t.y - 7, 14, 14, 4); ctx.fill();
    }

    // Player Cube Runner
    ctx.save();
    ctx.translate(player.x, player.y);
    ctx.scale(2 - player.squash, player.squash);
    ctx.fillStyle = "#38BDF8";
    ctx.strokeStyle = "#FFFFFF";
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.roundRect(-12, -12, 24, 24, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#0F172A";
    ctx.fillRect(3, player.grav > 0 ? -5 : 1, 5, 5);
    ctx.restore();

    if (dead) {
      ctx.fillStyle = "rgba(15, 23, 42, 0.72)";
      ctx.fillRect(0, CEIL_Y, W, FLOOR_Y - CEIL_Y);
      ctx.fillStyle = "#F87171";
      ctx.font = "800 22px Inter, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("CRASHED!", W / 2, H / 2 - 8);
      ctx.fillStyle = "#FFFFFF";
      ctx.font = "700 13px Inter, sans-serif";
      ctx.fillText("Tap anywhere or press SPACE to retry", W / 2, H / 2 + 18);
    }
    ctx.restore();
  }

  return {
    logicalWidth: W,
    logicalHeight: H,
    totalLevels: LEVELS.length,
    loadLevel,
    getHint: () => "Tap anywhere or press Spacebar to flip gravity between floor & ceiling! Collect yellow Energy Cores!",
    update,
    render,
    onPointerDown() { queueFlip(); },
    onPointerMove() {},
    onPointerUp() {},
    destroy: unbindKeys,
  };
}
