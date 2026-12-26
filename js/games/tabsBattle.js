/* Wobbly Battle (TABS-inspired) — Goofy wobbly red vs blue capsule ragdoll army simulator! */
import { playArrowTwang, playCartoonBonk, playSlowMoBoom, playWin } from "../audio.js";

const W = 360;
const H = 460;

const CLASSES = {
  brawler: { name: "Brawler", cost: 10, hp: 46, dmg: 10, range: 26, spd: 58, r: 9, color: "#3B82F6", cd: 0.72 },
  shield:  { name: "Shield",  cost: 20, hp: 105, dmg: 8, range: 25, spd: 42, r: 10, color: "#0284C7", cd: 0.9 },
  archer:  { name: "Archer",  cost: 25, hp: 34, dmg: 13, range: 175, spd: 36, r: 8.5, color: "#0D9488", cd: 1.3 },
  giant:   { name: "Giant",   cost: 45, hp: 190, dmg: 24, range: 36, spd: 34, r: 15, color: "#6366F1", cd: 1.15 },
};

const LEVELS = Array.from({ length: 15 }, (_, i) => {
  const budget = 40 + i * 16;
  const enemies = [];
  const count = 3 + i;
  for (let e = 0; e < count; e++) {
    let type = "brawler";
    if (e % 5 === 4 && i >= 3) type = "giant";
    else if (e % 3 === 2 && i >= 1) type = "archer";
    else if (e % 2 === 1 && i >= 2) type = "shield";
    enemies.push({
      type,
      x: 225 + (e % 4) * 32 + ((e * 7) % 10),
      y: 120 + (Math.floor(e / 4) * 64 + (e % 3) * 38) % 240,
    });
  }
  return { name: `Battle ${i + 1}`, budget, enemies };
});

