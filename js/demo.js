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
  ragdoll: {
    title: "Ragdoll Dismount",
    steps: [
      "Drag anywhere to aim your push, or tap TURBO VAN HIT!",
      "Big crashes trigger dramatic slow-mo & fun popups.",
      "Rack up bone hits, flips & bumper combos for 3 stars!",
    ],
    render(ctx, w, h, t) {
      ctx.fillStyle = "#FFEDD5"; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#475569";
      for (let i = 0; i < 4; i++) ctx.fillRect(i * 42, 42 + i * 26, 62, 110);
      const p = (t * 0.65) % 1;
      const x = 44 + p * 185, y = 32 + p * 100;
      ctx.save(); ctx.translate(x, y); ctx.rotate(p * Math.PI * 4);
      ctx.fillStyle = "#F97316"; ctx.fillRect(-7, -12, 14, 24);
      ctx.fillStyle = "#FDE047"; ctx.beginPath(); ctx.arc(0, -18, 8, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      ctx.fillStyle = "#0F172A"; ctx.font = "800 12px Inter, sans-serif"; ctx.textAlign = "center";
      ctx.fillText("WHOA! BIG HIT!", 195, 34);
    },
  },
  wheels: {
    title: "Wheel Chaos",
    steps: [
      "Switch between Cycle, Wheelchair, or Segway anytime.",
      "Use GAS, LEAN & JUMP to clear spikes, gaps & spinning saws.",
      "Survive comic part-pops all the way to the GOAL flag!",
    ],
    render(ctx, w, h, t) {
      ctx.fillStyle = "#DCFCE7"; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#15803D"; ctx.fillRect(0, 116, w, 36);
      const x = 34 + ((t * 78) % 210);
      const jump = Math.max(0, Math.sin((x - 100) * 0.045) * 44);
      ctx.fillStyle = "#94A3B8"; ctx.beginPath(); ctx.arc(148, 108, 16, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#16A34A"; ctx.fillRect(x - 14, 92 - jump, 28, 14);
      ctx.fillStyle = "#0F172A"; ctx.beginPath(); ctx.arc(x - 10, 108 - jump, 6, 0, Math.PI * 2); ctx.arc(x + 10, 108 - jump, 6, 0, Math.PI * 2); ctx.fill();
    },
  },
  tabs: {
    title: "Wobbly Battle",
    steps: [
      "Pick Brawler, Shield, Archer, or Giant with your Gold.",
      "Tap the LEFT blue zone to deploy your wobbly squad.",
      "Hit ⚔ FIGHT and watch the hilarious ragdoll battle!",
    ],
    render(ctx, w, h, t) {
      ctx.fillStyle = "#86EFAC"; ctx.fillRect(0, 0, w, h);
      const wob = Math.sin(t * 7) * 0.28;
      const push = Math.abs(Math.sin(t * 2)) * 28;
      ctx.save(); ctx.translate(92 + push, 82); ctx.rotate(wob);
      ctx.fillStyle = "#2563EB"; ctx.fillRect(-10, -22, 20, 38); ctx.restore();
      ctx.save(); ctx.translate(188 - push, 82); ctx.rotate(-wob);
      ctx.fillStyle = "#DC2626"; ctx.fillRect(-12, -26, 24, 44); ctx.restore();
      ctx.fillStyle = "#FDE047"; ctx.font = "800 13px Inter, sans-serif"; ctx.textAlign = "center";
      ctx.fillText("BONK!", 140, 38);
    },
  },
  bottle: {
    title: "Bottle Flip Twist",
    steps: [
      "Swipe UP (or tap FLIP IT!) to launch the sloshing bottle.",
      "Watch out for spinning fan wind gusts mid-air!",
      "Land upright on the target shelf to clear each stage.",
    ],
    render(ctx, w, h, t) {
      ctx.fillStyle = "#E0F2FE"; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#92400E"; ctx.fillRect(96, 118, 96, 14);
      const p = (t * 0.6) % 1;
      const y = 94 - Math.sin(p * Math.PI) * 58;
      ctx.save(); ctx.translate(144, y); ctx.rotate(p * Math.PI * 2);
      ctx.fillStyle = "#BAE6FD"; ctx.strokeStyle = "#334155"; ctx.lineWidth = 2;
      ctx.fillRect(-9, -16, 18, 32); ctx.strokeRect(-9, -16, 18, 32);
      ctx.fillStyle = "#0EA5E9"; ctx.fillRect(-8, 2, 16, 13);
      ctx.restore();
    },
  },
  cupstack: {
    title: "Cup Stack Fail",
    steps: [
      "Tap anywhere when the swaying cup lines up with your tower.",
      "Hold steady after the last cup to win a Perfect Stack.",
      "Or smash OOPS! KICK for a hilarious domino crash!",
    ],
    render(ctx, w, h, t) {
      ctx.fillStyle = "#FCE7F3"; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#92400E"; ctx.fillRect(50, 122, 180, 12);
      ctx.fillStyle = "#EC4899"; ctx.fillRect(108, 90, 24, 32);
      ctx.fillStyle = "#8B5CF6"; ctx.fillRect(142, 90, 24, 32);
      const sx = 140 + Math.sin(t * 2.5) * 46;
      ctx.fillStyle = "#3B82F6"; ctx.fillRect(sx - 12, 26, 24, 30);
    },
  },
  hammer: {
    title: "Hammer Climb",
    steps: [
      "Drag around the pot climber to swing the steel hammer.",
      "Hook ledges above and push DOWN to vault upward!",
      "Big falls trigger slow-mo and funny comeback popups!",
    ],
    render(ctx, w, h, t) {
      ctx.fillStyle = "#E0F2FE"; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#475569"; ctx.fillRect(36, 108, 104, 44); ctx.fillRect(148, 66, 98, 86);
      const a = -0.9 + Math.sin(t * 2.6) * 0.55;
      ctx.strokeStyle = "#92400E"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(116, 92); ctx.lineTo(116 + Math.cos(a) * 52, 92 + Math.sin(a) * 52); ctx.stroke();
      ctx.fillStyle = "#1E293B"; ctx.beginPath(); ctx.arc(116, 98, 13, 0, Math.PI); ctx.fill();
      ctx.fillStyle = "#FDE68A"; ctx.beginPath(); ctx.arc(116, 82, 6, 0, Math.PI * 2); ctx.fill();
    },
  },
  magbot: {
    title: "MagBot Lab",
    steps: [
      "Tap magnets to cycle N (PULL), S (PUSH), or OFF.",
      "Hit yellow KEY switches to unlock blocking gates.",
      "Guide MagBot past red laser barriers into GOAL!",
    ],
    render(ctx, w, h, t) {
      ctx.fillStyle = "#0B1220"; ctx.fillRect(0, 0, w, h);
      const bx = 66 + Math.abs(Math.sin(t * 1.4)) * 140;
      ctx.fillStyle = "#EF4444"; ctx.beginPath(); ctx.arc(54, 76, 16, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#2563EB"; ctx.beginPath(); ctx.arc(226, 76, 16, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#38BDF8"; ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.moveTo(54, 76); ctx.lineTo(226, 76); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = "#E2E8F0"; ctx.strokeStyle = "#38BDF8"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(bx, 76, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    },
  },
  gravrun: {
    title: "Gravity Flip Run",
    steps: [
      "Tap anywhere or press Spacebar to invert gravity.",
      "Dodge floor spikes, ceiling spikes & moving drones.",
      "Grab Energy Cores and beat your endless best distance!",
    ],
    render(ctx, w, h, t) {
      ctx.fillStyle = "#0A0F1F"; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#38BDF8"; ctx.fillRect(0, 22, w, 4); ctx.fillRect(0, 126, w, 4);
      const up = Math.sin(t * 2.2) > 0;
      const py = up ? 38 : 114;
      ctx.fillStyle = "#38BDF8"; ctx.fillRect(62, py - 10, 20, 20);
      const ox = 280 - ((t * 110) % 280);
      ctx.fillStyle = "#EF4444";
      ctx.beginPath(); ctx.moveTo(ox - 12, 126); ctx.lineTo(ox, 92); ctx.lineTo(ox + 12, 126); ctx.fill();
    },
  },
  buoyancy: {
    title: "Density Tank",
    steps: [
      "Pour Oil (0.7), Water (1.0), Brine (1.2), or Syrup (1.45).",
      "Liquids auto-stratify by density with real buoyancy!",
      "Hold the target sphere steady inside the green zone.",
    ],
    render(ctx, w, h, t) {
      ctx.fillStyle = "#F0F9FF"; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "rgba(250,204,21,0.75)"; ctx.fillRect(72, 46, 136, 30);
      ctx.fillStyle = "rgba(56,189,248,0.75)"; ctx.fillRect(72, 76, 136, 30);
      ctx.fillStyle = "rgba(180,83,9,0.82)"; ctx.fillRect(72, 106, 136, 30);
      const by = 76 + Math.sin(t * 2.4) * 14;
      ctx.fillStyle = "#4F46E5"; ctx.beginPath(); ctx.arc(140, by, 14, 0, Math.PI * 2); ctx.fill();
    },
  },
  swing: {
    title: "Pendulum Swing",
    steps: [
      "Hold anywhere (or Space) to hook an overhead anchor.",
      "Follow the yellow dotted release arc across wind zones!",
      "Switch Light / Normal / Heavy mass to beat strong gusts.",
    ],
    render(ctx, w, h, t) {
      ctx.fillStyle = "#0F172A"; ctx.fillRect(0, 0, w, h);
      const a = Math.sin(t * 2.4) * 0.9;
      const bx = 140 + Math.sin(a) * 68, by = 22 + Math.cos(a) * 68;
      ctx.strokeStyle = "#E2E8F0"; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(140, 22); ctx.lineTo(bx, by); ctx.stroke();
      ctx.fillStyle = "#38BDF8"; ctx.beginPath(); ctx.arc(140, 22, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#F59E0B"; ctx.beginPath(); ctx.arc(bx, by, 9, 0, Math.PI * 2); ctx.fill();
    },
  },
  prism: {
    title: "Prism & Shadow",
    steps: [
      "Drag & rotate mirrors, RGB prisms & dark blockers.",
      "Split white lasers into Red, Green & Blue beams!",
      "Cast shadows to keep SHADE sensors completely dark.",
    ],
    render(ctx, w, h, t) {
      ctx.fillStyle = "#090E1A"; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "#FFFFFF"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(16, 76); ctx.lineTo(120, 76); ctx.stroke();
      const spread = 32 + Math.sin(t * 2) * 8;
      ctx.strokeStyle = "#F87171"; ctx.beginPath(); ctx.moveTo(120, 76); ctx.lineTo(256, 76 - spread); ctx.stroke();
      ctx.strokeStyle = "#4ADE80"; ctx.beginPath(); ctx.moveTo(120, 76); ctx.lineTo(256, 76); ctx.stroke();
      ctx.strokeStyle = "#38BDF8"; ctx.beginPath(); ctx.moveTo(120, 76); ctx.lineTo(256, 76 + spread); ctx.stroke();
      ctx.fillStyle = "rgba(186,230,253,0.45)";
      ctx.beginPath(); ctx.moveTo(120, 44); ctx.lineTo(94, 102); ctx.lineTo(146, 102); ctx.closePath(); ctx.fill();
    },
  },
  magrail: {
    title: "MagLev Rail",
    steps: [
      "Tap upper or lower half to hop between MagLev rails.",
      "Tap POLARITY (or Space) to match N (Red) or S (Blue) gates.",
      "Grab yellow coins and reach the green Dock across 25 levels!",
    ],
    render(ctx, w, h, t) {
      ctx.fillStyle = "#071021"; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#38BDF8"; ctx.fillRect(0, 48, w, 4); ctx.fillRect(0, 108, w, 4);
      const top = Math.sin(t * 2.2) > 0;
      const py = top ? 36 : 96;
      ctx.fillStyle = top ? "#EF4444" : "#2563EB";
      ctx.beginPath(); ctx.roundRect(54, py - 10, 38, 20, 9); ctx.fill();
      const gx = 280 - ((t * 100) % 280);
      ctx.strokeStyle = "#EF4444"; ctx.lineWidth = 3;
      ctx.strokeRect(gx, 18, 22, 42);
    },
  },
  dipolesling: {
    title: "Dipole Slingshot",
    steps: [
      "Pull backward to aim with live curved magnetic preview.",
      "Tap any N/S pole before launching to flip polarity.",
      "Collect ALL yellow Flux Cores before hitting GOAL!",
    ],
    render(ctx, w, h, t) {
      ctx.fillStyle = "#1E1B4B"; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#EF4444"; ctx.beginPath(); ctx.arc(105, 76, 14, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#2563EB"; ctx.beginPath(); ctx.arc(185, 76, 14, 0, Math.PI * 2); ctx.fill();
      const p = (t * 0.65) % 1;
      const bx = 30 + p * 220, by = 115 - Math.sin(p * Math.PI) * 78;
      ctx.fillStyle = "#CBD5E1"; ctx.beginPath(); ctx.arc(bx, by, 8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#FACC15"; ctx.beginPath(); ctx.arc(145, 38, 7, 0, Math.PI * 2); ctx.fill();
    },
  },
  ferrodrops: {
    title: "Ferrofluid Lab",
    steps: [
      "Press & drag anywhere to steer your live magnet.",
      "Switch PULL (N) / PUSH (S) or fire BLAST PULSE!",
      "Guide liquid-metal drops around red spikes into the Beaker.",
    ],
    render(ctx, w, h, t) {
      ctx.fillStyle = "#E2E8F0"; ctx.fillRect(0, 0, w, h);
      const mx = 100 + Math.sin(t * 1.8) * 52, my = 66 + Math.cos(t * 2.1) * 20;
      ctx.fillStyle = "#EF4444"; ctx.beginPath(); ctx.arc(mx, my, 12, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#0F172A";
      for (let i = 0; i < 6; i++) {
        ctx.beginPath(); ctx.arc(mx - 22 + Math.cos(t * 3 + i) * 14, my + 24 + Math.sin(t * 2 + i) * 10, 6, 0, Math.PI * 2); ctx.fill();
      }
      ctx.strokeStyle = "#0F172A"; ctx.lineWidth = 3;
      ctx.strokeRect(204, 86, 52, 46);
    },
  },
  magstack: {
    title: "MagFloat Stack",
    steps: [
      "Tap to drop N/S magnetic bars onto the base.",
      "Opposite poles (N+S) snap firmly together!",
      "Same poles (N+N / S+S) LEVITATE on cushions for 3 stars!",
    ],
    render(ctx, w, h, t) {
      ctx.fillStyle = "#0F172A"; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#475569"; ctx.fillRect(92, 114, 96, 18);
      ctx.fillStyle = "#EF4444"; ctx.fillRect(104, 94, 72, 18);
      const fy = 60 + Math.sin(t * 4) * 5;
      ctx.fillStyle = "#EF4444"; ctx.strokeStyle = "#38BDF8"; ctx.lineWidth = 2;
      ctx.fillRect(104, fy, 72, 18); ctx.strokeRect(104, fy, 72, 18);
    },
  },
  shadowbalance: {
    title: "Shadow Balance",
    steps: [
      "Drag the yellow Torch and Moon/Bird/Tree cutouts.",
      "Moving the shape closer to the torch casts a BIGGER shadow!",
      "Match the target weight on the seesaw and hold steady.",
    ],
    render(ctx, w, h, t) {
      ctx.fillStyle = "#1E293B"; ctx.fillRect(0, 0, w, h);
      const tx = 95 + Math.sin(t * 1.6) * 28;
      ctx.fillStyle = "#FDE047"; ctx.beginPath(); ctx.arc(tx, 26, 9, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "rgba(15,23,42,0.75)"; ctx.beginPath(); ctx.arc(tx, 92, 22, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#E2E8F0"; ctx.fillRect(46, 114, 188, 10);
      ctx.fillStyle = "#D97706"; ctx.fillRect(188, 92, 32, 22);
    },
  },
  polarityferry: {
    title: "Polarity Ferry",
    steps: [
      "Drag the red (N) and blue (S) buoy magnets on water.",
      "Opposite poles PULL the boat; same poles PUSH it away.",
      "Steer safely around rocks into the green PORT dock!",
    ],
    render(ctx, w, h, t) {
      ctx.fillStyle = "#0284C7"; ctx.fillRect(0, 0, w, h);
      const bx = 76 + ((t * 50) % 130);
      ctx.fillStyle = "#B45309"; ctx.fillRect(bx - 18, 66, 36, 18);
      ctx.fillStyle = "#EF4444"; ctx.beginPath(); ctx.arc(54, 75, 13, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#1D4ED8"; ctx.beginPath(); ctx.arc(226, 75, 13, 0, Math.PI * 2); ctx.fill();
    },
  },
  bubblelift: {
    title: "Bubble Lift",
    steps: [
      "Tap the sky to attach colorful soap bubbles under the stone.",
      "Tap any bubble to pop it and control upward lift.",
      "Float the heavy stone past moving spikes to the Star Cloud!",
    ],
    render(ctx, w, h, t) {
      ctx.fillStyle = "#BAE6FD"; ctx.fillRect(0, 0, w, h);
      const y = 104 - Math.abs(Math.sin(t * 1.4)) * 50;
      ctx.fillStyle = "#475569"; ctx.fillRect(120, y, 40, 22);
      ctx.fillStyle = "#F472B6"; ctx.beginPath(); ctx.arc(124, y - 22, 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#38BDF8"; ctx.beginPath(); ctx.arc(140, y - 28, 11, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#34D399"; ctx.beginPath(); ctx.arc(156, y - 22, 10, 0, Math.PI * 2); ctx.fill();
    },
  },
  dosachef: {
    title: "Dosa & Appam Flip",
    steps: [
      "Swipe UP & RIGHT (or tap FLIP!) to toss the dosa/appam.",
      "Bounce off green springs & dodge fan wind gusts.",
      "Pull a 360° flip and land flat on the serving plate!",
    ],
    render(ctx, w, h, t) {
      ctx.fillStyle = "#FEF3C7"; ctx.fillRect(0, 0, w, h);
      const p = (t * 0.7) % 1;
      const x = 44 + p * 188, y = 108 - Math.sin(p * Math.PI) * 72;
      ctx.save(); ctx.translate(x, y); ctx.rotate(p * Math.PI * 2);
      ctx.fillStyle = "#D97706"; ctx.beginPath(); ctx.ellipse(0, 0, 22, 8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      ctx.fillStyle = "#E2E8F0"; ctx.beginPath(); ctx.ellipse(232, 118, 28, 8, 0, 0, Math.PI * 2); ctx.fill();
    },
  },
  gearchain: {
    title: "Gear & Windmill",
    steps: [
      "Choose Small (fast), Medium, or Large (strong torque).",
      "Tap each dashed socket to link the windmill to the pump.",
      "Match the target RPM range to start pumping water!",
    ],
    render(ctx, w, h, t) {
      ctx.fillStyle = "#E0F2FE"; ctx.fillRect(0, 0, w, h);
      const draw = (x, y, r, c, spd) => {
        ctx.save(); ctx.translate(x, y); ctx.rotate(t * spd);
        ctx.fillStyle = c; ctx.strokeStyle = "#0F172A"; ctx.lineWidth = 3;
        ctx.setLineDash([7, 4]); ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.setLineDash([]); ctx.restore();
      };
      draw(76, 76, 24, "#FACC15", 2);
      draw(140, 76, 18, "#38BDF8", -2.8);
      draw(204, 76, 24, "#10B981", 2);
    },
  },
};
