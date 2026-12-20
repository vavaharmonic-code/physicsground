/* Shared Canvas Visual FX Engine — particles, screen shake, clouds, atmospheric lighting & confetti */

let particles = [];
let shakeAmount = 0;

export function clearFx() {
  particles = [];
  shakeAmount = 0;
}

export function addShake(amount = 6) {
  shakeAmount = Math.min(14, Math.max(shakeAmount, amount));
}

export function emitBurst(x, y, color = "#FDE047", count = 14, speed = 130, gravity = 180) {
  for (let i = 0; i < count; i++) {
    const a = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
    const spd = speed * (0.45 + Math.random() * 0.85);
    particles.push({
      x,
      y,
      vx: Math.cos(a) * spd,
      vy: Math.sin(a) * spd - 20,
      size: 2.2 + Math.random() * 3.2,
      color,
      life: 0.7 + Math.random() * 0.45,
      maxLife: 1.0,
      gravity,
      shape: Math.random() > 0.45 ? "circle" : "spark",
    });
  }
}

export function emitConfetti(w, h, count = 42) {
  const palette = ["#FACC15", "#38BDF8", "#4ADE80", "#F472B6", "#FB923C", "#A78BFA"];
  for (let i = 0; i < count; i++) {
    particles.push({
      x: w * (0.2 + Math.random() * 0.6),
      y: h * 0.25 + (Math.random() - 0.5) * 40,
      vx: (Math.random() - 0.5) * 260,
      vy: -140 - Math.random() * 140,
      size: 4 + Math.random() * 3.5,
      color: palette[i % palette.length],
      life: 1.4 + Math.random() * 0.7,
      maxLife: 1.9,
      gravity: 260,
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 10,
      shape: "confetti",
    });
  }
}

export function updateFx(dt) {
  if (shakeAmount > 0.1) shakeAmount *= Math.pow(0.015, dt);
  else shakeAmount = 0;

  for (const p of particles) {
    p.vy += p.gravity * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.rot !== undefined) p.rot += p.vr * dt;
    p.life -= dt;
  }
  particles = particles.filter((p) => p.life > 0);
}

export function getShakeOffset() {
  if (shakeAmount <= 0.1) return { x: 0, y: 0 };
  return {
    x: (Math.random() - 0.5) * shakeAmount * 2,
    y: (Math.random() - 0.5) * shakeAmount * 2,
  };
}

export function renderParticles(ctx) {
  for (const p of particles) {
    const a = Math.max(0, Math.min(1, p.life / (p.maxLife * 0.65)));
    ctx.save();
    ctx.globalAlpha = a;
    ctx.translate(p.x, p.y);
    if (p.shape === "confetti") {
      ctx.rotate(p.rot || 0);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.62);
    } else if (p.shape === "spark") {
      const ang = Math.atan2(p.vy, p.vx);
      ctx.rotate(ang);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, p.size * 1.6, p.size * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(0, 0, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

export function renderAtmosphericOverlay(ctx, w, h, gameId, timeSec) {
  ctx.save();
  // Soft cinematic edge vignette
  const darkTheme = gameId === "lens" || gameId === "gravity" || gameId === "echo" || gameId === "pendulum";
  const vig = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.34, w / 2, h / 2, Math.max(w, h) * 0.72);
  vig.addColorStop(0, "rgba(0,0,0,0)");
  vig.addColorStop(1, darkTheme ? "rgba(2, 6, 23, 0.42)" : "rgba(15, 23, 42, 0.14)");
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, w, h);

  // Subtle drifting clouds & warm sun glow for outdoor/sky games
  if (gameId === "bridge" || gameId === "glider" || gameId === "car" || gameId === "bike") {
    const sunX = w * 0.82;
    const sunY = h * 0.13;
    const sunGlow = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, 64);
    sunGlow.addColorStop(0, "rgba(255, 251, 235, 0.78)");
    sunGlow.addColorStop(0.35, "rgba(253, 224, 71, 0.25)");
    sunGlow.addColorStop(1, "rgba(253, 224, 71, 0)");
    ctx.fillStyle = sunGlow;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 64, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "rgba(255, 255, 255, 0.38)";
    for (let i = 0; i < 3; i++) {
      const cx = ((timeSec * (8 + i * 3) + i * 145) % (w + 90)) - 45;
      const cy = 44 + i * 30;
      ctx.beginPath();
      ctx.arc(cx, cy, 14, 0, Math.PI * 2);
      ctx.arc(cx + 16, cy - 4, 17, 0, Math.PI * 2);
      ctx.arc(cx + 34, cy + 2, 13, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Subtle cosmic sheen for space/optics dark chambers
  if (gameId === "gravity" || gameId === "echo") {
    const nebula = ctx.createRadialGradient(w * 0.24, h * 0.2, 8, w * 0.24, h * 0.2, 150);
    nebula.addColorStop(0, gameId === "gravity" ? "rgba(167, 139, 250, 0.18)" : "rgba(56, 189, 248, 0.14)");
    nebula.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = nebula;
    ctx.fillRect(0, 0, w, h);
  }

  // Subtle top specular sheen for stage polish
  const sheen = ctx.createLinearGradient(0, 0, 0, 56);
  sheen.addColorStop(0, "rgba(255,255,255,0.08)");
  sheen.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, w, 56);

  ctx.restore();
}
