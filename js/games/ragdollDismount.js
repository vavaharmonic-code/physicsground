/* Ragdoll Dismount — Matter.js jointed dummy + slow-mo tumbles & Tamil/Tanglish comedy commentary */
import { playCartoonBonk, playSlowMoBoom, playScreamGasp, playWin } from "../audio.js";

const W = 360;
const H = 460;

const COMMENTS_LIGHT = [
  "Oru chinna adi!", "Thoppunu vizhundhucha!", "Aiyo medhuva!", "Konjam balance miss!",
  "Urundu urundu!", "Twist-u!", "Paathu da thambi!", "Bouncy ah irukku!",
];
const COMMENTS_HEAVY = [
  "AYYO AMMA!!", "FULL FLIP-U DA!!", "HOSPITAL EXPRESS!", "HEADSHOT-U!!",
  "SEMMA CRASH-U!!", "POCHU POCHU!!", "ELUMBU GALI!", "MAADI ROCKET-U!!",
];
const COMMENTS_CAR = [
  "VAN VANDHU IDICHIDUCHU!", "SUPER BUMPER HIT!", "FLYING DUMMY-U!", "FULL SPEED-U!!",
];

const LEVELS = Array.from({ length: 15 }, (_, i) => {
  const modes = ["stairs", "rooftop", "carhit", "bumpers", "combo"];
  const mode = modes[i % modes.length];
  const themes = [
    { top: "#38BDF8", bot: "#E0F2FE", wall: "#475569", accent: "#F97316" },
    { top: "#FB923C", bot: "#FFEDD5", wall: "#78350F", accent: "#EF4444" },
    { top: "#6366F1", bot: "#E0E7FF", wall: "#1E293B", accent: "#EC4899" },
    { top: "#0EA5E9", bot: "#CCFBF1", wall: "#134E4A", accent: "#F59E0B" },
  ];
  return {
    name: [
      "First Stair Trip", "Terrace Push", "Highway Bumper", "Pinball Drop", "Double Flight",
      "Roof Express", "Turbo Car Hit", "Bumper Madness", "Tower Dive", "Night Stunt",
      "Mega Staircase", "Van Ambush", "Bounce Canyon", "Sky Dismount", "Legend Crash",
    ][i],
    mode,
    targetScore: 450 + i * 240,
    steps: 4 + (i % 4),
    bumpers: mode === "bumpers" || mode === "combo" ? 2 + (i % 3) : 1 + (i % 2),
    hasCar: mode === "carhit" || mode === "combo" || i >= 10,
    theme: themes[i % themes.length],
  };
});

