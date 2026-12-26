/* Stunt Bike Race — Matter.js 2-wheel stunt balance with front/back flips & nitro bonus */
import {
  playCoinPickup,
  playFlipBonus,
  playFuelPickup,
  playLandingThud,
  playNitroBoost,
  playVehicleCrash,
  playWin,
  setEngineRpm,
  stopEngine,
} from "../audio.js";
import { BIKE_LEVELS, buildTerrain } from "../physics/terrain.js";
import { createVehicle } from "../physics/vehicleBuilder.js";

const W = 360;
const H = 460;

export function createBikeRaceGame(ctx, api) {
  const Matter = window.Matter;
  let engine = null;
  let terrain = null;
  let vehicle = null;
  let levelIdx = 0;
  let sandbox = false;
  let levelCfg = null;

  let input = { gas: false, brake: false, nitro: false };
  let fuel = 100;
  let nitro = 100;
  let coins = 0;
  let flips = 0;
  let airRotAccum = 0;
  let grounded = true;
  let elapsed = 0;
  let camX = 0;
  let won = false;
  let crashed = false;
  let lastHud = 0;
  let floats = [];

  function bindKeys() {
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
  }
  function unbindKeys() {
    window.removeEventListener("keydown", onKeyDown);
    window.removeEventListener("keyup", onKeyUp);
    stopEngine();
  }
  function onKeyDown(e) {
    if (e.code === "ArrowRight" || e.code === "KeyD") { input.gas = true; e.preventDefault(); }
    if (e.code === "ArrowLeft" || e.code === "KeyA") { input.brake = true; e.preventDefault(); }
    if (e.code === "Space" || e.code === "ShiftLeft") {
      if (!input.nitro && nitro > 10) playNitroBoost();
      input.nitro = true;
      e.preventDefault();
    }
  }
  function onKeyUp(e) {
    if (e.code === "ArrowRight" || e.code === "KeyD") input.gas = false;
    if (e.code === "ArrowLeft" || e.code === "KeyA") input.brake = false;
    if (e.code === "Space" || e.code === "ShiftLeft") input.nitro = false;
  }

  function loadLevel(idx, isSandbox = false) {
    sandbox = isSandbox;
    levelIdx = Math.max(0, Math.min(BIKE_LEVELS.length - 1, idx));
    levelCfg = BIKE_LEVELS[levelIdx];
    input = { gas: false, brake: false, nitro: false };
    fuel = 100;
    nitro = 100;
    coins = 0;
    flips = 0;
    airRotAccum = 0;
    grounded = true;
    elapsed = 0;
    camX = 0;
    won = false;
    crashed = false;
    floats = [];

    if (!Matter) {
      api.toast("Physics engine failed to load. Please refresh.");
      return;
    }

    engine = Matter.Engine.create({ gravity: { x: 0, y: 1.02 } });
    terrain = buildTerrain(Matter, levelCfg, "bike");
    terrain.addToWorld(engine.world);
    vehicle = createVehicle(Matter, "bike", 115, 292);
    Matter.Composite.add(engine.world, vehicle.composite);
    let wheelContacts = 0;

    Matter.Events.on(engine, "collisionStart", (evt) => {
      if (won || crashed) return;
      for (const pair of evt.pairs) {
        const a = pair.bodyA;
        const b = pair.bodyB;
        const headHit =
          (a === vehicle.crashSensor && b.isStatic) ||
          (b === vehicle.crashSensor && a.isStatic);
        if (headHit && elapsed > 0.35) {
          crashed = true;
          stopEngine();
          playVehicleCrash();
          api.onLose({ message: "Rider crashed! Lean back or forward to land smoothly on wheels." });
          setTimeout(() => { if (crashed) loadLevel(levelIdx, sandbox); }, 900);
          return;
        }
        const wheelHit =
          (a.label === "wheel" && b.isStatic) ||
          (b.label === "wheel" && a.isStatic);
        if (wheelHit) {
          wheelContacts++;
          if (!grounded) {
            grounded = true;
            playLandingThud();
            // Award bonus for full mid-air flips completed
            const fullFlips = Math.floor(Math.abs(airRotAccum) / (Math.PI * 1.7));
            if (fullFlips > 0) {
              flips += fullFlips;
              nitro = Math.min(100, nitro + fullFlips * 35);
              playFlipBonus();
              floats.push({
                x: vehicle.chassis.position.x,
                y: vehicle.chassis.position.y - 38,
                text: `${airRotAccum < 0 ? "BACK" : "FRONT"} FLIP x${fullFlips}! +NITRO`,
                color: "#FDE047",
                life: 1.35,
              });
            }
            airRotAccum = 0;
          }
        }
      }
    });
    Matter.Events.on(engine, "collisionEnd", (evt) => {
      for (const pair of evt.pairs) {
        const a = pair.bodyA;
        const b = pair.bodyB;
        if ((a.label === "wheel" && b.isStatic) || (b.label === "wheel" && a.isStatic)) {
          wheelContacts = Math.max(0, wheelContacts - 1);
          if (wheelContacts === 0) grounded = false;
        }
      }
    });

    bindKeys();
    renderControls();
    updateBanner();
  }

  function renderControls() {
    api.setControls(`
      <button class="ctrl-btn hold-btn" data-hold="brake">◀ LEAN BACK</button>
      <button class="ctrl-btn danger hold-btn" data-hold="nitro">⚡ NITRO</button>
      <button class="ctrl-btn primary hold-btn" data-hold="gas">GAS / LEAN ▶</button>
    `, () => {});
    const ctrlWrap = document.getElementById("gameControls");
    if (!ctrlWrap) return;
    ctrlWrap.querySelectorAll("button[data-hold]").forEach((btn) => {
      const k = btn.dataset.hold;
      const start = (e) => {
        e.preventDefault();
        if (k === "nitro" && !input.nitro && nitro > 10) playNitroBoost();
        input[k] = true;
        btn.classList.add("active");
      };
      const stop = () => {
        input[k] = false;
        btn.classList.remove("active");
      };
      btn.addEventListener("pointerdown", start);
      btn.addEventListener("pointerup", stop);
      btn.addEventListener("pointerleave", stop);
      btn.addEventListener("pointercancel", stop);
    });
  }

  function updateBanner() {
    const spd = vehicle ? Math.min(190, Math.round(Math.abs(vehicle.chassis.velocity.x) * 12)) : 0;
    const tiltDeg = vehicle ? Math.round(((vehicle.chassis.angle * 180) / Math.PI) % 360) : 0;
    api.setBanner(`
      <span><strong>${spd} km/h</strong> • Flips: ${flips} • Coins: ${coins}</span>
      <span>Tilt: ${tiltDeg}°</span>
    `);
  }

  function update(dt) {
    if (!engine || !vehicle) return;
    const cDt = Math.min(dt, 0.032);
    elapsed += cDt;

    if (!won && !crashed) {
      const { Body } = Matter;
      const boost = input.nitro && nitro > 0;
      if (boost) nitro = Math.max(0, nitro - cDt * 34);
      else nitro = Math.min(100, nitro + cDt * 9);

      const ang = vehicle.chassis.angle;
      if (input.gas) {
        const target = boost ? 0.72 : vehicle.maxAngularSpeed;
        Body.setAngularVelocity(vehicle.wheelBack, Math.min(target, vehicle.wheelBack.angularVelocity + 0.085));
        Body.setAngularVelocity(vehicle.wheelFront, Math.min(target * 0.9, vehicle.wheelFront.angularVelocity + 0.065));
        // Reliable tangent drive force when grounded so right arrow zooms smoothly uphill!
        if (grounded) {
          const push = boost ? 0.0115 : 0.0068;
          Body.applyForce(vehicle.chassis, vehicle.chassis.position, {
            x: Math.cos(ang) * push,
            y: Math.sin(ang) * push,
          });
          // Gentle upright stabilization when grounded (no nose-dive!)
          const normAng = Math.atan2(Math.sin(ang), Math.cos(ang));
          if (Math.abs(normAng) > 0.35) {
            Body.setAngularVelocity(vehicle.chassis, vehicle.chassis.angularVelocity - normAng * 0.045);
          }
        } else {
          if (boost) Body.applyForce(vehicle.chassis, vehicle.chassis.position, { x: 0.0055, y: -0.0014 });
          // Mid-air forward flip torque
          Body.setAngularVelocity(vehicle.chassis, Math.min(0.14, vehicle.chassis.angularVelocity + 0.011));
        }
        if (!sandbox) fuel = Math.max(0, fuel - cDt * 2.4);
      } else if (input.brake) {
        Body.setAngularVelocity(vehicle.wheelBack, Math.max(-0.28, vehicle.wheelBack.angularVelocity - 0.06));
        Body.setAngularVelocity(vehicle.wheelFront, Math.max(-0.24, vehicle.wheelFront.angularVelocity - 0.045));
        if (grounded) {
          Body.applyForce(vehicle.chassis, vehicle.chassis.position, {
            x: -Math.cos(ang) * 0.0038,
            y: -Math.sin(ang) * 0.0038,
          });
          Body.setAngularVelocity(vehicle.chassis, Math.max(-0.08, vehicle.chassis.angularVelocity - 0.006));
        } else {
          // Mid-air backflip torque
          Body.setAngularVelocity(vehicle.chassis, Math.max(-0.15, vehicle.chassis.angularVelocity - 0.013));
        }
      }

      if (!grounded) airRotAccum += vehicle.chassis.angularVelocity * (cDt * 60);

      const spd = Math.abs(vehicle.chassis.velocity.x);
      setEngineRpm(Math.min(1, (input.gas ? 0.52 : 0.1) + spd / 13 + (boost ? 0.35 : 0)), true);

      if (vehicle.chassis.position.y > 540) {
        crashed = true;
        stopEngine();
        playVehicleCrash();
        api.onLose({ message: "Missed the landing! Use Nitro off the ramp." });
        setTimeout(() => { if (crashed) loadLevel(levelIdx, sandbox); }, 800);
      }

      // Coins & Fuel
      const cx = vehicle.chassis.position.x;
      const cy = vehicle.chassis.position.y;
      for (const coin of terrain.coins) {
        if (!coin.collected && Math.hypot(cx - coin.x, cy - coin.y) < 42) {
          coin.collected = true;
          coins += 1;
          playCoinPickup();
        }
      }
      for (const f of terrain.fuels) {
        if (!f.collected && Math.hypot(cx - f.x, cy - f.y) < 44) {
          f.collected = true;
          fuel = 100;
          nitro = Math.min(100, nitro + 40);
          playFuelPickup();
        }
      }

      // Finish line
      if (!sandbox && cx >= terrain.finishX) {
        won = true;
        stopEngine();
        playWin();
        const stars = flips >= 2 || coins >= 10 ? 3 : flips >= 1 || coins >= 5 ? 2 : 1;
        const score = Math.round(700 + flips * 280 + coins * 35 + Math.max(0, 55 - elapsed) * 10);
        api.onWin({ stars, score, title: flips > 0 ? `Awesome! ${flips} Flip${flips > 1 ? "s" : ""}!` : "Clean Run!", coins, time: elapsed });
      }
    }

    Matter.Engine.update(engine, cDt * 1000);
    camX += (vehicle.chassis.position.x - 105 - camX) * 0.14;

    floats.forEach((fl) => { fl.y -= cDt * 40; fl.life -= cDt * 1.1; });
    floats = floats.filter((fl) => fl.life > 0);

    if (performance.now() - lastHud > 90) {
      lastHud = performance.now();
      updateBanner();
    }
  }

  function render() {
    if (!terrain || !vehicle) return;
    const th = terrain.theme;

    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, th.skyTop);
    sky.addColorStop(1, th.skyBot);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // Distant hills
    ctx.fillStyle = th.hill;
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let sx = 0; sx <= W; sx += 24) {
      ctx.lineTo(sx, 270 + Math.sin((sx + camX * 0.25) * 0.012) * 32);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    ctx.save();
    ctx.translate(-camX, 0);

    // Ground
    let started = false;
    ctx.fillStyle = th.ground;
    ctx.beginPath();
    for (let i = 0; i < terrain.points.length; i++) {
      const p = terrain.points[i];
      if (p.inGap || p.inBridge) {
        if (started) {
          ctx.lineTo(terrain.points[i - 1].x, H + 120);
          ctx.closePath(); ctx.fill();
          ctx.beginPath(); started = false;
        }
        continue;
      }
      if (!started) { ctx.moveTo(p.x, H + 120); ctx.lineTo(p.x, p.y); started = true; }
      else ctx.lineTo(p.x, p.y);
    }
    if (started) {
      ctx.lineTo(terrain.points[terrain.points.length - 1].x, H + 120);
      ctx.closePath(); ctx.fill();
    }

    ctx.strokeStyle = th.top;
    ctx.lineWidth = 8;
    ctx.lineCap = "round";
    ctx.beginPath();
    let pen = false;
    for (const p of terrain.points) {
      if (p.inGap || p.inBridge) { pen = false; continue; }
      if (!pen) { ctx.moveTo(p.x, p.y); pen = true; }
      else ctx.lineTo(p.x, p.y);
    }
    ctx.stroke();

    // Wooden bridges
    for (const br of terrain.bridges) {
      ctx.fillStyle = "#B45309";
      ctx.strokeStyle = "#78350F";
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(br.x - br.w / 2, br.y - br.h / 2, br.w, br.h, 2); ctx.fill(); ctx.stroke();
    }

    // Coins & fuel
    for (const c of terrain.coins) {
      if (c.collected) continue;
      ctx.fillStyle = "#FACC15";
      ctx.strokeStyle = "#B45309";
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(c.x, c.y, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    for (const f of terrain.fuels) {
      if (f.collected) continue;
      ctx.fillStyle = "#EF4444";
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(f.x - 10, f.y - 12, 20, 24, 4); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#FFFFFF";
      ctx.font = "800 10px Inter, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("F", f.x, f.y + 4);
    }

    // Finish flag
    ctx.strokeStyle = "#0F172A";
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(terrain.finishX, terrain.finishY); ctx.lineTo(terrain.finishX, terrain.finishY - 62); ctx.stroke();
    ctx.fillStyle = "#10B981";
    ctx.beginPath(); ctx.moveTo(terrain.finishX, terrain.finishY - 62); ctx.lineTo(terrain.finishX + 34, terrain.finishY - 48); ctx.lineTo(terrain.finishX, terrain.finishY - 34); ctx.closePath(); ctx.fill();

    // Fork / swingarm links
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 3.5;
    for (const w of [vehicle.wheelBack, vehicle.wheelFront]) {
      ctx.beginPath(); ctx.moveTo(vehicle.chassis.position.x, vehicle.chassis.position.y); ctx.lineTo(w.position.x, w.position.y); ctx.stroke();
    }

    // Dirt Bike + Rider
    ctx.save();
    ctx.translate(vehicle.chassis.position.x, vehicle.chassis.position.y);
    ctx.rotate(vehicle.chassis.angle);
    if (input.nitro && nitro > 0) {
      ctx.fillStyle = "#38BDF8";
      ctx.beginPath(); ctx.moveTo(-28, -2); ctx.lineTo(-54 - Math.random() * 10, 3); ctx.lineTo(-28, 7); ctx.closePath(); ctx.fill();
    }
    // Frame
    ctx.fillStyle = "#1976D2";
    ctx.strokeStyle = "#0F2342";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-26, -3); ctx.lineTo(-10, -10); ctx.lineTo(14, -8); ctx.lineTo(28, -14); ctx.lineTo(24, 0); ctx.lineTo(-20, 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Rider torso & arms
    ctx.strokeStyle = "#0F172A";
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(-6, -10); ctx.lineTo(-3, -24); ctx.lineTo(16, -14); ctx.stroke();
    // Rider helmet
    ctx.fillStyle = "#E53935";
    ctx.strokeStyle = "#FFFFFF";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(-4, -30, 8.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#0F172A";
    ctx.fillRect(-1, -33, 8, 4.5);
    ctx.restore();

    // Wheels
    for (const w of [vehicle.wheelBack, vehicle.wheelFront]) {
      ctx.save();
      ctx.translate(w.position.x, w.position.y);
      ctx.rotate(w.angle);
      ctx.fillStyle = "#0F172A";
      ctx.beginPath(); ctx.arc(0, 0, vehicle.wheelRadius, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#CBD5E1";
      ctx.beginPath(); ctx.arc(0, 0, 7, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(-7, 0); ctx.lineTo(7, 0); ctx.moveTo(0, -7); ctx.lineTo(0, 7); ctx.stroke();
      ctx.restore();
    }

    // Floating stunt bonus text
    ctx.font = "800 14px Inter, sans-serif";
    ctx.textAlign = "center";
    for (const fl of floats) {
      ctx.globalAlpha = Math.max(0, fl.life);
      ctx.fillStyle = fl.color;
      ctx.strokeStyle = "#0F172A";
      ctx.lineWidth = 3;
      ctx.strokeText(fl.text, fl.x, fl.y);
      ctx.fillText(fl.text, fl.x, fl.y);
    }
    ctx.globalAlpha = 1;
    ctx.restore();

    // Nitro HUD bar
    ctx.fillStyle = "rgba(15, 23, 42, 0.55)";
    ctx.beginPath(); ctx.roundRect(10, 10, 88, 12, 6); ctx.fill();
    ctx.fillStyle = "#38BDF8";
    ctx.beginPath(); ctx.roundRect(12, 12, 84 * (nitro / 100), 8, 4); ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "800 8px Inter, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("NITRO", 15, 19);
  }

  return {
    logicalWidth: W,
    logicalHeight: H,
    totalLevels: BIKE_LEVELS.length,
    loadLevel,
    getHint: () => "Hold Gas off ramps, then Lean Back or Forward mid-air to land clean flips for bonus Nitro!",
    update,
    render,
    onPointerDown() {},
    onPointerMove() {},
    onPointerUp() {},
    destroy: unbindKeys,
  };
}
