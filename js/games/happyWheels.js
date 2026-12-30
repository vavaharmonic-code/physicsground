/* Wheel Chaos (Happy Wheels style) — Cycle, Wheelchair & Segway obstacle comedy! */
import { playCartoonBonk, playPopDetach, playSlowMoBoom, playWin } from "../audio.js";

const W = 360;
const H = 460;

const RIDES = {
  cycle: { name: "Cycle", wheelR: 13, wb: 22, accel: 0.24, maxSpd: 6.2, jump: 6.6, color: "#16A34A" },
  chair: { name: "Wheelchair", wheelR: 15, wb: 17, accel: 0.28, maxSpd: 5.8, jump: 5.8, color: "#2563EB" },
  segway: { name: "Segway", wheelR: 12, wb: 0, accel: 0.34, maxSpd: 6.9, jump: 7.2, color: "#EA580C" },
};

const LEVELS = Array.from({ length: 15 }, (_, i) => ({
  name: [
    "Park Path", "Spike Alley", "Saw Blade Run", "Seesaw Jump", "Gap Express",
    "Wheelie Cliff", "Twin Saws", "Turbo Ramp", "Bumper Chaos", "Harbor Run",
    "Spike Canyon", "Spinner Gauntlet", "Double Gap", "Mega Hazard", "Chaos Master",
  ][i],
  length: 1450 + i * 115,
  hazards: 4 + Math.floor(i * 0.8),
  gaps: i >= 2 ? 1 + (i % 3) : 0,
  theme: [
    { top: "#BAE6FD", bot: "#DCFCE7", ground: "#15803D", turf: "#22C55E" },
    { top: "#FED7AA", bot: "#FFEDD5", ground: "#7C2D12", turf: "#F97316" },
    { top: "#C7D2FE", bot: "#F1F5F9", ground: "#334155", turf: "#64748B" },
  ][i % 3],
}));

