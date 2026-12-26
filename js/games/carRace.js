/* Physics Car Race — Matter.js 4-wheel-feel suspension hill climb with fuel, coins & nitro */
import {
  playCoinPickup,
  playFuelPickup,
  playLandingThud,
  playNitroBoost,
  playVehicleCrash,
  playWin,
  setEngineRpm,
  stopEngine,
} from "../audio.js";
import { CAR_LEVELS, buildTerrain } from "../physics/terrain.js";
import { createVehicle } from "../physics/vehicleBuilder.js";

const W = 360;
const H = 460;

export function createCarRaceGame(ctx, api) {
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
  let elapsed = 0;
  let camX = 0;
  let won = false;
  let crashed = false;
  let inAir = false;
  let lastRpmUpdate = 0;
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
    levelIdx = Math.max(0, Math.min(CAR_LEVELS.length - 1, idx));
    levelCfg = CAR_LEVELS[levelIdx];
    input = { gas: false, brake: false, nitro: false };
    fuel = 100;
    nitro = 100;
    coins = 0;
    elapsed = 0;
    camX = 0;
    won = false;
    crashed = false;
    inAir = false;
    floats = [];

    if (!Matter) {
      api.toast("Physics engine failed to load. Please refresh.");
      return;
    }

    engine = Matter.Engine.create({ gravity: { x: 0, y: 1.08 } });
    terrain = buildTerrain(Matter, levelCfg, "car");
    terrain.addToWorld(engine.world);
    vehicle = createVehicle(Matter, "car", 110, 270);
    Matter.Composite.add(engine.world, vehicle.composite);

    // Roof crash detection
    Matter.Events.on(engine, "collisionStart", (evt) => {
      if (won || crashed) return;
      for (const pair of evt.pairs) {
        const a = pair.bodyA;
        const b = pair.bodyB;
        const hitRoof =
          (a === vehicle.crashSensor && b.isStatic) ||
          (b === vehicle.crashSensor && a.isStatic);
        if (hitRoof) {
          crashed = true;
          stopEngine();
          playVehicleCrash();
          api.onLose({ message: "Roof crash! Tap Restart to try again." });
          setTimeout(() => { if (crashed) loadLevel(levelIdx, sandbox); }, 900);
          return;
        }
        const hitWheel =
          (a.label === "wheel" && b.isStatic) ||
          (b.label === "wheel" && a.isStatic);
        if (hitWheel && inAir) {
          inAir = false;
          playLandingThud();
        }
      }
    });

    bindKeys();
    renderControls();
    updateBanner();
  }

  function renderControls() {
    api.setControls(`
      <button class="ctrl-btn hold-btn" data-hold="brake">◀ BRAKE</button>
      <button class="ctrl-btn danger hold-btn" data-hold="nitro">⚡ NITRO</button>
      <button class="ctrl-btn primary hold-btn" data-hold="gas">GAS ▶</button>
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
    const speedKmh = vehicle ? Math.min(180, Math.round(Math.abs(vehicle.chassis.velocity.x) * 11)) : 0;
    const fuelColor = fuel < 25 ? "#EF4444" : fuel < 50 ? "#F59E0B" : "#10B981";
    api.setBanner(`
      <span><strong>${speedKmh} km/h</strong> • Coins: ${coins}</span>
      <span style="display:inline-flex;align-items:center;gap:5px;">
        Fuel <span style="display:inline-block;width:46px;height:7px;background:#E2E8F0;border-radius:99px;overflow:hidden;"><span style="display:block;width:${Math.round(fuel)}%;height:100%;background:${fuelColor};"></span></span>
      </span>
    `);
  }

  function update(dt) {
    if (!engine || !vehicle) return;
    const cDt = Math.min(dt, 0.032);
    elapsed += cDt;

    if (!won && !crashed) {
      const { Body } = Matter;
      const hasFuel = sandbox || fuel > 0;
      const boost = input.nitro && nitro > 0;
      if (boost) nitro = Math.max(0, nitro - cDt * 38);
      else nitro = Math.min(100, nitro + cDt * 8);

      const ang = vehicle.chassis.angle;
      if (input.gas && hasFuel) {
        const target = boost ? 0.62 : vehicle.maxAngularSpeed;
        Body.setAngularVelocity(vehicle.wheelBack, Math.min(target, vehicle.wheelBack.angularVelocity + (boost ? 0.09 : 0.065)));
        Body.setAngularVelocity(vehicle.wheelFront, Math.min(target, vehicle.wheelFront.angularVelocity + (boost ? 0.08 : 0.055)));
        if (!inAir) {
          const push = boost ? 0.014 : 0.0062;
          Body.applyForce(vehicle.chassis, vehicle.chassis.position, {
            x: Math.cos(ang) * push,
            y: Math.sin(ang) * push,
          });
        } else if (boost) {
          Body.applyForce(vehicle.chassis, vehicle.chassis.position, { x: 0.008, y: 0 });
        }
        if (inAir) Body.setAngularVelocity(vehicle.chassis, vehicle.chassis.angularVelocity - 0.003);
        if (!sandbox) fuel = Math.max(0, fuel - cDt * 3.4);
      } else if (input.brake && hasFuel) {
        Body.setAngularVelocity(vehicle.wheelBack, Math.max(-0.28, vehicle.wheelBack.angularVelocity - 0.05));
        Body.setAngularVelocity(vehicle.wheelFront, Math.max(-0.28, vehicle.wheelFront.angularVelocity - 0.045));
        if (inAir) Body.setAngularVelocity(vehicle.chassis, vehicle.chassis.angularVelocity + 0.004);
        if (!sandbox) fuel = Math.max(0, fuel - cDt * 1.4);
      }

      // Check airborne state
      if (Math.abs(vehicle.chassis.velocity.y) > 3.2) inAir = true;

      // Engine RPM sound
      const spd = Math.abs(vehicle.chassis.velocity.x);
      const rpm = Math.min(1, (input.gas ? 0.45 : 0.08) + spd / 14 + (boost ? 0.35 : 0));
      setEngineRpm(rpm, true);

      // Fuel out check
      if (!sandbox && fuel <= 0 && spd < 0.35) {
        crashed = true;
        stopEngine();
        api.onLose({ message: "Out of fuel! Collect red fuel cans along the hills." });
        setTimeout(() => { if (crashed) loadLevel(levelIdx, sandbox); }, 1000);
      }

      // Fell in gap
      if (vehicle.chassis.position.y > 540) {
        crashed = true;
        stopEngine();
        playVehicleCrash();
        api.onLose({ message: "Fell into the gap! Build speed before the ramp." });
        setTimeout(() => { if (crashed) loadLevel(levelIdx, sandbox); }, 800);
      }

      // Collect coins
      const cx = vehicle.chassis.position.x;
      const cy = vehicle.chassis.position.y;
      for (const coin of terrain.coins) {
        if (!coin.collected && Math.hypot(cx - coin.x, cy - coin.y) < 42) {
          coin.collected = true;
          coins += 1;
          playCoinPickup();
          floats.push({ x: coin.x, y: coin.y - 10, text: "+10", color: "#F59E0B", life: 1 });
        }
      }

      // Collect fuel cans
      for (const f of terrain.fuels) {
        if (!f.collected && Math.hypot(cx - f.x, cy - f.y) < 44) {
          f.collected = true;
          fuel = 100;
          nitro = Math.min(100, nitro + 40);
          playFuelPickup();
          floats.push({ x: f.x, y: f.y - 14, text: "FUEL FULL!", color: "#10B981", life: 1.1 });
        }
      }

      // Finish line
      if (!sandbox && cx >= terrain.finishX) {
        won = true;
        stopEngine();
        playWin();
        const stars = coins >= 12 ? 3 : coins >= 6 ? 2 : 1;
        const score = Math.round(700 + coins * 40 + Math.max(0, 60 - elapsed) * 12);
        api.onWin({ stars, score, title: "Hill Climb Complete!", coins, time: elapsed });
      }
    }

    Matter.Engine.update(engine, cDt * 1000);
    camX += (vehicle.chassis.position.x - 105 - camX) * 0.14;

    floats.forEach((fl) => { fl.y -= cDt * 38; fl.life -= cDt * 1.4; });
    floats = floats.filter((fl) => fl.life > 0);

    if (performance.now() - lastRpmUpdate > 100) {
      lastRpmUpdate = performance.now();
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

    // Distant parallax hills
    ctx.fillStyle = th.hill;
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let sx = 0; sx <= W; sx += 24) {
      const hy = 275 + Math.sin((sx + camX * 0.25) * 0.011) * 34;
      ctx.lineTo(sx, hy);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    ctx.save();
    ctx.translate(-camX, 0);

    // Terrain polygon fill
    let started = false;
    ctx.fillStyle = th.ground;
    ctx.beginPath();
    for (let i = 0; i < terrain.points.length; i++) {
      const p = terrain.points[i];
      if (p.inGap || p.inBridge) {
        if (started) {
          ctx.lineTo(terrain.points[i - 1].x, H + 120);
          ctx.closePath();
          ctx.fill();
          ctx.beginPath();
          started = false;
        }
        continue;
      }
      if (!started) {
        ctx.moveTo(p.x, H + 120);
        ctx.lineTo(p.x, p.y);
        started = true;
      } else {
        ctx.lineTo(p.x, p.y);
      }
    }
    if (started) {
      const last = terrain.points[terrain.points.length - 1];
      ctx.lineTo(last.x, H + 120);
      ctx.closePath();
      ctx.fill();
    }

    // Green/orange grass top strip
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

    // Coins
    for (const c of terrain.coins) {
      if (c.collected) continue;
      ctx.fillStyle = "#FACC15";
      ctx.strokeStyle = "#B45309";
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(c.x, c.y, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#FEF08A";
      ctx.beginPath(); ctx.arc(c.x - 2, c.y - 2, 3, 0, Math.PI * 2); ctx.fill();
    }

    // Fuel cans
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

    // Suspension struts
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 4;
    for (const w of [vehicle.wheelBack, vehicle.wheelFront]) {
      ctx.beginPath();
      ctx.moveTo(vehicle.chassis.position.x, vehicle.chassis.position.y);
      ctx.lineTo(w.position.x, w.position.y);
      ctx.stroke();
    }

    // Car chassis (shaded red rally SUV)
    ctx.save();
    ctx.translate(vehicle.chassis.position.x, vehicle.chassis.position.y);
    ctx.rotate(vehicle.chassis.angle);
    // Nitro flame
    if (input.nitro && nitro > 0) {
      ctx.fillStyle = "#38BDF8";
      ctx.beginPath();
      ctx.moveTo(-42, -3); ctx.lineTo(-64 - Math.random() * 10, 4); ctx.lineTo(-42, 9); ctx.closePath(); ctx.fill();
    }
    const bodyGrad = ctx.createLinearGradient(0, -18, 0, 12);
    bodyGrad.addColorStop(0, "#EF4444");
    bodyGrad.addColorStop(1, "#991B1B");
    ctx.fillStyle = bodyGrad;
    ctx.strokeStyle = "#7F1D1D";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-42, -12, 84, 24, 7);
    ctx.fill();
    ctx.stroke();
    // Cabin & windshield
    ctx.fillStyle = "#1E293B";
    ctx.beginPath();
    ctx.moveTo(-26, -12); ctx.lineTo(-14, -27); ctx.lineTo(18, -27); ctx.lineTo(30, -12); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#93C5FD";
    ctx.beginPath();
    ctx.moveTo(4, -24); ctx.lineTo(16, -24); ctx.lineTo(25, -13); ctx.lineTo(4, -13); ctx.closePath(); ctx.fill();
    // Driver head
    ctx.fillStyle = "#FDE68A";
    ctx.beginPath(); ctx.arc(-6, -19, 6.5, 0, Math.PI * 2); ctx.fill();
    // Headlight
    ctx.fillStyle = "#FEF08A";
    ctx.fillRect(38, -5, 5, 6);
    ctx.restore();

    // Wheels with spinning spokes
    for (const w of [vehicle.wheelBack, vehicle.wheelFront]) {
      ctx.save();
      ctx.translate(w.position.x, w.position.y);
      ctx.rotate(w.angle);
      ctx.fillStyle = "#0F172A";
      ctx.beginPath(); ctx.arc(0, 0, vehicle.wheelRadius, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#E2E8F0";
      ctx.beginPath(); ctx.arc(0, 0, 8, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(8, 0); ctx.moveTo(0, -8); ctx.lineTo(0, 8); ctx.stroke();
      ctx.restore();
    }

    // Floating pickups
    ctx.font = "800 13px Inter, sans-serif";
    ctx.textAlign = "center";
    for (const fl of floats) {
      ctx.globalAlpha = Math.max(0, fl.life);
      ctx.fillStyle = fl.color;
      ctx.fillText(fl.text, fl.x, fl.y);
    }
    ctx.globalAlpha = 1;
    ctx.restore();

    // Bottom nitro mini bar overlay inside canvas top-left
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
    totalLevels: CAR_LEVELS.length,
    loadLevel,
    getHint: () => "Use Gas/Brake to climb hills smoothly, collect red fuel cans, and save Nitro for steep climbs or gaps!",
    update,
    render,
    onPointerDown() {},
    onPointerMove() {},
    onPointerUp() {},
    destroy: unbindKeys,
  };
}