export function createRagdollDismountGame(ctx, api) {
  const Matter = window.Matter;
  let engine = null;
  let levelIdx = 0;
  let sandbox = false;
  let cfg = LEVELS[0];
  let dummy = null;
  let carBody = null;
  let props = [];
  let bumpers = [];

  let phase = "aim"; // aim | tumble | done
  let dragStart = null;
  let dragCurr = null;
  let score = 0;
  let hits = 0;
  let flips = 0;
  let lastAngle = 0;
  let angleAccum = 0;
  let slowMoTimer = 0;
  let settleTimer = 0;
  let commentText = "";
  let commentTimer = 0;
  let commentColor = "#FDE047";
  let sparks = [];
  let floats = [];
  let lastHud = 0;

  function say(text, color = "#FDE047", dur = 1.45) {
    commentText = text;
    commentColor = color;
    commentTimer = dur;
  }

  function buildRagdoll(x, y) {
    const { Bodies, Body, Composite, Constraint } = Matter;
    const g = Body.nextGroup(true);
    const opts = (density, label, rest = 0.25) => ({
      collisionFilter: { group: g },
      density,
      friction: 0.45,
      restitution: rest,
      label,
    });
    const head = Bodies.circle(x, y - 34, 11, opts(0.0022, "head", 0.35));
    const torso = Bodies.rectangle(x, y - 8, 16, 30, opts(0.0038, "torso", 0.2));
    const armL = Bodies.rectangle(x - 15, y - 14, 16, 7, opts(0.0014, "limb", 0.3));
    const armR = Bodies.rectangle(x + 15, y - 14, 16, 7, opts(0.0014, "limb", 0.3));
    const legL = Bodies.rectangle(x - 5, y + 20, 8, 22, opts(0.0018, "limb", 0.25));
    const legR = Bodies.rectangle(x + 5, y + 20, 8, 22, opts(0.0018, "limb", 0.25));

    const j = (a, pa, b, pb, len = 1, stiff = 0.72) =>
      Constraint.create({ bodyA: a, pointA: pa, bodyB: b, pointB: pb, length: len, stiffness: stiff, damping: 0.14 });

    const parts = [head, torso, armL, armR, legL, legR];
    const joints = [
      j(head, { x: 0, y: 10 }, torso, { x: 0, y: -15 }, 2, 0.85),
      j(armL, { x: 7, y: 0 }, torso, { x: -8, y: -10 }, 1, 0.65),
      j(armR, { x: -7, y: 0 }, torso, { x: 8, y: -10 }, 1, 0.65),
      j(legL, { x: 0, y: -10 }, torso, { x: -5, y: 14 }, 1, 0.75),
      j(legR, { x: 0, y: -10 }, torso, { x: 5, y: 14 }, 1, 0.75),
    ];
    const comp = Composite.create({ label: "ragdoll" });
    Composite.add(comp, [...parts, ...joints]);
    return { head, torso, armL, armR, legL, legR, parts, joints, comp };
  }

  function loadLevel(idx, isSandbox = false) {
    sandbox = isSandbox;
    levelIdx = Math.max(0, Math.min(LEVELS.length - 1, idx));
    cfg = LEVELS[levelIdx];
    phase = "aim";
    dragStart = null;
    dragCurr = null;
    score = 0;
    hits = 0;
    flips = 0;
    angleAccum = 0;
    slowMoTimer = 0;
    settleTimer = 0;
    commentText = "";
    commentTimer = 0;
    sparks = [];
    floats = [];
    props = [];
    bumpers = [];
    carBody = null;

    if (!Matter) { api.toast("Physics engine missing. Refresh app."); return; }
    engine = Matter.Engine.create({ gravity: { x: 0, y: 1.0 } });
    const { Bodies, Composite } = Matter;

    // Ground & side walls
    Composite.add(engine.world, [
      Bodies.rectangle(W / 2, H + 12, W + 80, 40, { isStatic: true, friction: 0.6, label: "floor" }),
      Bodies.rectangle(-16, H / 2, 32, H * 2, { isStatic: true, label: "wall" }),
      Bodies.rectangle(W + 16, H / 2, 32, H * 2, { isStatic: true, label: "wall" }),
    ]);

    // Build stage geometry
    let startX = 76;
    let startY = 128;
    if (cfg.mode === "carhit") {
      startX = 215;
      startY = 342;
      const road = Bodies.rectangle(W / 2, 398, W + 40, 26, { isStatic: true, friction: 0.5, label: "floor" });
      Composite.add(engine.world, road);
      props.push({ x: W / 2, y: 398, w: W + 40, h: 26, color: "#334155", kind: "road" });
      // Speeding turbo car ready on the left!
      carBody = Bodies.rectangle(-45, 362, 86, 36, { density: 0.015, friction: 0.05, restitution: 0.45, label: "car" });
      Composite.add(engine.world, carBody);
    } else if (cfg.mode === "rooftop") {
      const roof = Bodies.rectangle(68, 178, 146, 22, { isStatic: true, label: "roof" });
      const wall = Bodies.rectangle(68, 316, 126, 254, { isStatic: true, label: "building" });
      Composite.add(engine.world, [roof, wall]);
      props.push({ x: 68, y: 316, w: 126, h: 254, color: cfg.theme.wall, kind: "building" });
      props.push({ x: 68, y: 178, w: 146, h: 22, color: "#94A3B8", kind: "ledge" });
      startX = 112;
      startY = 132;
    } else {
      // Staircase!
      const top = Bodies.rectangle(52, 168, 108, 22, { isStatic: true, label: "step" });
      Composite.add(engine.world, top);
      props.push({ x: 52, y: 168, w: 108, h: 22, color: cfg.theme.wall, kind: "step" });
      for (let s = 0; s < cfg.steps; s++) {
        const sx = 112 + s * 38;
        const sy = 198 + s * 42;
        const st = Bodies.rectangle(sx, sy, 48, 20, { isStatic: true, label: "step" });
        Composite.add(engine.world, st);
        props.push({ x: sx, y: sy, w: 48, h: 20, color: cfg.theme.wall, kind: "step" });
      }
      startX = 76;
      startY = 122;
    }

    // Bouncy comedy bumpers
    for (let b = 0; b < cfg.bumpers; b++) {
      const bx = cfg.mode === "carhit" ? 280 - b * 40 : 210 + ((b * 62) % 110);
      const by = cfg.mode === "carhit" ? 250 - b * 70 : 185 + b * 78;
      const bmp = Bodies.circle(bx, by, 18, { isStatic: true, restitution: 1.55, label: "bumper" });
      Composite.add(engine.world, bmp);
      bumpers.push({ x: bx, y: by, r: 18, pulse: 0 });
    }

    // Optional car waiting on floor for combo levels
    if (cfg.hasCar && !carBody) {
      carBody = Bodies.rectangle(-60, 405, 84, 34, { density: 0.015, friction: 0.04, restitution: 0.5, label: "car" });
      Composite.add(engine.world, carBody);
    }

    dummy = buildRagdoll(startX, startY);
    lastAngle = dummy.torso.angle;
    Composite.add(engine.world, dummy.comp);

    // Pause slightly in aim mode (static pins not needed — keep gravity soft until launch)
    engine.gravity.y = 0;

    Matter.Events.on(engine, "collisionStart", (evt) => {
      if (phase !== "tumble") return;
      for (const pair of evt.pairs) {
        const a = pair.bodyA, b = pair.bodyB;
        const isPart = dummy.parts.includes(a) || dummy.parts.includes(b);
        if (!isPart) continue;
        const other = dummy.parts.includes(a) ? b : a;
        const dv = Math.hypot(a.velocity.x - b.velocity.x, a.velocity.y - b.velocity.y);
        if (dv < 2.1) continue;

        const isHead = a.label === "head" || b.label === "head";
        const isBumper = other.label === "bumper";
        const isCar = other.label === "car";
        const pts = Math.round(dv * (isHead ? 28 : isCar ? 35 : isBumper ? 25 : 16));
        score += pts;
        hits += 1;

        const hitPt = pair.collision.supports[0] || a.position;
        for (let k = 0; k < (dv > 7 ? 12 : 5); k++) {
          const ang = Math.random() * Math.PI * 2;
          const spd = 40 + Math.random() * 110;
          sparks.push({ x: hitPt.x, y: hitPt.y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, life: 0.55, color: isBumper ? "#38BDF8" : isHead ? "#EF4444" : "#FACC15" });
        }
        floats.push({ x: hitPt.x, y: hitPt.y - 10, text: `+${pts}`, color: isHead ? "#FCA5A5" : "#FDE047", life: 0.9 });

        if (isBumper) {
          const bm = bumpers.find((bm) => Math.hypot(bm.x - other.position.x, bm.y - other.position.y) < 10);
          if (bm) bm.pulse = 1;
        }

        if (isCar) {
          playSlowMoBoom();
          slowMoTimer = 0.65;
          say(COMMENTS_CAR[Math.floor(Math.random() * COMMENTS_CAR.length)], "#FB923C", 1.7);
        } else if (dv > 7.5 || (isHead && dv > 5.0)) {
          playSlowMoBoom();
          playScreamGasp();
          slowMoTimer = 0.52;
          say(COMMENTS_HEAVY[Math.floor(Math.random() * COMMENTS_HEAVY.length)], "#FCA5A5", 1.6);
        } else {
          playCartoonBonk(Math.min(1, dv / 10));
          if (commentTimer <= 0.25) {
            say(COMMENTS_LIGHT[Math.floor(Math.random() * COMMENTS_LIGHT.length)], "#FDE047", 1.15);
          }
        }
      }
    });

    renderControls();
    updateBanner();
  }

  function launchPush(vx, vy, withCar = false) {
    if (phase !== "aim" || !dummy) return;
    phase = "tumble";
    engine.gravity.y = 1.05;
    playScreamGasp();
    Matter.Body.setVelocity(dummy.torso, { x: vx, y: vy });
    Matter.Body.setVelocity(dummy.head, { x: vx * 1.15, y: vy - 2 });
    Matter.Body.setAngularVelocity(dummy.torso, vx >= 0 ? 0.28 : -0.28);
    if (withCar && carBody) {
      Matter.Body.setVelocity(carBody, { x: 16.5, y: 0 });
      say("VANDI START-U!! BRRRRM!", "#FB923C", 1.5);
    } else {
      say("THALLI VITTACHU!!", "#38BDF8", 1.2);
    }
    renderControls();
  }

  function renderControls() {
    if (phase === "aim") {
      api.setControls(`
        <button class="ctrl-btn primary" data-act="push">PUSH DUMMY!</button>
        ${carBody ? `<button class="ctrl-btn danger" data-act="car">TURBO VAN HIT!</button>` : ""}
        <button class="ctrl-btn" data-act="reset">RESET</button>
      `, (act) => {
        if (act === "push") launchPush(cfg.mode === "carhit" ? 5.5 : 8.2, -4.5, false);
        if (act === "car") launchPush(1.2, -1.0, true);
        if (act === "reset") loadLevel(levelIdx, sandbox);
      });
    } else {
      api.setControls(`
        <button class="ctrl-btn ${slowMoTimer > 0 ? "active" : ""}" data-act="slow">SLOW-MO</button>
        <button class="ctrl-btn danger" data-act="car">CALL VAN!</button>
        <button class="ctrl-btn primary" data-act="reset">REPLAY</button>
      `, (act) => {
        if (act === "slow") { slowMoTimer = slowMoTimer > 0 ? 0 : 1.8; playSlowMoBoom(); }
        if (act === "car" && carBody) {
          Matter.Body.setPosition(carBody, { x: -50, y: Math.min(410, dummy.torso.position.y + 10) });
          Matter.Body.setVelocity(carBody, { x: 17.5, y: 0 });
          say("SECOND ROUND VAN-U!!", "#FB923C", 1.4);
        }
        if (act === "reset") loadLevel(levelIdx, sandbox);
      });
    }
  }

  function updateBanner() {
    const pct = Math.min(100, Math.round((score / cfg.targetScore) * 100));
    api.setBanner(`
      <span><strong>${cfg.name}</strong> • Score: ${score}</span>
      <span>Target: ${cfg.targetScore} (${pct}%)</span>
    `);
  }

  function update(dt) {
    if (!engine || !dummy) return;
    const cDt = Math.min(dt, 0.032);
    let timeScale = 1.0;
    if (slowMoTimer > 0) {
      slowMoTimer = Math.max(0, slowMoTimer - cDt);
      timeScale = 0.28;
    }
    engine.timing.timeScale = timeScale;
    Matter.Engine.update(engine, cDt * 1000 * timeScale);

    if (phase === "tumble") {
      // Track flips!
      const diff = dummy.torso.angle - lastAngle;
      lastAngle = dummy.torso.angle;
      angleAccum += diff;
      if (Math.abs(angleAccum) >= Math.PI * 1.9) {
        flips += 1;
        score += 120;
        angleAccum = 0;
        floats.push({ x: dummy.torso.position.x, y: dummy.torso.position.y - 26, text: "FLIP +120!", color: "#38BDF8", life: 1.2 });
      }

      const speed = Math.hypot(dummy.torso.velocity.x, dummy.torso.velocity.y);
      if (speed < 0.75) settleTimer += cDt;
      else settleTimer = 0;

      if (!sandbox && settleTimer > 1.75) {
        phase = "done";
        if (score >= cfg.targetScore) {
          playWin();
          const stars = score >= cfg.targetScore * 1.9 ? 3 : score >= cfg.targetScore * 1.35 ? 2 : 1;
          api.onWin({ stars, score, title: "Semma Dismount!" });
        } else {
          api.onLose({ message: `Need ${cfg.targetScore} pts! Drag farther or try TURBO VAN HIT!` });
          setTimeout(() => { if (phase === "done") loadLevel(levelIdx, sandbox); }, 1100);
        }
      }
    }

    if (commentTimer > 0) commentTimer = Math.max(0, commentTimer - cDt);
    bumpers.forEach((b) => { b.pulse = Math.max(0, b.pulse - cDt * 3); });
    sparks.forEach((s) => { s.x += s.vx * cDt; s.y += s.vy * cDt; s.vy += 260 * cDt; s.life -= cDt * 1.6; });
    sparks = sparks.filter((s) => s.life > 0);
    floats.forEach((f) => { f.y -= cDt * 36; f.life -= cDt * 1.1; });
    floats = floats.filter((f) => f.life > 0);

    if (performance.now() - lastHud > 90) { lastHud = performance.now(); updateBanner(); }
  }

  function render() {
    const th = cfg.theme;
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, th.top);
    bg.addColorStop(1, th.bot);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle city skyline silhouette
    ctx.fillStyle = "rgba(15, 23, 42, 0.08)";
    for (let x = 0; x < W; x += 38) {
      const h = 70 + ((x * 23) % 90);
      ctx.fillRect(x, H - h - 18, 32, h);
    }

    // Floor strip
    ctx.fillStyle = "#1E293B";
    ctx.fillRect(0, H - 8, W, 14);

    // Props (stairs / rooftop / road)
    for (const p of props) {
      ctx.fillStyle = p.color;
      ctx.strokeStyle = "rgba(15,23,42,0.35)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(p.x - p.w / 2, p.y - p.h / 2, p.w, p.h, p.kind === "step" ? 4 : 2);
      ctx.fill();
      ctx.stroke();
      if (p.kind === "step") {
        ctx.fillStyle = "#FACC15";
        ctx.fillRect(p.x + p.w / 2 - 6, p.y - p.h / 2, 6, p.h);
      }
    }

    // Bumpers
    for (const b of bumpers) {
      const r = b.r + b.pulse * 6;
      ctx.fillStyle = "#38BDF8";
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(b.x, b.y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#0F172A";
      ctx.beginPath(); ctx.arc(b.x, b.y, r * 0.45, 0, Math.PI * 2); ctx.fill();
    }

    // Turbo Van
    if (carBody) {
      ctx.save();
      ctx.translate(carBody.position.x, carBody.position.y);
      ctx.rotate(carBody.angle);
      ctx.fillStyle = "#EF4444";
      ctx.strokeStyle = "#7F1D1D";
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(-43, -18, 86, 32, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#BAE6FD";
      ctx.fillRect(10, -13, 24, 12);
      ctx.fillStyle = "#FACC15";
      ctx.fillRect(38, 2, 5, 7);
      ctx.fillStyle = "#0F172A";
      ctx.beginPath(); ctx.arc(-24, 15, 9, 0, Math.PI * 2); ctx.arc(24, 15, 9, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // Ragdoll dummy
    if (dummy) {
      const drawRect = (body, w, h, color) => {
        ctx.save();
        ctx.translate(body.position.x, body.position.y);
        ctx.rotate(body.angle);
        ctx.fillStyle = color;
        ctx.strokeStyle = "#0F172A";
        ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 4); ctx.fill(); ctx.stroke();
        ctx.restore();
      };
      drawRect(dummy.legL, 8, 22, "#475569");
      drawRect(dummy.legR, 8, 22, "#334155");
      drawRect(dummy.armL, 16, 7, "#F59E0B");
      drawRect(dummy.armR, 16, 7, "#F59E0B");
      drawRect(dummy.torso, 16, 30, "#F97316");
      // Crash-test dummy head
      ctx.save();
      ctx.translate(dummy.head.position.x, dummy.head.position.y);
      ctx.rotate(dummy.head.angle);
      ctx.fillStyle = "#FDE047";
      ctx.strokeStyle = "#0F172A";
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, 0, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Funny expression changes when tumbling!
      ctx.fillStyle = "#0F172A";
      if (phase === "tumble") {
        ctx.font = "800 8px sans-serif"; ctx.textAlign = "center";
        ctx.fillText("X X", 0, -1);
        ctx.beginPath(); ctx.arc(0, 5, 3, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.beginPath(); ctx.arc(-3.5, -2, 1.8, 0, Math.PI * 2); ctx.arc(3.5, -2, 1.8, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(0, 3, 3.5, 0, Math.PI); ctx.stroke();
      }
      ctx.restore();
    }

    // Aim slingshot arrow
    if (phase === "aim" && dragStart && dragCurr && dummy) {
      const dx = (dragCurr.x - dragStart.x) * 0.14;
      const dy = (dragCurr.y - dragStart.y) * 0.14;
      ctx.strokeStyle = "#EF4444";
      ctx.lineWidth = 3;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.moveTo(dummy.torso.position.x, dummy.torso.position.y);
      ctx.lineTo(dummy.torso.position.x + dx * 8, dummy.torso.position.y + dy * 8);
      ctx.stroke();
      ctx.setLineDash([]);
    } else if (phase === "aim") {
      ctx.fillStyle = "rgba(15,23,42,0.72)";
      ctx.beginPath(); ctx.roundRect(68, 22, 224, 28, 14); ctx.fill();
      ctx.fillStyle = "#FFFFFF";
      ctx.font = "700 11.5px Inter, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("Drag to aim or tap PUSH / TURBO VAN!", W / 2, 40);
    }

    // Sparks
    for (const s of sparks) {
      ctx.globalAlpha = Math.max(0, s.life * 1.6);
      ctx.fillStyle = s.color;
      ctx.beginPath(); ctx.arc(s.x, s.y, 3.2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Score floats
    ctx.font = "800 13px Inter, sans-serif";
    ctx.textAlign = "center";
    for (const f of floats) {
      ctx.globalAlpha = Math.max(0, f.life);
      ctx.fillStyle = f.color;
      ctx.strokeStyle = "#0F172A";
      ctx.lineWidth = 3;
      ctx.strokeText(f.text, f.x, f.y);
      ctx.fillText(f.text, f.x, f.y);
    }
    ctx.globalAlpha = 1;

    // Slow-mo frame tint
    if (slowMoTimer > 0) {
      ctx.strokeStyle = "rgba(239, 68, 68, 0.7)";
      ctx.lineWidth = 8;
      ctx.strokeRect(4, 4, W - 8, H - 8);
      ctx.fillStyle = "#EF4444";
      ctx.font = "800 11px Inter, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText("● SLOW-MO", 14, 24);
    }

    // Tamil/Tanglish comedy commentary banner!
    if (commentTimer > 0 && commentText) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, commentTimer * 1.4);
      ctx.fillStyle = "rgba(15, 23, 42, 0.88)";
      ctx.beginPath(); ctx.roundRect(24, H - 72, W - 48, 42, 14); ctx.fill();
      ctx.strokeStyle = commentColor;
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.fillStyle = commentColor;
      ctx.font = "800 16px Inter, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(commentText, W / 2, H - 45);
      ctx.restore();
    }
  }

  return {
    logicalWidth: W,
    logicalHeight: H,
    totalLevels: LEVELS.length,
    loadLevel,
    getHint: () => "Drag to fling the dummy at bumpers or hit TURBO VAN HIT for max bone points & slow-mo Tamil commentary!",
    update,
    render,
    onPointerDown(x, y) {
      if (phase === "aim") { dragStart = { x, y }; dragCurr = { x, y }; }
    },
    onPointerMove(x, y) {
      if (phase === "aim" && dragStart) dragCurr = { x, y };
    },
    onPointerUp(x, y) {
      if (phase === "aim" && dragStart) {
        const dx = Math.max(-14, Math.min(14, (x - dragStart.x) * 0.1));
        const dy = Math.max(-12, Math.min(8, (y - dragStart.y) * 0.1));
        if (Math.hypot(dx, dy) > 1.8) launchPush(dx, dy, false);
      }
      dragStart = null;
      dragCurr = null;
    },
    destroy() {},
  };
}