export function createTabsBattleGame(ctx, api) {
  let levelIdx = 0;
  let sandbox = false;
  let cfg = LEVELS[0];
  let selectedClass = "brawler";
  let gold = 60;
  let phase = "setup"; // setup | fight | done
  let units = [];
  let arrows = [];
  let pops = [];
  let slowMo = 0;
  let lastHud = 0;

  function makeUnit(team, type, x, y) {
    const d = CLASSES[type];
    return {
      team, type,
      x, y, vx: 0, vy: 0,
      hp: d.hp, maxHp: d.hp,
      r: d.r,
      wobble: Math.random() * 6,
      tilt: 0,
      atkCd: Math.random() * 0.4,
      dead: false,
      deadTimer: 0,
      hitFlash: 0,
      fallAng: 0,
    };
  }

  function loadLevel(idx, isSandbox = false) {
    sandbox = isSandbox;
    levelIdx = Math.max(0, Math.min(LEVELS.length - 1, idx));
    cfg = LEVELS[levelIdx];
    gold = sandbox ? 999 : cfg.budget;
    phase = "setup";
    units = cfg.enemies.map((e) => makeUnit("red", e.type, e.x, e.y));
    arrows = [];
    pops = [];
    slowMo = 0;
    renderControls();
    updateBanner();
  }

  function renderControls() {
    if (phase === "setup") {
      api.setControls(`
        ${Object.entries(CLASSES).map(([k, v]) => `
          <button class="ctrl-btn ${selectedClass === k ? "active" : ""}" data-cls="${k}">${v.name} ${v.cost}g</button>
        `).join("")}
        <button class="ctrl-btn danger" data-act="clear">CLEAR</button>
        <button class="ctrl-btn success" data-act="fight">⚔ FIGHT!</button>
      `, (act) => {
        if (act === "clear") {
          units = units.filter((u) => u.team === "red");
          gold = sandbox ? 999 : cfg.budget;
          updateBanner();
        }
        if (act === "fight") {
          if (!units.some((u) => u.team === "blue")) {
            api.toast("Tap the LEFT blue side to place your wobbly soldiers first!");
            return;
          }
          phase = "fight";
          renderControls();
        }
      });
      const wrap = document.getElementById("gameControls");
      wrap?.querySelectorAll("button[data-cls]").forEach((b) => {
        b.addEventListener("click", () => { selectedClass = b.dataset.cls; renderControls(); });
      });
    } else {
      api.setControls(`
        <button class="ctrl-btn primary" data-act="reset">NEW BATTLE</button>
      `, () => loadLevel(levelIdx, sandbox));
    }
  }

  function updateBanner() {
    const blues = units.filter((u) => u.team === "blue" && !u.dead).length;
    const reds = units.filter((u) => u.team === "red" && !u.dead).length;
    api.setBanner(
      phase === "setup"
        ? `<span>Gold: <strong>${sandbox ? "∞" : gold}g</strong> • Tap Left to Place</span><span>Blue ${blues} vs Red ${reds}</span>`
        : `<span><strong>WOBBLY WAR!</strong></span><span>Blue ${blues} vs Red ${reds}</span>`
    );
  }

  function spawnPop(x, y, text, color) {
    pops.push({ x, y, text, color, life: 0.9 });
  }

  function update(dt) {
    const rawDt = Math.min(dt, 0.032);
    const scale = slowMo > 0 ? 0.35 : 1;
    if (slowMo > 0) slowMo = Math.max(0, slowMo - rawDt);
    const cDt = rawDt * scale;

    if (phase === "fight") {
      const alive = units.filter((u) => !u.dead);
      for (const u of alive) {
        const d = CLASSES[u.type];
        u.wobble += cDt * (u.type === "giant" ? 5 : 10);
        u.hitFlash = Math.max(0, u.hitFlash - cDt * 4);
        u.atkCd = Math.max(0, u.atkCd - cDt);

        // Find nearest enemy
        let best = null, bestDist = Infinity;
        for (const o of alive) {
          if (o.team === u.team) continue;
          const dist = Math.hypot(o.x - u.x, o.y - u.y);
          if (dist < bestDist) { bestDist = dist; best = o; }
        }
        if (best) {
          const dx = best.x - u.x, dy = best.y - u.y;
          const ang = Math.atan2(dy, dx);
          if (bestDist > d.range) {
            u.vx += Math.cos(ang) * d.spd * cDt * 4.2;
            u.vy += Math.sin(ang) * d.spd * cDt * 4.2;
            // Funny stumbling wobbly walk!
            u.tilt = Math.sin(u.wobble) * 0.28;
          } else if (u.atkCd <= 0) {
            u.atkCd = d.cd * (0.85 + Math.random() * 0.3);
            if (u.type === "archer") {
              playArrowTwang();
              arrows.push({
                team: u.team, x: u.x, y: u.y - 8,
                vx: Math.cos(ang) * 235, vy: Math.sin(ang) * 235 - 35,
                dmg: d.dmg, life: 1.4,
              });
            } else {
              playCartoonBonk(u.type === "giant" ? 0.95 : 0.45);
              best.hp -= d.dmg;
              best.hitFlash = 1;
              const kb = u.type === "giant" ? 130 : u.type === "shield" ? 95 : 65;
              best.vx += Math.cos(ang) * kb;
              best.vy += Math.sin(ang) * kb;
              u.tilt = (u.team === "blue" ? 0.55 : -0.55);
              if (Math.random() < 0.35) spawnPop(best.x, best.y - 16, ["BONK!", "OOF!", "POW!", "YEET!"][Math.floor(Math.random() * 4)], "#FDE047");
              if (best.hp <= 0) {
                best.dead = true;
                best.fallAng = u.team === "blue" ? 1.5 : -1.5;
                if (best.type === "giant") { slowMo = 0.45; playSlowMoBoom(); }
              }
            }
          }
        }

        // Soft separation so crowds bump comically
        for (const o of alive) {
          if (o === u) continue;
          const dx = u.x - o.x, dy = u.y - o.y;
          const dist = Math.hypot(dx, dy) || 1;
          const minD = u.r + o.r + 3;
          if (dist < minD) {
            const push = (minD - dist) * 14 * cDt;
            u.vx += (dx / dist) * push * 8;
            u.vy += (dy / dist) * push * 8;
          }
        }

        u.vx *= 0.88;
        u.vy *= 0.88;
        u.x = Math.max(16, Math.min(W - 16, u.x + u.vx * cDt));
        u.y = Math.max(46, Math.min(H - 28, u.y + u.vy * cDt));
      }

      // Arrows
      for (const a of arrows) {
        a.vy += 80 * cDt;
        a.x += a.vx * cDt;
        a.y += a.vy * cDt;
        a.life -= cDt;
        for (const u of units) {
          if (u.dead || u.team === a.team) continue;
          if (Math.hypot(u.x - a.x, u.y - 6 - a.y) < u.r + 6) {
            u.hp -= a.dmg;
            u.hitFlash = 1;
            u.vx += Math.sign(a.vx) * 45;
            a.life = 0;
            playCartoonBonk(0.35);
            spawnPop(u.x, u.y - 16, "PING!", "#38BDF8");
            if (u.hp <= 0) { u.dead = true; u.fallAng = Math.sign(a.vx) * 1.45; }
            break;
          }
        }
      }
      arrows = arrows.filter((a) => a.life > 0);

      // Check win / lose
      const blues = units.filter((u) => u.team === "blue" && !u.dead).length;
      const reds = units.filter((u) => u.team === "red" && !u.dead).length;
      if (!sandbox && reds === 0) {
        phase = "done";
        slowMo = 0.6;
        playWin();
        const stars = blues >= 3 ? 3 : blues >= 2 ? 2 : 1;
        api.onWin({ stars, score: 650 + blues * 180 + levelIdx * 60, title: "Blue Army Wins!" });
      } else if (!sandbox && blues === 0) {
        phase = "done";
        api.onLose({ message: "Red wobblers won! Mix Shields in front and Archers behind." });
        setTimeout(() => { if (phase === "done") loadLevel(levelIdx, sandbox); }, 1100);
      }
    }

    units.filter((u) => u.dead).forEach((u) => { u.deadTimer += cDt; });
    pops.forEach((p) => { p.y -= rawDt * 34; p.life -= rawDt * 1.3; });
    pops = pops.filter((p) => p.life > 0);

    if (performance.now() - lastHud > 100) { lastHud = performance.now(); updateBanner(); }
  }

  function render() {
    // Meadow arena
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#86EFAC");
    g.addColorStop(1, "#4ADE80");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    // Subtle field lines
    ctx.strokeStyle = "rgba(255,255,255,0.45)";
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 8]);
    ctx.beginPath(); ctx.moveTo(W / 2, 16); ctx.lineTo(W / 2, H - 16); ctx.stroke();
    ctx.setLineDash([]);

    if (phase === "setup") {
      ctx.fillStyle = "rgba(37, 99, 235, 0.14)";
      ctx.fillRect(8, 16, W / 2 - 12, H - 32);
      ctx.fillStyle = "#1E3A8A";
      ctx.font = "800 11px Inter, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("TAP TO DEPLOY BLUE TEAM", W * 0.25, 34);
    }

    // Sort by y for clean depth
    const sorted = [...units].sort((a, b) => a.y - b.y);
    for (const u of sorted) {
      ctx.save();
      ctx.translate(u.x, u.y);
      const bob = u.dead ? 0 : Math.abs(Math.sin(u.wobble)) * 3;
      ctx.fillStyle = "rgba(15,23,42,0.18)";
      ctx.beginPath(); ctx.ellipse(0, 10, u.r * 0.9, 4.2, 0, 0, Math.PI * 2); ctx.fill();

      ctx.rotate(u.dead ? u.fallAng : u.tilt);
      ctx.globalAlpha = u.dead ? Math.max(0.28, 1 - u.deadTimer * 0.25) : 1;

      const bodyCol = u.hitFlash > 0.2 ? "#FFFFFF" : (u.team === "blue" ? CLASSES[u.type].color : "#DC2626");
      // Capsule body
      ctx.fillStyle = bodyCol;
      ctx.strokeStyle = "#0F172A";
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.roundRect(-u.r * 0.65, -u.r * 1.4 - bob, u.r * 1.3, u.r * 1.85, u.r * 0.55); ctx.fill(); ctx.stroke();

      // Giant crown / Shield / Bow
      if (u.type === "shield") {
        ctx.fillStyle = "#CBD5E1";
        ctx.beginPath(); ctx.roundRect(u.team === "blue" ? 4 : -11, -13 - bob, 7, 17, 2); ctx.fill(); ctx.stroke();
      } else if (u.type === "archer") {
        ctx.strokeStyle = "#78350F"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(u.team === "blue" ? 6 : -6, -8 - bob, 8, -1.1, 1.1, u.team === "red"); ctx.stroke();
      }

      // Goofy TABS eyes!
      ctx.fillStyle = "#FFFFFF";
      const ex = u.team === "blue" ? 2 : -2;
      ctx.beginPath(); ctx.arc(ex - 2.6, -u.r * 1.0 - bob, 2.8, 0, Math.PI * 2); ctx.arc(ex + 2.6, -u.r * 1.0 - bob, 2.8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#0F172A";
      ctx.beginPath(); ctx.arc(ex - 2.0, -u.r * 1.0 - bob, 1.2, 0, Math.PI * 2); ctx.arc(ex + 3.2, -u.r * 1.0 - bob, 1.2, 0, Math.PI * 2); ctx.fill();

      // Tiny HP bar when hurt
      if (!u.dead && u.hp < u.maxHp) {
        ctx.rotate(-(u.dead ? u.fallAng : u.tilt));
        ctx.fillStyle = "rgba(15,23,42,0.55)";
        ctx.fillRect(-10, -u.r * 1.9 - bob - 6, 20, 3.5);
        ctx.fillStyle = u.team === "blue" ? "#38BDF8" : "#F87171";
        ctx.fillRect(-10, -u.r * 1.9 - bob - 6, 20 * Math.max(0, u.hp / u.maxHp), 3.5);
      }
      ctx.restore();
    }

    // Arrows
    ctx.strokeStyle = "#1E293B";
    ctx.lineWidth = 2.2;
    for (const a of arrows) {
      const ang = Math.atan2(a.vy, a.vx);
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(a.x - Math.cos(ang) * 14, a.y - Math.sin(ang) * 14); ctx.stroke();
    }

    // Comic pops
    ctx.font = "800 13px Inter, sans-serif";
    ctx.textAlign = "center";
    for (const p of pops) {
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      ctx.strokeStyle = "#0F172A";
      ctx.lineWidth = 3;
      ctx.strokeText(p.text, p.x, p.y);
      ctx.fillText(p.text, p.x, p.y);
    }
    ctx.globalAlpha = 1;
  }

  return {
    logicalWidth: W,
    logicalHeight: H,
    totalLevels: LEVELS.length,
    loadLevel,
    getHint: () => "Pick Brawler, Shield, Archer or Giant, tap the blue side to place them, then smash FIGHT!",
    update,
    render,
    onPointerDown(x, y) {
      if (phase !== "setup") return;
      if (x > W / 2 - 6) { api.toast("Place your soldiers on the LEFT blue side!"); return; }
      const d = CLASSES[selectedClass];
      if (!sandbox && gold < d.cost) { api.toast(`Need ${d.cost}g!`); return; }
      if (!sandbox) gold -= d.cost;
      units.push(makeUnit("blue", selectedClass, x, Math.max(52, Math.min(H - 36, y))));
      playCartoonBonk(0.28);
      updateBanner();
    },
    onPointerMove() {},
    onPointerUp() {},
    destroy() {},
  };
}
