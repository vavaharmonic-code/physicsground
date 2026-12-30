/* Ragdoll Dismount — Matter.js jointed dummy + slow-mo tumbles & pure Tamil comedy commentary */
import { playCartoonBonk, playSlowMoBoom, playScreamGasp, playWin } from "../audio.js";

const W = 360;
const H = 460;
const FLOOR_TOP = H - 8; // 452
const ROAD_Y = 398;
const ROAD_H = 26;
const ROAD_TOP = ROAD_Y - ROAD_H / 2; // 385

// Collision categories so the Turbo Van drives cleanly through side walls
const CAT_WORLD = 0x0001;
const CAT_RAGDOLL = 0x0002;
const CAT_CAR = 0x0004;
const CAT_WALL = 0x0008;

const COMMENTS_LIGHT = [
  "சின்ன அடி!",
  "தொப்புனு விழுந்துச்சு!",
  "ஐயோ மெதுவா!",
  "கொஞ்சம் தப்பு!",
  "உருண்டு உருண்டு!",
  "அடேங்கப்பா!",
  "பார்த்துடா தம்பி!",
  "குதிக்குது பாரு!",
];
const COMMENTS_HEAVY = [
  "ஐயோ அம்மா!!",
  "முழு சுழற்சி!!",
  "மருத்துவமனை வண்டி!",
  "தலை அடி!!",
  "செம மோதல்!!",
  "போச்சு போச்சு!!",
  "எலும்பு காலி!",
  "ராக்கெட் பாய்ச்சல்!!",
];
const COMMENTS_CAR = [
  "வேன் வந்து இடிச்சிருச்சு!",
  "சூப்பர் பம்பர் அடி!",
  "பறக்கும் பொம்மை!",
  "முழு வேகம்!!",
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
    targetScore: 420 + i * 210,
    steps: 4 + (i % 4),
    bumpers: mode === "bumpers" || mode === "combo" ? 3 + (i % 2) : 2 + (i % 2),
    hasCar: mode === "carhit" || mode === "combo" || i >= 8,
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
  let carActive = false;
  let carSpeed = 0;
  let carLaneY = FLOOR_TOP - 20;
  let carDir = 1;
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
  let tumbleTimer = 0;
  let physicsAccum = 0;
  let autoResetTimer = null;
  let hitCooldown = 0;
  let commentText = "";
  let commentTimer = 0;
  let commentColor = "#FDE047";
  let sparks = [];
  let floats = [];
  let lastHud = 0;

  function clearPendingTimer() {
    if (autoResetTimer !== null) {
      clearTimeout(autoResetTimer);
      autoResetTimer = null;
    }
  }

  function say(text, color = "#FDE047", dur = 1.55) {
    commentText = text;
    commentColor = color;
    commentTimer = dur;
  }

  function buildRagdoll(x, y) {
    const { Bodies, Body, Composite, Constraint } = Matter;
    const g = Body.nextGroup(true);
    const opts = (density, label, rest = 0.3) => ({
      collisionFilter: {
        group: g,
        category: CAT_RAGDOLL,
        mask: CAT_WORLD | CAT_CAR | CAT_WALL,
      },
      density,
      friction: 0.42,
      frictionAir: 0.008,
      restitution: rest,
      label,
    });
    const head = Bodies.circle(x, y - 34, 11, opts(0.0022, "head", 0.38));
    const torso = Bodies.rectangle(x, y - 8, 16, 30, opts(0.0038, "torso", 0.25));
    const armL = Bodies.rectangle(x - 15, y - 14, 16, 7, opts(0.0014, "limb", 0.3));
    const armR = Bodies.rectangle(x + 15, y - 14, 16, 7, opts(0.0014, "limb", 0.3));
    const legL = Bodies.rectangle(x - 5, y + 20, 8, 22, opts(0.0018, "limb", 0.28));
    const legR = Bodies.rectangle(x + 5, y + 20, 8, 22, opts(0.0018, "limb", 0.28));

    const j = (a, pa, b, pb, len = 1, stiff = 0.78) =>
      Constraint.create({
        bodyA: a,
        pointA: pa,
        bodyB: b,
        pointB: pb,
        length: len,
        stiffness: stiff,
        damping: 0.16,
      });

    const parts = [head, torso, armL, armR, legL, legR];
    const joints = [
      j(head, { x: 0, y: 10 }, torso, { x: 0, y: -15 }, 2, 0.88),
      j(armL, { x: 7, y: 0 }, torso, { x: -8, y: -10 }, 1, 0.72),
      j(armR, { x: -7, y: 0 }, torso, { x: 8, y: -10 }, 1, 0.72),
      j(legL, { x: 0, y: -10 }, torso, { x: -5, y: 14 }, 1, 0.82),
      j(legR, { x: 0, y: -10 }, torso, { x: 5, y: 14 }, 1, 0.82),
    ];
    const comp = Composite.create({ label: "ragdoll" });
    Composite.add(comp, [...parts, ...joints]);
    return { head, torso, armL, armR, legL, legR, parts, joints, comp };
  }

  function createCarBody(laneY) {
    const { Bodies } = Matter;
    return Bodies.rectangle(-68, laneY, 88, 36, {
      isStatic: true, // parked offscreen until launched
      collisionFilter: {
        category: CAT_CAR,
        mask: CAT_RAGDOLL, // glides smoothly straight through walls & stairs!
      },
      density: 0.025,
      friction: 0.05,
      restitution: 0.65,
      label: "car",
    });
  }

  function spawnCarHit(targetY = null, fromSecondRound = false) {
    if (!carBody || !engine) return;
    const { Body } = Matter;
    // Pick clean lane matching dummy height (or default lane)
    carLaneY = cfg.mode === "carhit"
      ? ROAD_TOP - 19
      : targetY !== null
        ? Math.max(120, Math.min(FLOOR_TOP - 20, targetY))
        : FLOOR_TOP - 20;
    carDir = 1;
    carSpeed = 16.5;
    carActive = true;
    Body.setStatic(carBody, false);
    Body.setAngle(carBody, 0);
    Body.setAngularVelocity(carBody, 0);
    Body.setPosition(carBody, { x: -56, y: carLaneY });
    Body.setVelocity(carBody, { x: carSpeed, y: 0 });
    say(fromSecondRound ? "இரண்டாவது சுற்று வேன்!!" : "வண்டி ஆரம்பம்!! விருர்ர்!", "#FB923C", 1.5);
  }

  function loadLevel(idx, isSandbox = false) {
    clearPendingTimer();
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
    tumbleTimer = 0;
    physicsAccum = 0;
    hitCooldown = 0;
    carActive = false;
    carSpeed = 0;
    commentText = "";
    commentTimer = 0;
    sparks = [];
    floats = [];
    props = [];
    bumpers = [];
    carBody = null;

    if (!Matter) {
      api.toast("Physics engine missing. Refresh app.");
      return;
    }

    engine = Matter.Engine.create({
      gravity: { x: 0, y: 1.0 },
      positionIterations: 10,
      velocityIterations: 8,
      constraintIterations: 4,
    });
    engine.timing.timeScale = 1.0;

    const { Bodies, Composite } = Matter;
    const worldOpts = {
      isStatic: true,
      friction: 0.55,
      collisionFilter: { category: CAT_WORLD, mask: CAT_RAGDOLL },
    };
    const wallOpts = {
      isStatic: true,
      restitution: 0.45,
      collisionFilter: { category: CAT_WALL, mask: CAT_RAGDOLL },
    };

    // Floor, side walls, and soft ceiling (walls block ragdoll only, never the van!)
    Composite.add(engine.world, [
      Bodies.rectangle(W / 2, FLOOR_TOP + 20, W + 80, 40, { ...worldOpts, label: "floor" }),
      Bodies.rectangle(-16, H / 2, 32, H * 2.2, { ...wallOpts, label: "wall" }),
      Bodies.rectangle(W + 16, H / 2, 32, H * 2.2, { ...wallOpts, label: "wall" }),
      Bodies.rectangle(W / 2, -22, W + 80, 32, { ...wallOpts, label: "ceiling" }),
    ]);

    let startX = 72;
    let startY = 122;

    if (cfg.mode === "carhit") {
      startX = 216;
      startY = ROAD_TOP - 31;
      carLaneY = ROAD_TOP - 19;
      const road = Bodies.rectangle(W / 2, ROAD_Y, W + 40, ROAD_H, { ...worldOpts, label: "floor" });
      Composite.add(engine.world, road);
      props.push({ x: W / 2, y: ROAD_Y, w: W + 40, h: ROAD_H, color: "#334155", kind: "road" });
    } else if (cfg.mode === "rooftop") {
      const roof = Bodies.rectangle(68, 178, 146, 22, { ...worldOpts, label: "roof" });
      const wall = Bodies.rectangle(68, 316, 126, 254, { ...worldOpts, label: "building" });
      Composite.add(engine.world, [roof, wall]);
      props.push({ x: 68, y: 316, w: 126, h: 254, color: cfg.theme.wall, kind: "building" });
      props.push({ x: 68, y: 178, w: 146, h: 22, color: "#94A3B8", kind: "ledge" });
      startX = 112;
      startY = 136;
      carLaneY = FLOOR_TOP - 20;
    } else {
      const top = Bodies.rectangle(52, 168, 108, 22, { ...worldOpts, label: "step" });
      Composite.add(engine.world, top);
      props.push({ x: 52, y: 168, w: 108, h: 22, color: cfg.theme.wall, kind: "step" });
      for (let s = 0; s < cfg.steps; s++) {
        const sx = 112 + s * 38;
        const sy = 198 + s * 42;
        const st = Bodies.rectangle(sx, sy, 48, 20, { ...worldOpts, label: "step" });
        Composite.add(engine.world, st);
        props.push({ x: sx, y: sy, w: 48, h: 20, color: cfg.theme.wall, kind: "step" });
      }
      startX = 72;
      startY = 126;
      carLaneY = FLOOR_TOP - 20;
    }

    // Bouncy bumpers (well-spaced inside arena)
    const bumperSpots = cfg.mode === "carhit"
      ? [
          { x: 300, y: 270 },
          { x: 240, y: 175 },
          { x: 135, y: 160 },
          { x: 295, y: 110 },
        ]
      : [
          { x: 268, y: 185 },
          { x: 304, y: 292 },
          { x: 215, y: 120 },
          { x: 300, y: 110 },
        ];
    for (let b = 0; b < Math.min(cfg.bumpers, bumperSpots.length); b++) {
      const spot = bumperSpots[b];
      const bmp = Bodies.circle(spot.x, spot.y, 18, {
        ...worldOpts,
        restitution: 1.45,
        label: "bumper",
      });
      Composite.add(engine.world, bmp);
      bumpers.push({ x: spot.x, y: spot.y, r: 18, pulse: 0 });
    }

    if (cfg.hasCar) {
      carBody = createCarBody(carLaneY);
      Composite.add(engine.world, carBody);
    }

    dummy = buildRagdoll(startX, startY);
    lastAngle = dummy.torso.angle;
    Composite.add(engine.world, dummy.comp);

    // Freeze dummy gently in place until launch
    engine.gravity.y = 0;

    Matter.Events.on(engine, "collisionStart", (evt) => {
      if (phase !== "tumble" || !dummy) return;
      for (const pair of evt.pairs) {
        const a = pair.bodyA;
        const b = pair.bodyB;
        const aIsPart = dummy.parts.includes(a);
        const bIsPart = dummy.parts.includes(b);
        if (!aIsPart && !bIsPart) continue;
        // Ignore self-collisions
        if (aIsPart && bIsPart) continue;
        const part = aIsPart ? a : b;
        const other = aIsPart ? b : a;
        const dv = Math.hypot(a.velocity.x - b.velocity.x, a.velocity.y - b.velocity.y);
        if (dv < 1.9) continue;

        const isHead = part.label === "head";
        const isBumper = other.label === "bumper";
        const isCar = other.label === "car";
        const pts = Math.round(dv * (isCar ? 38 : isHead ? 30 : isBumper ? 26 : 16));
        score += pts;
        hits += 1;

        const hitPt = pair.collision.supports[0] || part.position;
        for (let k = 0; k < (dv > 7 || isCar ? 12 : 5); k++) {
          const ang = Math.random() * Math.PI * 2;
          const spd = 45 + Math.random() * 125;
          sparks.push({
            x: hitPt.x,
            y: hitPt.y,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd,
            life: 0.55,
            color: isBumper ? "#38BDF8" : isCar ? "#FB923C" : isHead ? "#EF4444" : "#FACC15",
          });
        }
        floats.push({
          x: Math.max(28, Math.min(W - 28, hitPt.x)),
          y: Math.max(26, hitPt.y - 10),
          text: `+${pts}`,
          color: isCar ? "#FDBA74" : isHead ? "#FCA5A5" : "#FDE047",
          life: 0.95,
        });

        if (isBumper) {
          const bm = bumpers.find((bm) => Math.hypot(bm.x - other.position.x, bm.y - other.position.y) < 12);
          if (bm) bm.pulse = 1;
        }

        if (isCar) {
          // Give the ragdoll a hilarious upward + forward launch on van impact!
          for (const p of dummy.parts) {
            Matter.Body.setVelocity(p, {
              x: 11.5 + (Math.random() - 0.5) * 2.5,
              y: -9.8 + (Math.random() - 0.5) * 2.0,
            });
          }
          Matter.Body.setAngularVelocity(dummy.torso, 0.32);
          if (hitCooldown <= 0) {
            hitCooldown = 0.45;
            playSlowMoBoom();
            slowMoTimer = 0.55;
            say(COMMENTS_CAR[Math.floor(Math.random() * COMMENTS_CAR.length)], "#FB923C", 1.7);
          }
        } else if (dv > 7.5 || (isHead && dv > 4.8)) {
          if (hitCooldown <= 0) {
            hitCooldown = 0.35;
            playSlowMoBoom();
            playScreamGasp();
            slowMoTimer = 0.42;
            say(COMMENTS_HEAVY[Math.floor(Math.random() * COMMENTS_HEAVY.length)], "#FCA5A5", 1.55);
          }
        } else {
          playCartoonBonk(Math.min(1, dv / 10));
          if (commentTimer <= 0.2) {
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
    tumbleTimer = 0;
    settleTimer = 0;
    playScreamGasp();

    // Apply velocity to ALL limbs uniformly so joints don't whip backward or freeze
    for (const p of dummy.parts) {
      Matter.Body.setVelocity(p, { x: vx, y: vy });
    }
    Matter.Body.setVelocity(dummy.head, { x: vx * 1.08, y: vy - 0.9 });
    Matter.Body.setAngularVelocity(dummy.torso, vx >= 0 ? 0.24 : -0.24);

    if (withCar && carBody) {
      spawnCarHit(cfg.mode === "carhit" ? ROAD_TOP - 19 : FLOOR_TOP - 20, false);
    } else {
      say("தள்ளி விட்டாச்சு!!", "#38BDF8", 1.25);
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
        if (act === "push") launchPush(cfg.mode === "carhit" ? 6.2 : 8.4, -4.6, false);
        if (act === "car") launchPush(cfg.mode === "carhit" ? 0.4 : 3.2, cfg.mode === "carhit" ? -0.4 : -1.5, true);
        if (act === "reset") loadLevel(levelIdx, sandbox);
      });
    } else {
      api.setControls(`
        <button class="ctrl-btn ${slowMoTimer > 0 ? "active" : ""}" data-act="slow">SLOW-MO</button>
        ${carBody ? `<button class="ctrl-btn danger" data-act="car">CALL VAN!</button>` : ""}
        <button class="ctrl-btn primary" data-act="reset">REPLAY</button>
      `, (act) => {
        if (act === "slow") {
          slowMoTimer = slowMoTimer > 0 ? 0 : 1.4;
          playSlowMoBoom();
          renderControls();
        }
        if (act === "car" && carBody && dummy) {
          spawnCarHit(dummy.torso.position.y, true);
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
    const rawDt = Math.min(dt, 0.033);
    if (hitCooldown > 0) hitCooldown = Math.max(0, hitCooldown - rawDt);

    let timeScale = 1.0;
    if (slowMoTimer > 0) {
      slowMoTimer = Math.max(0, slowMoTimer - rawDt);
      timeScale = 0.34;
    }

    // Keep car gliding horizontally without gravity dropping it below its lane
    if (carBody && carActive) {
      Matter.Body.setPosition(carBody, { x: carBody.position.x, y: carLaneY });
      Matter.Body.setVelocity(carBody, { x: carSpeed * carDir, y: 0 });
      Matter.Body.setAngle(carBody, 0);
      Matter.Body.setAngularVelocity(carBody, 0);
      if (carBody.position.x > W + 90) {
        carActive = false;
        Matter.Body.setStatic(carBody, true);
      }
    }

    // Single clean fixed-step update (no double timeScale freeze!)
    physicsAccum += rawDt * timeScale;
    const FIXED = 1 / 60;
    let steps = 0;
    while (physicsAccum >= FIXED && steps < 3) {
      Matter.Engine.update(engine, FIXED * 1000);
      physicsAccum -= FIXED;
      steps += 1;
    }

    if (phase === "tumble") {
      tumbleTimer += rawDt * timeScale;

      // Track flips cleanly
      const diff = dummy.torso.angle - lastAngle;
      lastAngle = dummy.torso.angle;
      angleAccum += diff;
      if (Math.abs(angleAccum) >= Math.PI * 1.85) {
        flips += 1;
        score += 130;
        angleAccum = 0;
        floats.push({
          x: Math.max(38, Math.min(W - 38, dummy.torso.position.x)),
          y: Math.max(30, dummy.torso.position.y - 26),
          text: "சுழற்சி +130!",
          color: "#38BDF8",
          life: 1.25,
        });
      }

      // Only count settling when NOT in slow-mo and van isn't currently rushing across!
      const maxSpeed = dummy.parts.reduce(
        (m, p) => Math.max(m, Math.hypot(p.velocity.x, p.velocity.y)),
        0
      );
      if (slowMoTimer <= 0 && !carActive && maxSpeed < 0.85) {
        settleTimer += rawDt;
      } else {
        settleTimer = 0;
      }

      if (!sandbox && (settleTimer > 1.65 || tumbleTimer > 11.5)) {
        phase = "done";
        if (score >= cfg.targetScore) {
          playWin();
          const stars = score >= cfg.targetScore * 1.85 ? 3 : score >= cfg.targetScore * 1.3 ? 2 : 1;
          api.onWin({ stars, score, title: "செம சாதனை!" });
        } else {
          api.onLose({ message: `Need ${cfg.targetScore} pts! Drag harder or tap TURBO VAN HIT!` });
          clearPendingTimer();
          autoResetTimer = setTimeout(() => {
            if (phase === "done") loadLevel(levelIdx, sandbox);
          }, 1200);
        }
      }
    }

    if (commentTimer > 0) commentTimer = Math.max(0, commentTimer - rawDt);
    bumpers.forEach((b) => { b.pulse = Math.max(0, b.pulse - rawDt * 3); });
    sparks.forEach((s) => { s.x += s.vx * rawDt; s.y += s.vy * rawDt; s.vy += 260 * rawDt; s.life -= rawDt * 1.6; });
    sparks = sparks.filter((s) => s.life > 0);
    floats.forEach((f) => { f.y -= rawDt * 36; f.life -= rawDt * 1.1; });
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
    ctx.fillRect(0, FLOOR_TOP, W, 14);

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
      } else if (p.kind === "road") {
        ctx.fillStyle = "#FACC15";
        for (let rx = 12; rx < W; rx += 46) {
          ctx.fillRect(rx, p.y - 2, 24, 4);
        }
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

    // Ragdoll dummy (draw joint connectors first so limbs never appear detached)
    if (dummy) {
      ctx.strokeStyle = "#0F172A";
      ctx.lineWidth = 4;
      ctx.lineCap = "round";
      const drawJointLine = (a, b) => {
        ctx.beginPath();
        ctx.moveTo(a.position.x, a.position.y);
        ctx.lineTo(b.position.x, b.position.y);
        ctx.stroke();
      };
      drawJointLine(dummy.head, dummy.torso);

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
      ctx.fillStyle = "#0F172A";
      if (phase === "tumble") {
        ctx.font = "800 8px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("X X", 0, -1);
        ctx.beginPath(); ctx.arc(0, 5, 3, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.beginPath(); ctx.arc(-3.5, -2, 1.8, 0, Math.PI * 2); ctx.arc(3.5, -2, 1.8, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(0, 3, 3.5, 0, Math.PI); ctx.stroke();
      }
      ctx.restore();
    }

    // Turbo Van (drawn on top with motion speed lines!)
    if (carBody && carActive) {
      ctx.save();
      ctx.translate(carBody.position.x, carBody.position.y);
      // Speed streaks behind van
      ctx.strokeStyle = "rgba(255, 255, 255, 0.72)";
      ctx.lineWidth = 2.5;
      for (const sy of [-10, 0, 10]) {
        ctx.beginPath();
        ctx.moveTo(-48, sy);
        ctx.lineTo(-78 - Math.random() * 14, sy);
        ctx.stroke();
      }
      // Body
      ctx.fillStyle = "#EF4444";
      ctx.strokeStyle = "#7F1D1D";
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(-44, -18, 88, 30, 8); ctx.fill(); ctx.stroke();
      // Stripe
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(-42, -1, 84, 4);
      // Windshield
      ctx.fillStyle = "#BAE6FD";
      ctx.beginPath(); ctx.roundRect(12, -14, 24, 12, 3); ctx.fill();
      // Headlight
      ctx.fillStyle = "#FDE047";
      ctx.fillRect(39, 1, 6, 8);
      // Wheels
      ctx.fillStyle = "#0F172A";
      ctx.beginPath(); ctx.arc(-25, 13, 8.5, 0, Math.PI * 2); ctx.arc(25, 13, 8.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#CBD5E1";
      ctx.beginPath(); ctx.arc(-25, 13, 3.6, 0, Math.PI * 2); ctx.arc(25, 13, 3.6, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // Aim slingshot arrow
    if (phase === "aim" && dragStart && dragCurr && dummy) {
      const dx = Math.max(-14, Math.min(14, (dragCurr.x - dragStart.x) * 0.11));
      const dy = Math.max(-12, Math.min(8, (dragCurr.y - dragStart.y) * 0.11));
      const sx = dummy.torso.position.x;
      const sy = dummy.torso.position.y;
      const ex = sx + dx * 8;
      const ey = sy + dy * 8;
      ctx.strokeStyle = "#EF4444";
      ctx.lineWidth = 3.5;
      ctx.setLineDash([6, 4]);
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke();
      ctx.setLineDash([]);
      // Arrowhead
      const ang = Math.atan2(ey - sy, ex - sx);
      ctx.fillStyle = "#EF4444";
      ctx.beginPath();
      ctx.moveTo(ex, ey);
      ctx.lineTo(ex - Math.cos(ang - 0.5) * 10, ey - Math.sin(ang - 0.5) * 10);
      ctx.lineTo(ex - Math.cos(ang + 0.5) * 10, ey - Math.sin(ang + 0.5) * 10);
      ctx.closePath();
      ctx.fill();
    } else if (phase === "aim") {
      ctx.fillStyle = "rgba(15,23,42,0.74)";
      ctx.beginPath(); ctx.roundRect(54, 18, 252, 28, 14); ctx.fill();
      ctx.fillStyle = "#FFFFFF";
      ctx.font = "700 11.5px 'Noto Sans Tamil', Inter, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("Drag to aim or tap PUSH / TURBO VAN!", W / 2, 36);
    }

    // Sparks
    for (const s of sparks) {
      ctx.globalAlpha = Math.max(0, s.life * 1.6);
      ctx.fillStyle = s.color;
      ctx.beginPath(); ctx.arc(s.x, s.y, 3.2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Score floats
    ctx.font = "800 13px 'Noto Sans Tamil', Inter, sans-serif";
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
      ctx.strokeStyle = "rgba(239, 68, 68, 0.72)";
      ctx.lineWidth = 7;
      ctx.strokeRect(3.5, 3.5, W - 7, H - 7);
      ctx.fillStyle = "#EF4444";
      ctx.font = "800 11px Inter, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText("● SLOW-MO", 14, 24);
    }

    // Pure Tamil comedy commentary banner
    if (commentTimer > 0 && commentText) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, commentTimer * 1.4);
      ctx.fillStyle = "rgba(15, 23, 42, 0.9)";
      ctx.beginPath(); ctx.roundRect(18, H - 74, W - 36, 44, 14); ctx.fill();
      ctx.strokeStyle = commentColor;
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.fillStyle = commentColor;
      ctx.font = "700 15.5px 'Noto Sans Tamil', Inter, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(commentText, W / 2, H - 46);
      ctx.restore();
    }
  }

  return {
    logicalWidth: W,
    logicalHeight: H,
    totalLevels: LEVELS.length,
    loadLevel,
    getHint: () => "Drag to aim the dummy at bumpers, or hit TURBO VAN HIT for max bone points & slow-mo Tamil comedy!",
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
        const dx = Math.max(-14, Math.min(14, (x - dragStart.x) * 0.11));
        const dy = Math.max(-12, Math.min(8, (y - dragStart.y) * 0.11));
        if (Math.hypot(dx, dy) > 1.6) launchPush(dx, dy, false);
      }
      dragStart = null;
      dragCurr = null;
    },
    destroy() {
      clearPendingTimer();
    },
  };
}
