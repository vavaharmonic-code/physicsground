/* Animated mini-canvas "How to Play" Demo player for all 10 Physics Ground games */

export const GAME_DEMOS = {
  lens: {
    title: "Lens & Beam",
    steps: [
      "Drag mirrors, convex lenses, or prisms to move them.",
      "Drag the blue handle (or tap -15°/+15°) to rotate.",
      "Guide the laser through gems into the golden star!",
    ],
    render(ctx, w, h, t) {
      ctx.fillStyle = "#0F172A";
      ctx.fillRect(0, 0, w, h);
      const ang = -0.35 + Math.sin(t * 1.4) * 0.14;
      const mx = 140, my = 52;
      // Emitter
      ctx.fillStyle = "#EF4444";
      ctx.fillRect(14, 42, 22, 20);
      // Incoming beam
      ctx.strokeStyle = "#EF4444";
      ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(36, 52); ctx.lineTo(mx, my); ctx.stroke();
      // Reflected beam
      const rx = mx + Math.cos(ang * 2 + 1.4) * 145;
      const ry = my + Math.sin(ang * 2 + 1.4) * 115;
      ctx.strokeStyle = "#FDE047";
      ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(rx, ry); ctx.stroke();
      // Mirror
      ctx.save(); ctx.translate(mx, my); ctx.rotate(0.75 + Math.sin(t * 1.4) * 0.08);
      ctx.strokeStyle = "#93C5FD"; ctx.lineWidth = 7; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(-26, 0); ctx.lineTo(26, 0); ctx.stroke();
      ctx.restore();
      // Animated touch indicator
      const hx = mx + Math.cos(t * 2) * 8, hy = my + 24;
      ctx.fillStyle = "rgba(56,189,248,0.45)";
      ctx.beginPath(); ctx.arc(hx, hy, 9, 0, Math.PI * 2); ctx.fill();
      // Star
      ctx.fillStyle = "#FACC15";
      ctx.beginPath(); ctx.arc(232, 118, 12 + Math.sin(t * 5) * 1.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#FFFBEB";
      ctx.font = "800 10px Inter, sans-serif"; ctx.textAlign = "center";
      ctx.fillText("★", 232, 122);
    },
  },
  gravity: {
    title: "Gravity Well",
    steps: [
      "Touch and pull back anywhere to aim your probe.",
      "Follow the dashed curve around planets using gravity.",
      "Pass through checkpoints and enter the green portal!",
    ],
    render(ctx, w, h, t) {
      ctx.fillStyle = "#1E1042";
      ctx.fillRect(0, 0, w, h);
      const px = 148, py = 82;
      // Orbit rings
      ctx.strokeStyle = "rgba(196,181,253,0.22)";
      ctx.setLineDash([4, 5]);
      ctx.beginPath(); ctx.arc(px, py, 44, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
      // Planet
      ctx.fillStyle = "#F59E0B";
      ctx.beginPath(); ctx.arc(px, py, 20, 0, Math.PI * 2); ctx.fill();
      // Curved probe path
      const p = (t * 0.45) % 1;
      const x = 32 + p * 218;
      const y = 128 - Math.sin(p * Math.PI) * 92;
      ctx.strokeStyle = "rgba(253,224,71,0.5)";
      ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.moveTo(32, 128); ctx.quadraticCurveTo(140, -10, 250, 128); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = "#38BDF8";
      ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2); ctx.fill();
      // Goal
      ctx.strokeStyle = "#4ADE80"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(250, 126, 12, 0, Math.PI * 2); ctx.stroke();
    },
  },
  pendulum: {
    title: "Pendulum Rhythm",
    steps: [
      "Watch the swinging bob and listen to the beat pulse.",
      "Tap anywhere (or Release) directly above the target.",
      "Hit on the beat for PERFECT chimes and 3 stars!",
    ],
    render(ctx, w, h, t) {
      ctx.fillStyle = "#0F766E";
      ctx.fillRect(0, 0, w, h);
      const ang = Math.sin(t * 2.8) * 0.9;
      const bx = 140 + Math.sin(ang) * 72;
      const by = 16 + Math.cos(ang) * 72;
      ctx.strokeStyle = "#E2E8F0"; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(140, 16); ctx.lineTo(bx, by); ctx.stroke();
      ctx.fillStyle = "#38BDF8";
      ctx.beginPath(); ctx.arc(bx, by, 12, 0, Math.PI * 2); ctx.fill();
      const pulse = Math.abs(Math.sin(t * 2.8));
      ctx.strokeStyle = "#FEF08A"; ctx.lineWidth = 2 + pulse * 2;
      ctx.beginPath(); ctx.arc(140, 124, 18 + pulse * 6, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = "#4ADE80";
      ctx.beginPath(); ctx.arc(140, 124, 11, 0, Math.PI * 2); ctx.fill();
    },
  },
  bridge: {
    title: "Bridge Snap",
    steps: [
      "Select Road or Steel and drag between dots to build.",
      "Make strong triangles underneath to share the load.",
      "Tap TEST LOAD to drive the 3D van across safely!",
    ],
    render(ctx, w, h, t) {
      ctx.fillStyle = "#FED7AA";
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#9A3412";
      ctx.fillRect(0, 96, 48, 60); ctx.fillRect(232, 96, 48, 60);
      // Truss beams
      ctx.strokeStyle = "#10B981"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(48, 96); ctx.lineTo(140, 62); ctx.lineTo(232, 96); ctx.stroke();
      ctx.strokeStyle = "#F59E0B"; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(96, 78); ctx.lineTo(96, 96); ctx.moveTo(140, 62); ctx.lineTo(140, 96); ctx.moveTo(184, 78); ctx.lineTo(184, 96); ctx.stroke();
      ctx.strokeStyle = "#475569"; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(44, 96); ctx.lineTo(236, 96); ctx.stroke();
      // Van driving
      const vx = 24 + ((t * 58) % 232);
      ctx.fillStyle = "#F8FAFC"; ctx.strokeStyle = "#334155"; ctx.lineWidth = 1.5;
      ctx.fillRect(vx - 18, 76, 36, 15); ctx.strokeRect(vx - 18, 76, 36, 15);
      ctx.fillStyle = "#2563EB"; ctx.fillRect(vx - 18, 84, 36, 4);
      ctx.fillStyle = "#0F172A";
      ctx.beginPath(); ctx.arc(vx - 10, 93, 4.5, 0, Math.PI * 2); ctx.arc(vx + 10, 93, 4.5, 0, Math.PI * 2); ctx.fill();
    },
  },
  echo: {
    title: "Echo Pulse",
    steps: [
      "Drag & rotate reflectors around dark foam walls.",
      "Optional: tap the ⚡ icon to sync your phone flash.",
      "Press FIRE PULSE to bounce sonar waves into the bell!",
    ],
    render(ctx, w, h, t) {
      ctx.fillStyle = "#0B1020";
      ctx.fillRect(0, 0, w, h);
      const p = (t * 0.75) % 1;
      const sx = 36, sy = 76, mx = 142, my = 38, bx = 236, by = 104;
      ctx.strokeStyle = "#38BDF8"; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(mx, my); ctx.lineTo(bx, by); ctx.stroke();
      const ox = p < 0.5 ? sx + (mx - sx) * (p * 2) : mx + (bx - mx) * ((p - 0.5) * 2);
      const oy = p < 0.5 ? sy + (my - sy) * (p * 2) : my + (by - my) * ((p - 0.5) * 2);
      ctx.strokeStyle = "rgba(56,189,248,0.6)";
      ctx.beginPath(); ctx.arc(ox, oy, 10 + (p * 20) % 14, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath(); ctx.arc(ox, oy, 5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#E0F2FE"; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(mx - 22, my + 2); ctx.lineTo(mx + 22, my - 4); ctx.stroke();
      ctx.fillStyle = "#FACC15";
      ctx.beginPath(); ctx.arc(bx, by, 12, 0, Math.PI * 2); ctx.fill();
    },
  },
  magnet: {
    title: "Magnet Shift",
    steps: [
      "Tap magnets to cycle N (attract), S (repel), or Off.",
      "Watch the blue trajectory preview dots bend live.",
      "Press LAUNCH to curve around red bars into GOAL!",
    ],
    render(ctx, w, h, t) {
      ctx.fillStyle = "#F1F5FA";
      ctx.fillRect(0, 0, w, h);
      const isN = Math.floor(t) % 2 === 0;
      ctx.strokeStyle = isN ? "rgba(239,68,68,0.3)" : "rgba(25,118,210,0.3)";
      ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.arc(140, 76, 36 + ((t * 18) % 14), 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = isN ? "#EF4444" : "#1976D2";
      ctx.beginPath(); ctx.arc(140, 76, 18, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#FFFFFF"; ctx.font = "800 13px Inter, sans-serif"; ctx.textAlign = "center";
      ctx.fillText(isN ? "N" : "S", 140, 81);
      const p = (t * 0.55) % 1;
      const bx = 30 + p * 220;
      const by = 118 - Math.sin(p * Math.PI) * (isN ? 52 : 84);
      ctx.fillStyle = "#475569";
      ctx.beginPath(); ctx.arc(bx, by, 9, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#10B981"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(248, 114, 11, 0, Math.PI * 2); ctx.stroke();
    },
  },
  glider: {
    title: "Paper Glider & Fan",
    steps: [
      "Tap any fan to select it.",
      "Adjust its angle (-15°/+15°) and wind speed (+/-).",
      "Press LAUNCH to glide safely out the green EXIT!",
    ],
    render(ctx, w, h, t) {
      ctx.fillStyle = "#BAE6FD";
      ctx.fillRect(0, 0, w, h);
      // Fan wind lines
      ctx.strokeStyle = "rgba(255,255,255,0.7)";
      ctx.setLineDash([7, 7]);
      ctx.lineDashOffset = -t * 60;
      ctx.beginPath(); ctx.moveTo(86, 118); ctx.lineTo(132, 34); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = "#0F172A";
      ctx.beginPath(); ctx.arc(82, 122, 15, 0, Math.PI * 2); ctx.fill();
      const p = (t * 0.5) % 1;
      const gx = 24 + p * 226;
      const gy = 90 - Math.sin(p * Math.PI) * 34;
      ctx.save(); ctx.translate(gx, gy); ctx.rotate(-0.15 + p * 0.15);
      ctx.fillStyle = "#FFFFFF"; ctx.strokeStyle = "#0284C7"; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(16, 0); ctx.lineTo(-12, -7); ctx.lineTo(-6, 0); ctx.lineTo(-12, 7); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
      ctx.fillStyle = "#DCFCE7"; ctx.strokeStyle = "#10B981"; ctx.lineWidth = 3;
      ctx.fillRect(246, 36, 18, 52); ctx.strokeRect(246, 36, 18, 52);
    },
  },
  chain: {
    title: "Chain Reaction Box",
    steps: [
      "Drag ramps and spring pads into position.",
      "Use Tilt buttons to angle your ramps cleanly.",
      "Press START to topple the dominoes & hit the switch!",
    ],
    render(ctx, w, h, t) {
      ctx.fillStyle = "#FFFBEB";
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#78350F"; ctx.fillRect(0, 124, w, 28);
      ctx.strokeStyle = "#B45309"; ctx.lineWidth = 6; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(18, 42); ctx.lineTo(106, 86); ctx.stroke();
      const p = (t * 0.6) % 1;
      const bx = 26 + Math.min(1, p * 1.4) * 108;
      const by = 36 + Math.min(1, p * 1.4) * 56;
      ctx.fillStyle = "#1976D2";
      ctx.beginPath(); ctx.arc(bx, Math.min(114, by), 9, 0, Math.PI * 2); ctx.fill();
      for (let i = 0; i < 4; i++) {
        const fall = Math.max(0, Math.min(1.1, (p - 0.52 - i * 0.08) * 5));
        ctx.save(); ctx.translate(154 + i * 20, 124); ctx.rotate(fall);
        ctx.fillStyle = "#F59E0B"; ctx.fillRect(-4, -36, 8, 36);
        ctx.restore();
      }
      ctx.fillStyle = p > 0.85 ? "#10B981" : "#EF4444";
      ctx.beginPath(); ctx.arc(246, 114, 9, 0, Math.PI * 2); ctx.fill();
    },
  },
  car: {
    title: "Physics Car Race",
    steps: [
      "Hold GAS / BRAKE (or Arrow keys / A-D) on slopes.",
      "Collect coins and red Fuel cans to keep driving.",
      "Use NITRO (Space) to blast up steep climbs & gaps!",
    ],
    render(ctx, w, h, t) {
      ctx.fillStyle = "#93C5FD";
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#15803D";
      ctx.beginPath(); ctx.moveTo(0, 116); ctx.quadraticCurveTo(140, 62, 280, 116); ctx.lineTo(280, 152); ctx.lineTo(0, 152); ctx.closePath(); ctx.fill();
      const x = 30 + ((t * 72) % 220);
      const y = 104 - Math.sin(((x) / 280) * Math.PI) * 26;
      ctx.save(); ctx.translate(x, y); ctx.rotate(-0.2 + (x / 280) * 0.4);
      ctx.fillStyle = "#DC2626"; ctx.fillRect(-20, -10, 40, 14);
      ctx.fillStyle = "#0F172A";
      ctx.beginPath(); ctx.arc(-12, 6, 6, 0, Math.PI * 2); ctx.arc(12, 6, 6, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    },
  },
  bike: {
    title: "Stunt Bike Race",
    steps: [
      "Hold GAS to launch fast off steep ramps.",
      "Hold LEAN BACK or LEAN FORWARD mid-air to flip!",
      "Clean flips award bonus NITRO and extra stars.",
    ],
    render(ctx, w, h, t) {
      ctx.fillStyle = "#FDE68A";
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#9A3412";
      ctx.beginPath(); ctx.moveTo(0, 134); ctx.lineTo(95, 92); ctx.lineTo(95, 152); ctx.lineTo(0, 152); ctx.closePath(); ctx.fill();
      const p = (t * 0.65) % 1;
      const x = 30 + p * 218;
      const y = 96 - Math.sin(p * Math.PI) * 56;
      ctx.save(); ctx.translate(x, y); ctx.rotate(-p * Math.PI * 2);
      ctx.fillStyle = "#1976D2"; ctx.fillRect(-16, -6, 32, 10);
      ctx.fillStyle = "#E53935"; ctx.beginPath(); ctx.arc(-3, -14, 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#0F172A"; ctx.beginPath(); ctx.arc(-11, 7, 6, 0, Math.PI * 2); ctx.arc(11, 7, 6, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    },
  },
};