export function createHappyWheelsGame(ctx, api) {
  let levelIdx = 0;
  let sandbox = false;
  let cfg = LEVELS[0];
  let rideKey = "cycle";
  let input = { gas: false, brake: false, jump: false };

  let rider = { x: 80, y: 290, vx: 0, vy: 0, ang: 0, vang: 0, grounded: true, wheelRot: 0 };
  let obstacles = [];
  let detached = [];
  let sparks = [];
  let camX = 0;
  let slowMo = 0;
  let won = false;
  let dead = false;
  let partsLost = 0;
  let elapsed = 0;
  let comment = "";
  let commentT = 0;
  let lastHud = 0;

  function say(t) { comment = t; commentT = 1.4; }

  function bindKeys() {
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
  }
  function unbindKeys() {
    window.removeEventListener("keydown", onKeyDown);
    window.removeEventListener("keyup", onKeyUp);
  }
  function onKeyDown(e) {
    if (e.code === "ArrowRight" || e.code === "KeyD") { input.gas = true; e.preventDefault(); }
    if (e.code === "ArrowLeft" || e.code === "KeyA") { input.brake = true; e.preventDefault(); }
    if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") { doJump(); e.preventDefault(); }
  }
  function onKeyUp(e) {
    if (e.code === "ArrowRight" || e.code === "KeyD") input.gas = false;
    if (e.code === "ArrowLeft" || e.code === "KeyA") input.brake = false;
  }

  function doJump() {
    if (dead || won) return;
    const r = RIDES[rideKey];
    if (rider.grounded) {
      rider.vy = -r.jump;
      rider.grounded = false;
      playCartoonBonk(0.4);
    }
  }

  function popPart(label, color) {
    partsLost += 1;
    playPopDetach();
    detached.push({
      x: rider.x + (Math.random() - 0.5) * 18,
      y: rider.y - 16,
      vx: rider.vx * 0.4 + (Math.random() - 0.5) * 7,
      vy: -5.5 - Math.random() * 4,
      ang: Math.random() * 6,
      vang: (Math.random() - 0.5) * 0.4,
      label,
      color,
    });
    for (let i = 0; i < 8; i++) {
      const a = Math.random() * Math.PI * 2;
      sparks.push({ x: rider.x, y: rider.y - 10, vx: Math.cos(a) * 110, vy: Math.sin(a) * 110, life: 0.6, color: "#FDE047" });
    }
  }

  function groundY(x) {
    for (const o of obstacles) {
      if (o.kind === "gap" && x > o.x && x < o.x + o.w) return 999;
    }
    return 336 + Math.sin(x * 0.008) * 16 + Math.cos(x * 0.003) * 10;
  }

  function loadLevel(idx, isSandbox = false) {
    sandbox = isSandbox;
    levelIdx = Math.max(0, Math.min(LEVELS.length - 1, idx));
    cfg = LEVELS[levelIdx];
    input = { gas: false, brake: false, jump: false };
    rider = { x: 80, y: 290, vx: 0, vy: 0, ang: 0, vang: 0, grounded: true, wheelRot: 0 };
    detached = [];
    sparks = [];
    obstacles = [];
    camX = 0;
    slowMo = 0;
    won = false;
    dead = false;
    partsLost = 0;
    elapsed = 0;
    comment = "";
    commentT = 0;

    // Build comedic obstacle course
    const spacing = (cfg.length - 360) / cfg.hazards;
    for (let i = 0; i < cfg.hazards; i++) {
      const x = 280 + i * spacing;
      const roll = (i + levelIdx) % 4;
      if (roll === 0) obstacles.push({ kind: "spikes", x, y: groundY(x), w: 42, h: 18 });
      else if (roll === 1) obstacles.push({ kind: "saw", x, y: groundY(x) - 18, r: 22, spin: 0 });
      else if (roll === 2) obstacles.push({ kind: "ramp", x, y: groundY(x), w: 68, h: 32 });
      else obstacles.push({ kind: "gap", x, w: 86 });
    }

    bindKeys();
    renderControls();
    updateBanner();
  }

  function renderControls() {
    api.setControls(`
      <button class="ctrl-btn ${rideKey === "cycle" ? "active" : ""}" data-ride="cycle">Cycle</button>
      <button class="ctrl-btn ${rideKey === "chair" ? "active" : ""}" data-ride="chair">Chair</button>
      <button class="ctrl-btn ${rideKey === "segway" ? "active" : ""}" data-ride="segway">Segway</button>
      <button class="ctrl-btn hold-btn" data-hold="brake">◀ LEAN</button>
      <button class="ctrl-btn danger hold-btn" data-hold="jump">JUMP</button>
      <button class="ctrl-btn primary hold-btn" data-hold="gas">GAS ▶</button>
    `, () => {});
    const wrap = document.getElementById("gameControls");
    if (!wrap) return;
    wrap.querySelectorAll("button[data-ride]").forEach((b) => {
      b.addEventListener("click", () => {
        rideKey = b.dataset.ride;
        renderControls();
      });
    });
    wrap.querySelectorAll("button[data-hold]").forEach((btn) => {
      const k = btn.dataset.hold;
      const start = (e) => {
        e.preventDefault();
        if (k === "jump") doJump();
        else input[k] = true;
        btn.classList.add("active");
      };
      const stop = () => { if (k !== "jump") input[k] = false; btn.classList.remove("active"); };
      btn.addEventListener("pointerdown", start);
      btn.addEventListener("pointerup", stop);
      btn.addEventListener("pointerleave", stop);
      btn.addEventListener("pointercancel", stop);
    });
  }

  function updateBanner() {
    const pct = Math.max(0, Math.min(100, Math.round((rider.x / cfg.length) * 100)));
    api.setBanner(`
      <span><strong>${RIDES[rideKey].name}</strong> • ${pct}%</span>
      <span>Parts Lost: ${partsLost}</span>
    `);
  }

  function update(dt) {
    const rawDt = Math.min(dt, 0.032);
    const scale = slowMo > 0 ? 0.3 : 1;
    if (slowMo > 0) slowMo = Math.max(0, slowMo - rawDt);
    const cDt = rawDt * scale;
    elapsed += cDt;

    const r = RIDES[rideKey];

    if (!won && !dead) {
      if (input.gas) {
        rider.vx = Math.min(r.maxSpd, rider.vx + r.accel * cDt * 60 * 0.45);
        if (!rider.grounded) rider.vang += 0.012;
      } else if (input.brake) {
        rider.vx = Math.max(-2.6, rider.vx - r.accel * cDt * 60 * 0.45);
        if (!rider.grounded) rider.vang -= 0.012;
      } else if (rider.grounded) {
        rider.vx *= 0.96;
      }

      rider.vy += 15.5 * cDt;
      rider.x += rider.vx * cDt * 60;
      rider.y += rider.vy * cDt * 60 * 0.52;
      rider.x = Math.max(24, rider.x);
      rider.wheelRot += rider.vx * cDt * 4.5;

      // Ground & ramp collision
      let gy = groundY(rider.x);
      for (const o of obstacles) {
        if (o.kind === "ramp" && rider.x >= o.x && rider.x <= o.x + o.w) {
          const t = (rider.x - o.x) / o.w;
          gy = Math.min(gy, groundY(o.x) - t * o.h);
          if (t > 0.85 && rider.vx > 2.5 && rider.grounded) {
            rider.vy = -6.8;
            rider.grounded = false;
          }
        }
      }

      const targetY = gy - r.wheelR - 10;
      if (rider.y >= targetY && gy < 900) {
        rider.y = targetY;
        rider.vy = 0;
        rider.grounded = true;
        rider.ang *= 0.78;
        rider.vang *= 0.6;
      } else if (gy >= 900) {
        rider.grounded = false;
      }
      if (!rider.grounded) rider.ang += rider.vang;

      // Obstacles check
      for (const o of obstacles) {
        if (o.kind === "saw") {
          o.spin += cDt * 7;
          if (Math.hypot(rider.x - o.x, rider.y - o.y) < o.r + 16 && partsLost < 4) {
            slowMo = 0.45;
            popPart(partsLost === 0 ? "HAT" : partsLost === 1 ? "WHEEL" : partsLost === 2 ? "ARM" : "SHOE", partsLost % 2 ? "#334155" : "#EF4444");
            rider.vx = -3.2;
            rider.vy = -5.6;
            rider.grounded = false;
            playSlowMoBoom();
            say(["அச்சோ! தொப்பி போச்சு!", "கால் பிய்ஞ்சுடுச்சு!", "செருப்பு பறக்குது!"][partsLost % 3]);
            if (partsLost >= 4 && !sandbox) {
              dead = true;
              api.onLose({ message: "Too many comic crashes! Jump over spinning saws." });
              setTimeout(() => { if (dead) loadLevel(levelIdx, sandbox); }, 1000);
            }
          }
        } else if (o.kind === "spikes") {
          if (Math.abs(rider.x - o.x) < o.w / 2 + 6 && rider.y > o.y - 34) {
            popPart("BOING!", "#F59E0B");
            rider.vy = -6.6;
            rider.vx = Math.max(-2.5, rider.vx * 0.4);
            rider.grounded = false;
            playCartoonBonk(0.9);
            say("ஐயோ முள்ளு குத்திருச்சு!");
            if (partsLost >= 4 && !sandbox) {
              dead = true;
              api.onLose({ message: "Out of spare parts! Tap JUMP before spikes." });
              setTimeout(() => { if (dead) loadLevel(levelIdx, sandbox); }, 1000);
            }
          }
        }
      }

      if (rider.y > H + 50 && !sandbox) {
        dead = true;
        playSlowMoBoom();
        say("பாதாளத்திற்கு போயாச்சு!");
        api.onLose({ message: "Fell in the pit! Build speed and JUMP." });
        setTimeout(() => { if (dead) loadLevel(levelIdx, sandbox); }, 900);
      }

      if (!sandbox && rider.x >= cfg.length) {
        won = true;
        playWin();
        const stars = partsLost === 0 ? 3 : partsLost <= 2 ? 2 : 1;
        const score = Math.round(900 + stars * 250 - partsLost * 80);
        api.onWin({ stars, score, title: partsLost === 0 ? "Flawless Ride!" : `Survived (${partsLost} parts lost!)` });
      }
    }

    camX += (rider.x - 105 - camX) * 0.14;
    detached.forEach((p) => { p.vy += 12 * cDt; p.x += p.vx * cDt * 40; p.y += p.vy * cDt * 35; p.ang += p.vang; });
    sparks.forEach((s) => { s.x += s.vx * cDt; s.y += s.vy * cDt; s.life -= cDt * 1.8; });
    sparks = sparks.filter((s) => s.life > 0);
    if (commentT > 0) commentT = Math.max(0, commentT - rawDt);

    if (performance.now() - lastHud > 90) { lastHud = performance.now(); updateBanner(); }
  }

  function render() {
    const th = cfg.theme;
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, th.top);
    sky.addColorStop(1, th.bot);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.translate(-camX, 0);

    // Ground path skipping gaps
    const startX = Math.max(-40, Math.floor(camX / 20) * 20 - 40);
    const endX = startX + W + 120;
    ctx.fillStyle = th.ground;
    ctx.beginPath();
    let drawing = false;
    for (let x = startX; x <= endX; x += 14) {
      const y = groundY(x);
      if (y > 800) {
        if (drawing) { ctx.lineTo(x - 14, H + 40); ctx.closePath(); ctx.fill(); ctx.beginPath(); drawing = false; }
      } else {
        if (!drawing) { ctx.moveTo(x, H + 40); ctx.lineTo(x, y); drawing = true; }
        else ctx.lineTo(x, y);
      }
    }
    if (drawing) { ctx.lineTo(endX, H + 40); ctx.closePath(); ctx.fill(); }

    ctx.strokeStyle = th.turf;
    ctx.lineWidth = 7;
    ctx.beginPath();
    let pen = false;
    for (let x = startX; x <= endX; x += 14) {
      const y = groundY(x);
      if (y > 800) { pen = false; continue; }
      if (!pen) { ctx.moveTo(x, y); pen = true; }
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Obstacles
    for (const o of obstacles) {
      if (o.kind === "spikes") {
        ctx.fillStyle = "#64748B";
        ctx.strokeStyle = "#0F172A";
        ctx.lineWidth = 1.4;
        for (let k = -o.w / 2; k < o.w / 2; k += 10) {
          ctx.beginPath();
          ctx.moveTo(o.x + k, o.y);
          ctx.lineTo(o.x + k + 5, o.y - o.h);
          ctx.lineTo(o.x + k + 10, o.y);
          ctx.closePath();
          ctx.fill(); ctx.stroke();
        }
      } else if (o.kind === "saw") {
        ctx.save();
        ctx.translate(o.x, o.y);
        ctx.rotate(o.spin);
        ctx.fillStyle = "#94A3B8";
        ctx.strokeStyle = "#DC2626";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        for (let t = 0; t < 16; t++) {
          const a = (t / 16) * Math.PI * 2;
          const rr = t % 2 === 0 ? o.r : o.r - 6;
          if (t === 0) ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
          else ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
        }
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#EF4444";
        ctx.beginPath(); ctx.arc(0, 0, 6, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      } else if (o.kind === "ramp") {
        ctx.fillStyle = "#B45309";
        ctx.beginPath();
        ctx.moveTo(o.x, o.y);
        ctx.lineTo(o.x + o.w, o.y - o.h);
        ctx.lineTo(o.x + o.w, o.y + 8);
        ctx.closePath();
        ctx.fill();
      }
    }

    // Finish Banner
    const fx = cfg.length;
    const fy = groundY(fx);
    ctx.strokeStyle = "#0F172A";
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx, fy - 72); ctx.stroke();
    ctx.fillStyle = "#10B981";
    ctx.fillRect(fx, fy - 72, 42, 24);
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "800 9px Inter, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("GOAL", fx + 21, fy - 56);

    // Draw selected Ride + Comic Rider
    const r = RIDES[rideKey];
    ctx.save();
    ctx.translate(rider.x, rider.y);
    ctx.rotate(rider.ang);

    // Wheels
    const drawWheel = (wx, wy, rad) => {
      ctx.save(); ctx.translate(wx, wy); ctx.rotate(rider.wheelRot);
      ctx.fillStyle = "#0F172A"; ctx.beginPath(); ctx.arc(0, 0, rad, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#E2E8F0"; ctx.beginPath(); ctx.arc(0, 0, rad * 0.52, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#475569"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-rad * 0.5, 0); ctx.lineTo(rad * 0.5, 0); ctx.moveTo(0, -rad * 0.5); ctx.lineTo(0, rad * 0.5); ctx.stroke();
      ctx.restore();
    };
    if (rideKey === "segway") {
      drawWheel(0, 10, r.wheelR);
      ctx.strokeStyle = r.color; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(0, 10); ctx.lineTo(6, -18); ctx.stroke();
    } else if (rideKey === "chair") {
      drawWheel(-8, 8, r.wheelR);
      drawWheel(16, 15, 7);
      ctx.strokeStyle = r.color; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(-10, -14); ctx.lineTo(-8, 6); ctx.lineTo(14, 6); ctx.stroke();
    } else {
      drawWheel(-r.wb / 2, 10, r.wheelR);
      drawWheel(r.wb / 2, 10, r.wheelR);
      ctx.strokeStyle = r.color; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(-r.wb / 2, 10); ctx.lineTo(0, -4); ctx.lineTo(r.wb / 2, 10); ctx.moveTo(r.wb / 2, 10); ctx.lineTo(10, -12); ctx.stroke();
    }

    // Rider body
    ctx.strokeStyle = "#0F172A"; ctx.lineWidth = 5; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(-3, -6); ctx.lineTo(-1, -24); ctx.lineTo(10, -16); ctx.stroke();
    ctx.fillStyle = "#FDE68A"; ctx.strokeStyle = "#0F172A"; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(0, -31, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    if (partsLost === 0) {
      ctx.fillStyle = "#EF4444";
      ctx.beginPath(); ctx.arc(0, -34, 8, Math.PI, 0); ctx.fill();
    }
    ctx.restore();

    // Flying comic parts
    for (const p of detached) {
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.ang);
      ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.roundRect(-10, -6, 20, 12, 4); ctx.fill();
      ctx.fillStyle = "#FFFFFF"; ctx.font = "800 7px Inter, sans-serif"; ctx.textAlign = "center";
      ctx.fillText(p.label, 0, 2);
      ctx.restore();
    }

    for (const s of sparks) {
      ctx.globalAlpha = Math.max(0, s.life);
      ctx.fillStyle = s.color;
      ctx.beginPath(); ctx.arc(s.x, s.y, 3, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.restore();

    if (commentT > 0 && comment) {
      ctx.fillStyle = "rgba(15,23,42,0.88)";
      ctx.beginPath(); ctx.roundRect(28, 22, W - 56, 36, 12); ctx.fill();
      ctx.fillStyle = "#FDE047";
      ctx.font = "700 13px 'Noto Sans Tamil', Inter, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(comment, W / 2, 45);
    }
  }

  return {
    logicalWidth: W,
    logicalHeight: H,
    totalLevels: LEVELS.length,
    loadLevel,
    getHint: () => "Pick Cycle, Wheelchair or Segway! Tap JUMP over spikes & spinning saws — losing parts causes comic chaos!",
    update,
    render,
    onPointerDown() {},
    onPointerMove() {},
    onPointerUp() {},
    destroy: unbindKeys,
  };
}
