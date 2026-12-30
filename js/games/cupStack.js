/* Cup Stack Fail — Build a tall cup/domino tower, then watch a dramatic accidental collapse! */
import { playCartoonBonk, playCupCrash, playSlowMoBoom, playWin } from "../audio.js";

const W = 360;
const H = 460;

const CUP_COLORS = ["#EC4899", "#8B5CF6", "#3B82F6", "#10B981", "#F59E0B", "#EF4444"];

const LEVELS = Array.from({ length: 15 }, (_, i) => ({
  name: [
    "Mini Pyramid", "Wobbly Four", "Tall Stack", "Domino Row", "Double Base",
    "Windy Table", "Swaying Crane", "Tower Five", "Triple Trouble", "Last Cup Fear",
    "Mega Pyramid", "Shaky Desk", "Party Disaster", "Sky Cups", "Crash Legend",
  ][i],
  targetCups: 4 + Math.min(10, Math.floor(i * 0.85)),
  swaySpeed: 1.45 + i * 0.14,
  swayAmp: Math.min(115, 76 + i * 3.5),
  breeze: i >= 4 ? (i % 2 === 0 ? 1 : -1) * (0.00018 * (i - 2)) : 0,
}));

export function createCupStackGame(ctx, api) {
  const Matter = window.Matter;
  let engine = null;
  let levelIdx = 0;
  let sandbox = false;
  let cfg = LEVELS[0];
  let cups = [];
  let dropX = W / 2;
  let clock = 0;
  let placed = 0;
  let phase = "stack"; // stack | hold | fail | done
  let holdT = 0;
  let slowMo = 0;
  let footAnim = 0;
  let msg = "";
  let msgT = 0;
  let lastHud = 0;

  function say(t) { msg = t; msgT = 1.6; }

  function loadLevel(idx, isSandbox = false) {
    sandbox = isSandbox;
    levelIdx = Math.max(0, Math.min(LEVELS.length - 1, idx));
    cfg = LEVELS[levelIdx];
    cups = [];
    clock = 0;
    placed = 0;
    phase = "stack";
    holdT = 0;
    slowMo = 0;
    footAnim = 0;
    msg = "";
    msgT = 0;

    if (!Matter) { api.toast("Physics engine missing."); return; }
    engine = Matter.Engine.create({ gravity: { x: 0, y: 1.0 } });
    // Sturdy party table
    const table = Matter.Bodies.rectangle(W / 2, 404, 290, 22, { isStatic: true, friction: 0.78, label: "table" });
    Matter.Composite.add(engine.world, table);

    Matter.Events.on(engine, "collisionStart", (evt) => {
      if (phase === "fail") {
        for (const p of evt.pairs) {
          if (Math.hypot(p.bodyA.velocity.x - p.bodyB.velocity.x, p.bodyA.velocity.y - p.bodyB.velocity.y) > 2.2) {
            playCupCrash();
            break;
          }
        }
      }
    });

    renderControls();
    updateBanner();
  }

  function dropCup() {
    if (phase !== "stack" || !engine) return;
    const col = CUP_COLORS[placed % CUP_COLORS.length];
    const body = Matter.Bodies.rectangle(dropX, 92, 34, 38, {
      density: 0.0014,
      friction: 0.68,
      restitution: 0.06,
      chamfer: { radius: 4 },
      label: "cup",
    });
    body.cupColor = col;
    Matter.Composite.add(engine.world, body);
    cups.push(body);
    placed += 1;
    playCartoonBonk(0.28);

    if (!sandbox && placed >= cfg.targetCups) {
      phase = "hold";
      holdT = 0;
      say("LAST CUP!! DON'T BREATHE...");
      renderControls();
    }
    updateBanner();
  }

  function triggerAccidentalFail() {
    if (cups.length === 0) return;
    phase = "fail";
    footAnim = 1;
    slowMo = 0.75;
    playSlowMoBoom();
    playCupCrash();
    say(["ஐயோ கால் பட்டுடுச்சு! 😂", "கடைசி கப் போச்சு!", "மொத்தமும் சரிஞ்சுடுச்சு!"][Math.floor(Math.random() * 3)]);
    // Kick bottom-most left cup dramatically!
    const target = cups.reduce((a, b) => (a.position.y > b.position.y ? a : b));
    Matter.Body.setVelocity(target, { x: 11.5, y: -3.2 });
    Matter.Body.setAngularVelocity(target, 0.35);
    renderControls();
  }

  function renderControls() {
    api.setControls(`
      ${phase === "stack" ? `<button class="ctrl-btn primary" data-act="drop">DROP CUP</button>` : ""}
      ${cups.length >= 2 ? `<button class="ctrl-btn danger" data-act="kick">OOPS! KICK</button>` : ""}
      <button class="ctrl-btn" data-act="reset">RESET</button>
    `, (act) => {
      if (act === "drop") dropCup();
      if (act === "kick") triggerAccidentalFail();
      if (act === "reset") loadLevel(levelIdx, sandbox);
    });
  }

  function updateBanner() {
    const fallen = cups.filter((c) => c.position.y > 425).length;
    api.setBanner(`
      <span><strong>${cfg.name}</strong> • Cups: ${placed}/${cfg.targetCups}</span>
      <span>${phase === "fail" ? `Chaos: ${fallen}` : phase === "hold" ? `Hold: ${Math.max(0, 2 - holdT).toFixed(1)}s` : "Tap to Drop!"}</span>
    `);
  }

  function update(dt) {
    if (!engine) return;
    const rawDt = Math.min(dt, 0.032);
    clock += rawDt;
    const scale = slowMo > 0 ? 0.32 : 1;
    if (slowMo > 0) slowMo = Math.max(0, slowMo - rawDt);

    dropX = W / 2 + Math.sin(clock * cfg.swaySpeed) * cfg.swayAmp;

    if (cfg.breeze !== 0 && cups.length > 0 && phase !== "fail") {
      for (const c of cups) Matter.Body.applyForce(c, c.position, { x: cfg.breeze * Math.sin(clock * 1.9), y: 0 });
    }

    Matter.Engine.update(engine, rawDt * 1000 * scale);
    if (footAnim > 0) footAnim = Math.max(0, footAnim - rawDt * 2.2);

    if (phase === "hold") {
      holdT += rawDt;
      const fallen = cups.filter((c) => c.position.y > 420).length;
      if (fallen >= 2) {
        phase = "fail";
        say("OH NO!! IT COLLAPSED!! 😂");
        playCupCrash();
      } else if (holdT >= 2.1 && !sandbox) {
        phase = "done";
        playWin();
        api.onWin({ stars: 3, score: 650 + placed * 140, title: "Perfect Stack! Now try OOPS! KICK!" });
      }
    } else if (phase === "fail" && !sandbox) {
      const fallen = cups.filter((c) => c.position.y > 425).length;
      if (fallen >= Math.ceil(cups.length * 0.65)) {
        phase = "done";
        playWin();
        const stars = fallen >= cups.length - 1 ? 3 : 2;
        api.onWin({ stars, score: 500 + fallen * 180, title: "Hilarious Domino Fail!" });
      }
    }

    if (msgT > 0) msgT = Math.max(0, msgT - rawDt);
    if (performance.now() - lastHud > 90) { lastHud = performance.now(); updateBanner(); }
  }

  function render() {
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#FAF5FF");
    bg.addColorStop(1, "#FCE7F3");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Table
    ctx.fillStyle = "#92400E";
    ctx.strokeStyle = "#451A03";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(W / 2 - 145, 393, 290, 22, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#78350F";
    ctx.fillRect(W / 2 - 115, 415, 16, 46);
    ctx.fillRect(W / 2 + 99, 415, 16, 46);

    // Crane dropper
    if (phase === "stack") {
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(dropX, 0); ctx.lineTo(dropX, 56); ctx.stroke();
      ctx.fillStyle = CUP_COLORS[placed % CUP_COLORS.length];
      ctx.strokeStyle = "#0F172A";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(dropX - 17, 56);
      ctx.lineTo(dropX + 17, 56);
      ctx.lineTo(dropX + 13, 94);
      ctx.lineTo(dropX - 13, 94);
      ctx.closePath();
      ctx.fill(); ctx.stroke();

      // Drop guide line
      ctx.strokeStyle = "rgba(147, 51, 234, 0.25)";
      ctx.setLineDash([4, 6]);
      ctx.beginPath(); ctx.moveTo(dropX, 98); ctx.lineTo(dropX, 392); ctx.stroke();
      ctx.setLineDash([]);
    }

    // Stacked cups
    for (const c of cups) {
      ctx.save();
      ctx.translate(c.position.x, c.position.y);
      ctx.rotate(c.angle);
      ctx.fillStyle = c.cupColor || "#EC4899";
      ctx.strokeStyle = "#0F172A";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-17, -19);
      ctx.lineTo(17, -19);
      ctx.lineTo(13, 19);
      ctx.lineTo(-13, 19);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      // White cup rim
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(-18, -20, 36, 5);
      ctx.restore();
    }

    // Comedy cartoon shoe kick animation!
    if (footAnim > 0) {
      const fx = 28 + (1 - Math.abs(footAnim - 0.5) * 2) * 110;
      ctx.save(); ctx.translate(fx, 376);
      ctx.fillStyle = "#EF4444"; ctx.strokeStyle = "#0F172A"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(-24, -12, 48, 22, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#FFFFFF"; ctx.fillRect(-20, 6, 40, 5);
      ctx.restore();
    }

    if (msgT > 0 && msg) {
      ctx.fillStyle = "rgba(15,23,42,0.88)";
      ctx.beginPath(); ctx.roundRect(30, 18, W - 60, 36, 12); ctx.fill();
      ctx.fillStyle = "#FDE047";
      ctx.font = "700 13px 'Noto Sans Tamil', Inter, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(msg, W / 2, 41);
    }
  }

  return {
    logicalWidth: W,
    logicalHeight: H,
    totalLevels: LEVELS.length,
    loadLevel,
    getHint: () => "Tap anywhere (or DROP CUP) to build a tower. Hold steady to win — or hit OOPS! KICK for a hilarious collapse!",
    update,
    render,
    onPointerDown() { if (phase === "stack") dropCup(); },
    onPointerMove() {},
    onPointerUp() {},
    destroy() {},
  };
}
