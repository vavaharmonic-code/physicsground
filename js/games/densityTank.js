/* Density Tank — 2D Fluid-Layering & Buoyancy Puzzle with oil, water, brine & syrup */
import { playLiquidPour, playWaterSplash, playWin } from "../audio.js";

const W = 360;
const H = 460;

const FLUIDS = {
  oil:   { name: "Oil",   rho: 0.7, visc: 0.96, color: "rgba(250, 204, 21, 0.72)", edge: "#EAB308" },
  water: { name: "Water", rho: 1.0, visc: 0.94, color: "rgba(56, 189, 248, 0.72)", edge: "#0284C7" },
  brine: { name: "Brine", rho: 1.2, visc: 0.92, color: "rgba(20, 184, 166, 0.76)", edge: "#0D9488" },
  syrup: { name: "Syrup", rho: 1.45, visc: 0.84, color: "rgba(180, 83, 9, 0.82)",  edge: "#92400E" },
};

const TANK = { x: 48, y: 84, w: 264, h: 316 };

const LEVELS = [
  { name: "Float Test",   ballRho: 0.85, goalY: 168, goalH: 48, init: ["oil"],             hint: "Ball ρ=0.85 sinks in Oil (0.7) — pour Water (1.0) to float it up!" },
  { name: "Sweet Lift",   ballRho: 1.15, goalY: 186, goalH: 48, init: ["water"],           hint: "Pour Syrup (1.45) to lift the heavy ball (ρ=1.15) into the ring!" },
  { name: "Middle Layer", ballRho: 0.98, goalY: 236, goalH: 46, init: [],                  hint: "Stack Syrup + Oil so the ball rests suspended right in the middle!" },
  { name: "Sink & Float", ballRho: 1.28, goalY: 274, goalH: 44, init: ["water", "oil"],    hint: "Use Drain or pour Syrup beneath Water to tune exact buoyancy depth." },
  { name: "Lab Triple",   ballRho: 1.08, goalY: 214, goalH: 42, init: ["oil"],             hint: "Combine Brine (1.2) & Oil (0.7) so the ball floats right between them!" },
];

const _EXTRA_DENS = [
  "Amber Rise", "Salt Drift", "Honey Core", "Buoyant Trio", "Deep Balance",
  "Viscous Drop", "Rim Shot", "Layer Lock", "Archimedes", "Density Master",
];
for (let i = 0; i < 10; i++) {
  const rhos = [0.82, 0.95, 1.08, 1.18, 1.32];
  LEVELS.push({
    name: _EXTRA_DENS[i],
    ballRho: rhos[i % rhos.length],
    goalY: 146 + ((i * 37) % 165),
    goalH: Math.max(36, 46 - (i % 3) * 4),
    init: i % 2 === 0 ? ["oil"] : ["water"],
    hint: "Pour denser liquids to lift the ball, or lighter Oil to let it sink!",
  });
}

export function createDensityTankGame(ctx, api) {
  let levelIdx = 0;
  let sandbox = false;
  let cfg = LEVELS[0];
  let layers = []; // array of fluid keys, auto-sorted heaviest bottom -> lightest top
  let ball = { x: W / 2, y: TANK.y + 70, vx: 0, vy: 0, r: 18 };
  let ripples = [];
  let bubbles = [];
  let holdTime = 0;
  let pours = 0;
  let won = false;
  let clock = 0;
  let lastHud = 0;

  function stratify() {
    layers.sort((a, b) => FLUIDS[b].rho - FLUIDS[a].rho);
  }

  function layerRects() {
    const bandH = 60;
    const out = [];
    let curY = TANK.y + TANK.h;
    for (const k of layers) {
      out.push({ key: k, top: curY - bandH, bot: curY, ...FLUIDS[k] });
      curY -= bandH;
    }
    return out;
  }

  function loadLevel(idx, isSandbox = false) {
    sandbox = isSandbox;
    levelIdx = Math.max(0, Math.min(LEVELS.length - 1, idx));
    cfg = LEVELS[levelIdx];
    layers = [...cfg.init];
    stratify();
    ball = { x: W / 2, y: TANK.y + 72, vx: 0, vy: 0, r: 18 };
    ripples = [];
    bubbles = [];
    holdTime = 0;
    pours = 0;
    won = false;
    clock = 0;
    renderControls();
    updateBanner();
  }

  function pour(key) {
    if (won) return;
    if (layers.length >= 5) {
      api.toast("Tank is full! Tap Drain to remove the top layer.");
      return;
    }
    layers.push(key);
    stratify();
    pours += 1;
    playLiquidPour();
    ripples.push({ t: 1.0 });
    for (let i = 0; i < 8; i++) {
      bubbles.push({
        x: TANK.x + 28 + Math.random() * (TANK.w - 56),
        y: TANK.y + TANK.h - 20 - Math.random() * (layers.length * 46),
        r: 2 + Math.random() * 3.5,
        vy: -30 - Math.random() * 45,
        life: 1.2,
      });
    }
    updateBanner();
  }

  function drainTop() {
    if (!layers.length || won) return;
    layers.pop();
    playWaterSplash();
    ripples.push({ t: 0.9 });
    updateBanner();
  }

  function renderControls() {
    api.setControls(`
      <button class="ctrl-btn" data-act="oil" style="border-color:#EAB308;color:#A16207;">+Oil 0.7</button>
      <button class="ctrl-btn" data-act="water" style="border-color:#0284C7;color:#0369A1;">+Water 1.0</button>
      <button class="ctrl-btn" data-act="brine" style="border-color:#0D9488;color:#0F766E;">+Brine 1.2</button>
      <button class="ctrl-btn" data-act="syrup" style="border-color:#92400E;color:#78350F;">+Syrup 1.45</button>
      <button class="ctrl-btn danger" data-act="drain">Drain</button>
      <button class="ctrl-btn primary" data-act="reset">Reset</button>
    `, (act) => {
      if (FLUIDS[act]) pour(act);
      if (act === "drain") drainTop();
      if (act === "reset") loadLevel(levelIdx, sandbox);
    });
  }

  function updateBanner() {
    const pct = Math.min(100, Math.round((holdTime / 1.8) * 100));
    api.setBanner(`
      <span><strong>${cfg.name}</strong> • Ball ρ=${cfg.ballRho}</span>
      <span>Hold: ${pct}% • Pours: ${pours}</span>
    `);
  }

  function update(dt) {
    const cDt = Math.min(dt, 0.032);
    clock += cDt;

    if (!won) {
      const rects = layerRects();
      // Compute fluid density & viscosity at ball's center (with smooth buoyancy!)
      let localFluid = null;
      for (const r of rects) {
        if (ball.y + ball.r * 0.4 >= r.top && ball.y <= r.bot) {
          localFluid = r;
          break;
        }
      }
      const g = 340;
      let accY = g;
      let drag = 0.992;
      if (localFluid) {
        // Archimedes buoyancy force scaled by submersion ratio!
        const sub = Math.max(0, Math.min(1, (ball.y + ball.r - localFluid.top) / (ball.r * 2)));
        const buoy = (localFluid.rho / cfg.ballRho) * g * sub;
        accY = g - buoy;
        drag = localFluid.visc;
      }

      ball.vy = (ball.vy + accY * cDt) * drag;
      ball.vx = ball.vx * 0.94;
      ball.y += ball.vy * cDt;
      ball.x += ball.vx * cDt;

      // Tank walls & floor
      if (ball.y > TANK.y + TANK.h - ball.r) {
        ball.y = TANK.y + TANK.h - ball.r;
        ball.vy = -ball.vy * 0.28;
      }
      if (ball.y < TANK.y + ball.r) {
        ball.y = TANK.y + ball.r;
        ball.vy = Math.abs(ball.vy) * 0.2;
      }

      // Check ball stabilized inside Goal depth zone!
      const inGoal = Math.abs(ball.y - cfg.goalY) <= cfg.goalH / 2 + 4 && Math.abs(ball.vy) < 42;
      if (inGoal) {
        holdTime += cDt;
        if (!sandbox && holdTime >= 1.8) {
          won = true;
          playWin();
          const stars = pours <= 3 ? 3 : pours <= 5 ? 2 : 1;
          api.onWin({ stars, score: Math.max(500, 1200 - pours * 90 + levelIdx * 60), title: "Perfect Buoyancy!" });
        }
      } else {
        holdTime = Math.max(0, holdTime - cDt * 0.6);
      }
    }

    ripples.forEach((rp) => { rp.t -= cDt * 1.4; });
    ripples = ripples.filter((rp) => rp.t > 0);
    bubbles.forEach((b) => { b.y += b.vy * cDt; b.x += Math.sin(clock * 6 + b.y * 0.05) * 0.35; b.life -= cDt; });
    bubbles = bubbles.filter((b) => b.life > 0 && b.y > TANK.y);

    if (performance.now() - lastHud > 90) { lastHud = performance.now(); updateBanner(); }
  }

  function render() {
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#F0F9FF");
    bg.addColorStop(1, "#E2E8F0");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Compact legend header above tank
    ctx.font = "700 10px Inter, sans-serif";
    ctx.textAlign = "center";
    const leg = [
      ["Oil 0.7", "#EAB308"], ["Water 1.0", "#0284C7"],
      ["Brine 1.2", "#0D9488"], ["Syrup 1.45", "#92400E"],
    ];
    leg.forEach(([txt, col], idx) => {
      const lx = 58 + idx * 80;
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.arc(lx - 26, 36, 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#334155";
      ctx.fillText(txt, lx + 4, 39.5);
    });

    // Tank glass background
    ctx.fillStyle = "rgba(255, 255, 255, 0.75)";
    ctx.beginPath(); ctx.roundRect(TANK.x, TANK.y, TANK.w, TANK.h, 12); ctx.fill();

    // Clip liquids inside tank
    ctx.save();
    ctx.beginPath(); ctx.roundRect(TANK.x + 2, TANK.y + 2, TANK.w - 4, TANK.h - 4, 10); ctx.clip();

    const rects = layerRects();
    const rippleAmp = ripples.reduce((m, r) => Math.max(m, r.t * 6), 0);
    for (const r of rects) {
      ctx.fillStyle = r.color;
      ctx.beginPath();
      ctx.moveTo(TANK.x, r.bot);
      for (let x = 0; x <= TANK.w; x += 12) {
        const wave = Math.sin(clock * 4 + x * 0.06) * (2 + rippleAmp);
        ctx.lineTo(TANK.x + x, r.top + wave);
      }
      ctx.lineTo(TANK.x + TANK.w, r.bot);
      ctx.closePath();
      ctx.fill();
      // Surface sheen & density label
      ctx.fillStyle = "#FFFFFF";
      ctx.font = "800 10px Inter, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText(`${r.name} (ρ=${r.rho})`, TANK.x + 10, r.top + 18);
    }

    // Bubbles
    ctx.fillStyle = "rgba(255,255,255,0.65)";
    for (const b of bubbles) {
      ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill();
    }

    // Goal Depth Band
    ctx.fillStyle = holdTime > 0 ? "rgba(16, 185, 129, 0.24)" : "rgba(16, 185, 129, 0.12)";
    ctx.strokeStyle = "#10B981";
    ctx.lineWidth = 2.5;
    ctx.setLineDash([6, 4]);
    ctx.strokeRect(TANK.x + 8, cfg.goalY - cfg.goalH / 2, TANK.w - 16, cfg.goalH);
    ctx.fillRect(TANK.x + 8, cfg.goalY - cfg.goalH / 2, TANK.w - 16, cfg.goalH);
    ctx.setLineDash([]);
    ctx.fillStyle = "#047857";
    ctx.font = "800 9.5px Inter, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText("TARGET ZONE", TANK.x + TANK.w - 14, cfg.goalY - cfg.goalH / 2 + 12);

    // Hold Progress Ring around ball
    if (holdTime > 0) {
      ctx.strokeStyle = "#10B981";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(ball.x, ball.y, ball.r + 7, -Math.PI / 2, -Math.PI / 2 + (holdTime / 1.8) * Math.PI * 2);
      ctx.stroke();
    }

    // Target Sphere with Density readout
    const bgBall = ctx.createRadialGradient(ball.x - 5, ball.y - 6, 3, ball.x, ball.y, ball.r);
    bgBall.addColorStop(0, "#FFFFFF");
    bgBall.addColorStop(0.5, "#6366F1");
    bgBall.addColorStop(1, "#312E81");
    ctx.fillStyle = bgBall;
    ctx.strokeStyle = "#FFFFFF";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "800 9.5px Inter, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(`${cfg.ballRho}`, ball.x, ball.y + 3.5);
    ctx.restore();

    // Thick glass tank border
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.roundRect(TANK.x, TANK.y, TANK.w, TANK.h, 12); ctx.stroke();

    // Lab floor shadow
    ctx.fillStyle = "#94A3B8";
    ctx.fillRect(TANK.x - 16, TANK.y + TANK.h, TANK.w + 32, 10);
  }

  return {
    logicalWidth: W,
    logicalHeight: H,
    totalLevels: LEVELS.length,
    loadLevel,
    getHint: () => cfg.hint,
    update,
    render,
    onPointerDown(x, y) {
      // Gently splash ball horizontally if player taps it
      if (Math.hypot(x - ball.x, y - ball.y) < 34) {
        ball.vy -= 55;
        playWaterSplash();
        ripples.push({ t: 0.65 });
      }
    },
    onPointerMove() {},
    onPointerUp() {},
    destroy() {},
  };
}
