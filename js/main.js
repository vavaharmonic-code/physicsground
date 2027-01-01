/* Physics Ground — Main Hub Controller, Router & 60fps Canvas Loop */
import {
  getClearedLevelsCount,
  getDailyChallenge,
  getGameStars,
  getTotalStars,
  loadState,
  recordLevelResult,
  resetAllProgress,
  saveState,
} from "./storage.js";
import { playChime, setMuted, startGameMusic, stopEngine, stopGameMusic, syncMusicMute } from "./audio.js";
import { disableTorchSync, enableTorchSync, getTorchStatus } from "./utils/torchSync.js";
import { addShake, clearFx, emitBurst, emitConfetti, getShakeOffset, renderAtmosphericOverlay, renderParticles, updateFx } from "./utils/fx.js";
import { CARD_ILLUSTRATIONS } from "./illustrations.js";
import { GAME_DEMOS } from "./demo.js";
import { detectAppMode, initLiveStats, pingStats } from "./stats.js";
import { createLensBeamGame } from "./games/lens_beam.js";
import { createGravityWellGame } from "./games/gravity_well.js";
import { createPendulumRhythmGame } from "./games/pendulum_rhythm.js";
import { createBridgeSnapGame } from "./games/bridge_snap.js";
import { createEchoPulseGame } from "./games/echo_pulse.js";
import { createMagnetShiftGame } from "./games/magnet_shift.js";
import { createPaperGliderGame } from "./games/paper_glider.js";
import { createChainReactionGame } from "./games/chain_reaction.js";
import { createCarRaceGame } from "./games/carRace.js";
import { createBikeRaceGame } from "./games/bikeRace.js";
import { createRagdollDismountGame } from "./games/ragdollDismount.js";
import { createHappyWheelsGame } from "./games/happyWheels.js";
import { createTabsBattleGame } from "./games/tabsBattle.js";
import { createBottleFlipGame } from "./games/bottleFlip.js";
import { createCupStackGame } from "./games/cupStack.js";
import { createHammerClimbGame } from "./games/hammerClimb.js";
import { createMagbotLabGame } from "./games/magbotLab.js";
import { createGravityFlipRunGame } from "./games/gravityFlipRun.js";
import { createDensityTankGame } from "./games/densityTank.js";
import { createPendulumSwingGame } from "./games/pendulumSwing.js";
import { createPrismShadowGame } from "./games/prismShadow.js";
import { createMagRailGame } from "./games/magRail.js";
import { createDipoleSlingshotGame } from "./games/dipoleSlingshot.js";
import { createFerroDropsGame } from "./games/ferroDrops.js";
import { createMagStackGame } from "./games/magStack.js";
import { createShadowBalanceGame } from "./games/shadowBalance.js";
import { createPolarityFerryGame } from "./games/polarityFerry.js";
import { createBubbleLiftGame } from "./games/bubbleLift.js";
import { createDosaChefGame } from "./games/dosaChef.js";
import { createGearChainGame } from "./games/gearChain.js";

const GAMES = [
  {
    id: "lens",
    name: "Lens & Beam",
    tag: "OPTICS • PUZZLE",
    color: "#E53935",
    maxLevels: 15,
    playable: 15,
    sandboxDesc: "Place mirrors, convex lenses, and prisms freely.",
    factory: createLensBeamGame,
  },
  {
    id: "gravity",
    name: "Gravity Well",
    tag: "ORBIT • SLINGSHOT",
    color: "#6D28D9",
    maxLevels: 15,
    playable: 15,
    sandboxDesc: "Spawn planets and test custom orbital slingshots.",
    factory: createGravityWellGame,
  },
  {
    id: "pendulum",
    name: "Pendulum Rhythm",
    tag: "MOMENTUM • TIMING",
    color: "#0D9488",
    maxLevels: 15,
    playable: 15,
    sandboxDesc: "Adjust gravity and ring polyrhythmic musical chimes.",
    factory: createPendulumRhythmGame,
  },
  {
    id: "bridge",
    name: "Bridge Snap",
    tag: "STRESS • ARCHITECTURE",
    color: "#EA580C",
    maxLevels: 15,
    playable: 15,
    sandboxDesc: "Unlimited budget truss lab with variable truck weight.",
    factory: createBridgeSnapGame,
  },
  {
    id: "echo",
    name: "Echo Pulse",
    tag: "ACOUSTICS • REFLECTION",
    color: "#1E3A8A",
    maxLevels: 15,
    playable: 15,
    sandboxDesc: "Dark chamber acoustic reflection with optional phone flash sync.",
    factory: createEchoPulseGame,
  },
  {
    id: "magnet",
    name: "Magnet Shift",
    tag: "MAGNETIC • FIELDS",
    color: "#1976D2",
    maxLevels: 25,
    playable: 25,
    sandboxDesc: "Toggle N/S polarity to curve metal spheres around hazards.",
    factory: createMagnetShiftGame,
  },
  {
    id: "glider",
    name: "Paper Glider & Fan",
    tag: "AERO • LIFT & WIND",
    color: "#0284C7",
    maxLevels: 15,
    playable: 15,
    sandboxDesc: "Tune fan angles and wind speed to guide your paper glider.",
    factory: createPaperGliderGame,
  },
  {
    id: "chain",
    name: "Chain Reaction Box",
    tag: "MOMENTUM • SANDBOX",
    color: "#D97706",
    maxLevels: 15,
    playable: 15,
    sandboxDesc: "Arrange ramps, springs & dominoes to trip the goal switch.",
    factory: createChainReactionGame,
  },
  {
    id: "car",
    name: "Physics Car Race",
    tag: "SUSPENSION • HILL CLIMB",
    color: "#E53935",
    maxLevels: 15,
    playable: 15,
    sandboxDesc: "Unlimited fuel hill-climb test track with full suspension physics.",
    factory: createCarRaceGame,
  },
  {
    id: "bike",
    name: "Stunt Bike Race",
    tag: "BALANCE • FLIPS",
    color: "#1976D2",
    maxLevels: 15,
    playable: 15,
    sandboxDesc: "Practice front flips, back flips, and Nitro landings freely.",
    factory: createBikeRaceGame,
  },
  {
    id: "ragdoll",
    name: "Ragdoll Dismount",
    tag: "COMEDY • SLOW-MO",
    color: "#EA580C",
    maxLevels: 15,
    playable: 15,
    sandboxDesc: "Push dummies, call turbo vans & enjoy slow-mo crash comedy!",
    factory: createRagdollDismountGame,
  },
  {
    id: "wheels",
    name: "Wheel Chaos",
    tag: "STUNT • OBSTACLES",
    color: "#16A34A",
    maxLevels: 15,
    playable: 15,
    sandboxDesc: "Cycle, Wheelchair & Segway mayhem past saws & spikes!",
    factory: createHappyWheelsGame,
  },
  {
    id: "tabs",
    name: "Wobbly Battle",
    tag: "ARMY • RAGDOLL",
    color: "#2563EB",
    maxLevels: 15,
    playable: 15,
    sandboxDesc: "Unlimited gold to spawn giant wobbly red vs blue battles!",
    factory: createTabsBattleGame,
  },
  {
    id: "bottle",
    name: "Bottle Flip Twist",
    tag: "SLOSH • FAN WIND",
    color: "#0284C7",
    maxLevels: 15,
    playable: 15,
    sandboxDesc: "Flip a half-full sloshing water bottle through spinning fans!",
    factory: createBottleFlipGame,
  },
  {
    id: "cupstack",
    name: "Cup Stack Fail",
    tag: "STACK • DOMINO",
    color: "#9333EA",
    maxLevels: 15,
    playable: 15,
    sandboxDesc: "Build crazy tall cup towers and trigger dramatic collapses!",
    factory: createCupStackGame,
  },
  {
    id: "hammer",
    name: "Hammer Climb",
    tag: "CLIMB • RAGE",
    color: "#D97706",
    maxLevels: 15,
    playable: 15,
    sandboxDesc: "Swing your hammer up cliffs — watch out for big slippery falls!",
    factory: createHammerClimbGame,
  },
  {
    id: "magbot",
    name: "MagBot Lab",
    tag: "MAGNETS • SWITCHES",
    color: "#2563EB",
    maxLevels: 25,
    playable: 25,
    sandboxDesc: "Toggle N/S polarity magnets to steer MagBot past lasers & gates!",
    factory: createMagbotLabGame,
  },
  {
    id: "gravrun",
    name: "Gravity Flip Run",
    tag: "INVERT • ENDLESS",
    color: "#6366F1",
    maxLevels: 15,
    playable: 15,
    sandboxDesc: "Endless high-score gravity inversion runner with speed scaling!",
    factory: createGravityFlipRunGame,
  },
  {
    id: "buoyancy",
    name: "Density Tank",
    tag: "FLUIDS • BUOYANCY",
    color: "#0D9488",
    maxLevels: 15,
    playable: 15,
    sandboxDesc: "Layer Oil, Water, Brine & Syrup to float spheres to exact depths!",
    factory: createDensityTankGame,
  },
  {
    id: "swing",
    name: "Pendulum Swing",
    tag: "MOMENTUM • WIND",
    color: "#F59E0B",
    maxLevels: 15,
    playable: 15,
    sandboxDesc: "Hook anchors, switch mass & ride wind gusts with dotted arc preview!",
    factory: createPendulumSwingGame,
  },
  {
    id: "prism",
    name: "Prism & Shadow",
    tag: "OPTICS • RGB SPLIT",
    color: "#EC4899",
    maxLevels: 15,
    playable: 15,
    sandboxDesc: "Split white lasers into RGB rays and shield dark sensors in shadow!",
    factory: createPrismShadowGame,
  },
  {
    id: "magrail",
    name: "MagLev Rail",
    tag: "MAGLEV • HYPERLOOP",
    color: "#0EA5E9",
    maxLevels: 25,
    playable: 25,
    sandboxDesc: "Switch rails & flip N/S polarity mid-flight through hyperloop gates!",
    factory: createMagRailGame,
  },
  {
    id: "dipolesling",
    name: "Dipole Slingshot",
    tag: "MAGNETS • ORBIT SHOT",
    color: "#7C3AED",
    maxLevels: 25,
    playable: 25,
    sandboxDesc: "Slingshot a steel puck through N/S poles to grab all Flux Cores!",
    factory: createDipoleSlingshotGame,
  },
  {
    id: "ferrodrops",
    name: "Ferrofluid Lab",
    tag: "FERRO • LIQUID METAL",
    color: "#0F172A",
    maxLevels: 25,
    playable: 25,
    sandboxDesc: "Drag a live magnet to herd shimmering liquid-metal drops into the beaker!",
    factory: createFerroDropsGame,
  },
  {
    id: "magstack",
    name: "MagFloat Stack",
    tag: "LEVITATION • TOWER",
    color: "#DC2626",
    maxLevels: 25,
    playable: 25,
    sandboxDesc: "Snap opposite poles tight or levitate same-pole bars on flux cushions!",
    factory: createMagStackGame,
  },
  {
    id: "shadowbalance",
    name: "Shadow Balance",
    tag: "OPTICS • SEESAW",
    color: "#F59E0B",
    maxLevels: 20,
    playable: 20,
    sandboxDesc: "Move a torch & Moon/Bird/Tree silhouettes to balance shadow weight!",
    factory: createShadowBalanceGame,
  },
  {
    id: "polarityferry",
    name: "Polarity Ferry",
    tag: "MAGNETS • BOAT MAZE",
    color: "#0284C7",
    maxLevels: 20,
    playable: 20,
    sandboxDesc: "Drag N/S buoy magnets to push & pull your ferry safely into port!",
    factory: createPolarityFerryGame,
  },
  {
    id: "bubblelift",
    name: "Bubble Lift",
    tag: "BUOYANCY • WEIGHT",
    color: "#EC4899",
    maxLevels: 20,
    playable: 20,
    sandboxDesc: "Attach soap bubbles under a heavy stone to float past spikes to the cloud!",
    factory: createBubbleLiftGame,
  },
  {
    id: "dosachef",
    name: "Dosa & Appam Flip",
    tag: "FLIP • KITCHEN",
    color: "#EA580C",
    maxLevels: 20,
    playable: 20,
    sandboxDesc: "Flip golden dosas & appams off springs & fans onto the serving plate!",
    factory: createDosaChefGame,
  },
  {
    id: "gearchain",
    name: "Gear & Windmill",
    tag: "GEARS • SPEED RATIO",
    color: "#16A34A",
    maxLevels: 20,
    playable: 20,
    sandboxDesc: "Snap Small, Medium & Large gears to power the water pump at target RPM!",
    factory: createGearChainGame,
  },
];

let appState = loadState();
setMuted(!appState.settings.sound);

let activeTab = "games";
let activeGameMeta = null;
let activeGameInstance = null;
let activeLevel = 1;
let isSandboxMode = false;
let isDailyMode = false;
let rafId = null;
let lastTs = 0;
let fxClock = 0;
let toastTimer = null;
let canvasTransform = { scale: 1, offX: 0, offY: 0 };

// DOM References
const hubHeader = document.getElementById("hubHeader");
const gameHeader = document.getElementById("gameHeader");
const bottomNav = document.getElementById("bottomNav");
const navTabs = document.querySelectorAll(".nav-tab[data-tab]");
const refreshAppBtn = document.getElementById("refreshAppBtn");

const tabGamesView = document.getElementById("tabGamesView");
const tabScoresView = document.getElementById("tabScoresView");
const tabSandboxView = document.getElementById("tabSandboxView");
const gamePlayView = document.getElementById("gamePlayView");

const gamesGrid = document.getElementById("gamesGrid");
const scoresList = document.getElementById("scoresList");
const sandboxList = document.getElementById("sandboxList");

const summaryBar = document.getElementById("summaryBar");
const summaryStarsText = document.getElementById("summaryStarsText");
const summaryDailyText = document.getElementById("summaryDailyText");

const kpiTotalStars = document.getElementById("kpiTotalStars");
const kpiLevelsCleared = document.getElementById("kpiLevelsCleared");
const kpiBadges = document.getElementById("kpiBadges");

const liveStatsBtn = document.getElementById("liveStatsBtn");
const liveCountText = document.getElementById("liveCountText");
const statsModal = document.getElementById("statsModal");
const closeStatsModal = document.getElementById("closeStatsModal");
const statLiveNow = document.getElementById("statLiveNow");
const statLiveBrowser = document.getElementById("statLiveBrowser");
const statLiveInstalled = document.getElementById("statLiveInstalled");
const statTotalUsers = document.getElementById("statTotalUsers");
const statTotalVisits = document.getElementById("statTotalVisits");
const statBrowserUsers = document.getElementById("statBrowserUsers");
const statInstalledUsers = document.getElementById("statInstalledUsers");
const statDeviceBadge = document.getElementById("statDeviceBadge");
const statUpdatedText = document.getElementById("statUpdatedText");
const refreshStatsBtn = document.getElementById("refreshStatsBtn");
const shareHeaderBtn = document.getElementById("shareHeaderBtn");
const soundToggleBtn = document.getElementById("soundToggleBtn");
const soundOnSvg = document.getElementById("soundOnSvg");
const soundOffSvg = document.getElementById("soundOffSvg");
const trophyHeaderBtn = document.getElementById("trophyHeaderBtn");
const settingsHeaderBtn = document.getElementById("settingsHeaderBtn");

const backToMenuBtn = document.getElementById("backToMenuBtn");
const gameHeaderTitle = document.getElementById("gameHeaderTitle");
const levelPillBtn = document.getElementById("levelPillBtn");
const appShell = document.querySelector(".app-shell");
const demoModal = document.getElementById("demoModal");
const demoModalTitle = document.getElementById("demoModalTitle");
const demoCanvas = document.getElementById("demoCanvas");
const demoCtx = demoCanvas.getContext("2d");
const demoStepsList = document.getElementById("demoStepsList");
const closeDemoModal = document.getElementById("closeDemoModal");
const demoStartPlayBtn = document.getElementById("demoStartPlayBtn");
let demoRafId = null;
let demoGameId = null;
let demoStartTs = 0;

const torchToggleBtn = document.getElementById("torchToggleBtn");
const hintBtn = document.getElementById("hintBtn");
const restartBtn = document.getElementById("restartBtn");
const gameBanner = document.getElementById("gameBanner");
const gameControls = document.getElementById("gameControls");
const hintOverlay = document.getElementById("hintOverlay");
const screenFlashOverlay = document.getElementById("screenFlashOverlay");

const canvasStage = document.getElementById("canvasStage");
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const levelModal = document.getElementById("levelModal");
const levelModalTitle = document.getElementById("levelModalTitle");
const levelGrid = document.getElementById("levelGrid");
const closeLevelModal = document.getElementById("closeLevelModal");

const settingsModal = document.getElementById("settingsModal");
const closeSettingsModal = document.getElementById("closeSettingsModal");
const settingSound = document.getElementById("settingSound");
const settingGuides = document.getElementById("settingGuides");
const testChimeBtn = document.getElementById("testChimeBtn");
const resetProgressBtn = document.getElementById("resetProgressBtn");

const resultModal = document.getElementById("resultModal");
const resultStars = document.getElementById("resultStars");
const resultTitle = document.getElementById("resultTitle");
const resultSub = document.getElementById("resultSub");
const resultBadge = document.getElementById("resultBadge");
const resultReplayBtn = document.getElementById("resultReplayBtn");
const resultNextBtn = document.getElementById("resultNextBtn");
const resultMenuBtn = document.getElementById("resultMenuBtn");

const toastEl = document.getElementById("toast");

function showToast(msg, ms = 2800) {
  toastEl.textContent = msg;
  toastEl.classList.remove("hidden");
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.add("hidden"), ms);
}

function updateSoundIcons() {
  const on = appState.settings.sound;
  soundOnSvg.classList.toggle("hidden", !on);
  soundOffSvg.classList.toggle("hidden", on);
  settingSound.checked = on;
  settingGuides.checked = appState.settings.guides;
}

function renderStarsInline(earned, total = 3) {
  let html = "";
  for (let i = 0; i < total; i++) {
    html += i < earned ? "★" : `<span class="star-dim">★</span>`;
  }
  return html;
}

function renderHub() {
  const totalStars = getTotalStars(appState);
  const maxTotalStars = GAMES.reduce((sum, g) => sum + g.playable * 3, 0);
  summaryStarsText.textContent = `Total Stars: ${totalStars} / ${maxTotalStars}`;
  summaryDailyText.textContent = appState.daily.completed
    ? "Daily Challenge: Cleared!"
    : "Daily Challenge: Active";

  gamesGrid.innerHTML = GAMES.map((g) => {
    const gs = appState.games[g.id];
    const unlocked = Math.min(g.playable, gs.unlocked || 1);
    const starsSum = getGameStars(appState, g.id);
    const badgeStars = Math.min(3, Math.ceil(starsSum / 3));
    return `
      <article class="game-card">
        <div class="card-header ${g.id}">
          <h2 class="card-title">${g.name}</h2>
        </div>
        <div class="card-art">${CARD_ILLUSTRATIONS[g.id]}</div>
        <div class="card-foot">
          <div class="card-progress-row">
            <span>Level ${unlocked}/${g.maxLevels}</span>
            <span class="card-stars">${renderStarsInline(badgeStars, 3)}</span>
          </div>
          <div class="card-btn-row">
            <button class="play-btn" type="button" data-play="${g.id}">
              <span>▶</span>
              <span>PLAY</span>
            </button>
            <button class="demo-btn" type="button" data-demo="${g.id}">
              <span>DEMO</span>
            </button>
          </div>
        </div>
      </article>
    `;
  }).join("");
}

function renderScoresTab() {
  const totalStars = getTotalStars(appState);
  kpiTotalStars.textContent = String(totalStars);
  kpiLevelsCleared.textContent = String(getClearedLevelsCount(appState));
  kpiBadges.textContent = String(appState.daily.badges || 0);

  scoresList.innerHTML = GAMES.map((g) => {
    const gs = appState.games[g.id];
    const stars = getGameStars(appState, g.id);
    const cleared = Object.keys(gs.stars || {}).length;
    return `
      <div class="score-row">
        <div class="score-info">
          <div class="score-name">${g.name}</div>
          <div class="score-meta">${cleared}/${g.playable} playable levels cleared</div>
        </div>
        <div class="score-val">
          <div class="score-num">${(gs.highScore || 0).toLocaleString()}</div>
          <div class="score-stars">★ ${stars} / ${g.playable * 3}</div>
        </div>
      </div>
    `;
  }).join("");
}

function renderSandboxTab() {
  sandboxList.innerHTML = GAMES.map((g) => `
    <div class="sandbox-card">
      <div style="min-width:0; flex:1;">
        <div class="score-name">${g.name} Lab</div>
        <div class="score-meta">${g.sandboxDesc}</div>
      </div>
      <button class="sandbox-card-btn" type="button" data-sandbox="${g.id}" style="background:${g.color}">
        Open Lab
      </button>
    </div>
  `).join("");
}

function openDemoModal(gameId) {
  const demo = GAME_DEMOS[gameId];
  if (!demo) return;
  demoGameId = gameId;
  demoModalTitle.textContent = `${demo.title} — How to Play`;
  demoStepsList.innerHTML = demo.steps.map((s) => `<li>${s}</li>`).join("");
  demoModal.classList.remove("hidden");
  stopDemoLoop();
  demoStartTs = performance.now();
  const step = (ts) => {
    const t = (ts - demoStartTs) / 1000;
    demo.render(demoCtx, demoCanvas.width, demoCanvas.height, t);
    demoRafId = requestAnimationFrame(step);
  };
  demoRafId = requestAnimationFrame(step);
}

function stopDemoLoop() {
  if (demoRafId !== null) {
    cancelAnimationFrame(demoRafId);
    demoRafId = null;
  }
}

function closeDemo() {
  stopDemoLoop();
  demoModal.classList.add("hidden");
}

function switchTab(tab) {
  activeTab = tab;
  stopGameLoop();
  stopGameMusic();
  stopEngine();
  appShell?.classList.remove("in-game");
  if (activeGameInstance && typeof activeGameInstance.destroy === "function") activeGameInstance.destroy();
  if (activeGameMeta?.id === "echo") disableTorchSync();
  activeGameMeta = null;
  activeGameInstance = null;

  hubHeader.classList.remove("hidden");
  gameHeader.classList.add("hidden");
  bottomNav.classList.remove("hidden");

  tabGamesView.classList.toggle("active", tab === "games");
  tabScoresView.classList.toggle("active", tab === "scores");
  tabSandboxView.classList.toggle("active", tab === "sandbox");
  gamePlayView.classList.remove("active");

  navTabs.forEach((btn) => {
    const active = btn.dataset.tab === tab;
    btn.classList.toggle("active", active);
    if (active) btn.setAttribute("aria-current", "page");
    else btn.removeAttribute("aria-current");
  });

  if (tab === "games") renderHub();
  if (tab === "scores") renderScoresTab();
  if (tab === "sandbox") renderSandboxTab();
}

function resizeCanvas() {
  if (!activeGameInstance) return;
  const rect = canvasStage.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.max(1, Math.round(rect.width * dpr));
  canvas.height = Math.max(1, Math.round(rect.height * dpr));

  const lw = activeGameInstance.logicalWidth;
  const lh = activeGameInstance.logicalHeight;
  const scale = Math.min(rect.width / lw, rect.height / lh);
  const offX = (rect.width - lw * scale) / 2;
  const offY = (rect.height - lh * scale) / 2;
  canvasTransform = { scale, offX, offY, dpr, cssW: rect.width, cssH: rect.height };
}

function toLogicalCoords(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const cx = clientX - rect.left;
  const cy = clientY - rect.top;
  return {
    x: (cx - canvasTransform.offX) / canvasTransform.scale,
    y: (cy - canvasTransform.offY) / canvasTransform.scale,
  };
}

function startGameLoop() {
  stopGameLoop();
  lastTs = performance.now();
  const frame = (ts) => {
    if (!activeGameInstance) return;
    const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
    lastTs = ts;

    activeGameInstance.update(dt);
    fxClock += dt;
    updateFx(dt);

    const { dpr, scale, offX, offY, cssW, cssH } = canvasTransform;
    const shake = getShakeOffset();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = "#0F172A";
    ctx.fillRect(0, 0, cssW, cssH);

    ctx.save();
    ctx.translate(offX + shake.x, offY + shake.y);
    ctx.scale(scale, scale);
    ctx.beginPath();
    ctx.rect(0, 0, activeGameInstance.logicalWidth, activeGameInstance.logicalHeight);
    ctx.clip();
    activeGameInstance.render();
    renderAtmosphericOverlay(ctx, activeGameInstance.logicalWidth, activeGameInstance.logicalHeight, activeGameMeta?.id, fxClock);
    renderParticles(ctx);
    ctx.restore();

    rafId = requestAnimationFrame(frame);
  };
  rafId = requestAnimationFrame(frame);
}

function stopGameLoop() {
  if (rafId !== null) {
    cancelAnimationFrame(rafId);
    rafId = null;
  }
}

function launchGame(gameId, levelNum = null, options = {}) {
  const meta = GAMES.find((g) => g.id === gameId);
  if (!meta) return;

  activeGameMeta = meta;
  isSandboxMode = Boolean(options.sandbox);
  isDailyMode = Boolean(options.daily);

  const gs = appState.games[gameId];
  activeLevel = levelNum ?? Math.min(meta.playable, gs.unlocked || 1);

  const gameApi = {
    setBanner(html) {
      gameBanner.innerHTML = html;
    },
    setControls(html, onClick) {
      gameControls.innerHTML = html;
      gameControls.querySelectorAll("button[data-act]").forEach((btn) => {
        btn.addEventListener("click", () => onClick(btn.dataset.act));
      });
    },
    showGuides: () => Boolean(appState.settings.guides),
    screenFlash() {
      screenFlashOverlay.classList.remove("hidden");
      void screenFlashOverlay.offsetWidth;
      screenFlashOverlay.style.animation = "none";
      void screenFlashOverlay.offsetWidth;
      screenFlashOverlay.style.animation = "";
      setTimeout(() => screenFlashOverlay.classList.add("hidden"), 230);
    },
    toast: (msg) => showToast(msg),
    onWin({ stars, score, title, coins = 0, time = 0 }) {
      emitConfetti(activeGameInstance?.logicalWidth || 360, activeGameInstance?.logicalHeight || 460, 48);
      emitBurst(180, 210, "#FDE047", 20, 170, 120);
      recordLevelResult(appState, meta.id, activeLevel, stars, score, meta.playable, isDailyMode, { coins, time });
      resultBadge.textContent = isDailyMode ? "DAILY CHALLENGE CLEAR!" : "LEVEL CLEAR!";
      resultStars.textContent = "★".repeat(stars) + "☆".repeat(3 - stars);
      resultTitle.textContent = title || "Level Complete!";
      resultSub.textContent = `Score: ${score.toLocaleString()}${isDailyMode ? " • +1 Daily Badge!" : ""}`;
      resultNextBtn.classList.toggle("hidden", activeLevel >= meta.playable && !isDailyMode);
      resultNextBtn.textContent = activeLevel < meta.playable ? "Next Level" : "Done";
      resultModal.classList.remove("hidden");
    },
    onLose({ message }) {
      addShake(7);
      emitBurst(180, 230, "#F87171", 14, 120);
      showToast(message || "Try again!", 3000);
    },
  };

  activeGameInstance = meta.factory(ctx, gameApi);

  // Switch views; request OS fullscreen only on touch/mobile devices so desktop stays portrait!
  appShell?.classList.add("in-game");
  if (window.matchMedia("(pointer: coarse)").matches) {
    requestAppFullscreen();
  }
  if (screen.orientation && typeof screen.orientation.lock === "function") {
    try { screen.orientation.lock("portrait").catch(() => {}); } catch {}
  }
  hubHeader.classList.add("hidden");
  gameHeader.classList.remove("hidden");
  bottomNav.classList.add("hidden");

  tabGamesView.classList.remove("active");
  tabScoresView.classList.remove("active");
  tabSandboxView.classList.remove("active");
  gamePlayView.classList.add("active");
  hintOverlay.classList.add("hidden");

  gameHeaderTitle.textContent = isSandboxMode ? `${meta.name} Lab` : meta.name;
  levelPillBtn.textContent = isSandboxMode
    ? "Sandbox Mode"
    : isDailyMode
    ? `Daily • Lvl ${activeLevel}`
    : `Level ${activeLevel}/${meta.playable}`;
  torchToggleBtn.classList.toggle("hidden", meta.id !== "echo");
  torchToggleBtn.classList.toggle("torch-active", getTorchStatus().enabled && meta.id === "echo");

  activeGameInstance.loadLevel(activeLevel - 1, isSandboxMode);
  clearFx();
  startGameMusic(meta.id);

  requestAnimationFrame(() => {
    resizeCanvas();
    startGameLoop();
  });
}

function openLevelModal() {
  if (!activeGameMeta || isSandboxMode) return;
  const gs = appState.games[activeGameMeta.id];
  levelModalTitle.textContent = `${activeGameMeta.name} — Levels`;
  let html = "";
  for (let i = 1; i <= activeGameMeta.playable; i++) {
    const unlocked = i <= (gs.unlocked || 1);
    const stars = Number(gs.stars[i] || 0);
    const cls = `level-tile${i === activeLevel ? " current" : ""}${unlocked ? "" : " locked"}`;
    html += `
      <button class="${cls}" type="button" data-lvl="${i}" ${unlocked ? "" : "disabled"}>
        <span class="level-num">${unlocked ? i : "🔒"}</span>
        <span class="level-tile-stars">${"★".repeat(stars)}${"☆".repeat(3 - stars)}</span>
      </button>
    `;
  }
  levelGrid.innerHTML = html;
  levelModal.classList.remove("hidden");
}

// Event Wiring
gamesGrid.addEventListener("click", (e) => {
  const demoBtn = e.target.closest("button[data-demo]");
  if (demoBtn) { openDemoModal(demoBtn.dataset.demo); return; }
  const btn = e.target.closest("button[data-play]");
  if (!btn) return;
  launchGame(btn.dataset.play);
});

closeDemoModal?.addEventListener("click", closeDemo);
demoModal?.addEventListener("click", (e) => { if (e.target === demoModal) closeDemo(); });
demoStartPlayBtn?.addEventListener("click", () => {
  const id = demoGameId;
  closeDemo();
  if (id) launchGame(id);
});

sandboxList.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-sandbox]");
  if (!btn) return;
  launchGame(btn.dataset.sandbox, 1, { sandbox: true });
});

navTabs.forEach((btn) => {
  btn.addEventListener("click", () => switchTab(btn.dataset.tab));
});

if (refreshAppBtn) {
  refreshAppBtn.addEventListener("click", async () => {
    refreshAppBtn.classList.add("refreshing");
    showToast("Refreshing app...");
    try {
      if ("caches" in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map((k) => caches.delete(k)));
      }
      if ("serviceWorker" in navigator) {
        const regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.map((r) => r.update().catch(() => {})));
      }
    } catch {}
    setTimeout(() => {
      window.location.reload();
    }, 250);
  });
}

summaryBar.addEventListener("click", () => {
  const daily = getDailyChallenge();
  launchGame(daily.gameId, daily.level, { daily: true });
});

shareHeaderBtn.addEventListener("click", async () => {
  const shareUrl = "https://physicsground.vercel.app";
  const shareData = {
    title: "Physics Ground — 30-in-1 Physics Arcade",
    text: "Play 30 physics puzzles, magnetic labs, optics balance, dosa flip, gear chains, racers & comedy games!",
    url: shareUrl,
  };
  try {
    if (navigator.share) {
      await navigator.share(shareData);
      return;
    }
  } catch (err) {
    if (err && err.name === "AbortError") return;
  }
  try {
    await navigator.clipboard.writeText(shareUrl);
    showToast("Link copied! Share with your friends.");
  } catch {
    showToast(shareUrl, 4000);
  }
});

soundToggleBtn.addEventListener("click", () => {
  appState.settings.sound = !appState.settings.sound;
  setMuted(!appState.settings.sound);
  syncMusicMute(!appState.settings.sound);
  saveState(appState);
  updateSoundIcons();
  if (appState.settings.sound && activeGameMeta) startGameMusic(activeGameMeta.id);
});

trophyHeaderBtn.addEventListener("click", () => switchTab("scores"));

settingsHeaderBtn.addEventListener("click", () => {
  updateSoundIcons();
  settingsModal.classList.remove("hidden");
});

closeSettingsModal.addEventListener("click", () => settingsModal.classList.add("hidden"));
settingsModal.addEventListener("click", (e) => {
  if (e.target === settingsModal) settingsModal.classList.add("hidden");
});

settingSound.addEventListener("change", () => {
  appState.settings.sound = settingSound.checked;
  setMuted(!appState.settings.sound);
  syncMusicMute(!appState.settings.sound);
  saveState(appState);
  updateSoundIcons();
  if (appState.settings.sound && activeGameMeta) startGameMusic(activeGameMeta.id);
});

settingGuides.addEventListener("change", () => {
  appState.settings.guides = settingGuides.checked;
  saveState(appState);
});

testChimeBtn.addEventListener("click", () => playChime(Math.floor(Math.random() * 5)));

resetProgressBtn.addEventListener("click", () => {
  appState = resetAllProgress();
  setMuted(!appState.settings.sound);
  updateSoundIcons();
  settingsModal.classList.add("hidden");
  renderHub();
  renderScoresTab();
  showToast("Saved progress reset.");
});

backToMenuBtn.addEventListener("click", () => switchTab(isSandboxMode ? "sandbox" : "games"));

levelPillBtn.addEventListener("click", openLevelModal);
closeLevelModal.addEventListener("click", () => levelModal.classList.add("hidden"));
levelModal.addEventListener("click", (e) => {
  if (e.target === levelModal) levelModal.classList.add("hidden");
});
levelGrid.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-lvl]");
  if (!btn || btn.disabled) return;
  levelModal.classList.add("hidden");
  activeLevel = Number(btn.dataset.lvl);
  levelPillBtn.textContent = `Level ${activeLevel}/${activeGameMeta.playable}`;
  hintOverlay.classList.add("hidden");
  activeGameInstance.loadLevel(activeLevel - 1, false);
});

torchToggleBtn.addEventListener("click", async () => {
  const status = getTorchStatus();
  if (status.enabled) {
    disableTorchSync();
    torchToggleBtn.classList.remove("torch-active");
    showToast("Phone Flash Sync turned off.");
  } else {
    const res = await enableTorchSync();
    torchToggleBtn.classList.add("torch-active");
    showToast(res.message, 3400);
  }
});

hintBtn.addEventListener("click", () => {
  if (!activeGameInstance) return;
  if (hintOverlay.classList.contains("hidden")) {
    hintOverlay.textContent = activeGameInstance.getHint();
    hintOverlay.classList.remove("hidden");
  } else {
    hintOverlay.classList.add("hidden");
  }
});

restartBtn.addEventListener("click", () => {
  if (!activeGameInstance) return;
  hintOverlay.classList.add("hidden");
  activeGameInstance.loadLevel(activeLevel - 1, isSandboxMode);
});

resultReplayBtn.addEventListener("click", () => {
  resultModal.classList.add("hidden");
  activeGameInstance.loadLevel(activeLevel - 1, isSandboxMode);
});

resultNextBtn.addEventListener("click", () => {
  resultModal.classList.add("hidden");
  if (activeLevel < activeGameMeta.playable) {
    activeLevel += 1;
    isDailyMode = false;
    levelPillBtn.textContent = `Level ${activeLevel}/${activeGameMeta.playable}`;
    activeGameInstance.loadLevel(activeLevel - 1, false);
  } else {
    switchTab("games");
  }
});

resultMenuBtn.addEventListener("click", () => {
  resultModal.classList.add("hidden");
  switchTab("games");
});

// Unified Pointer Events for Mobile Touch & Desktop Mouse
canvas.addEventListener("pointerdown", (e) => {
  if (!activeGameInstance) return;
  canvas.setPointerCapture?.(e.pointerId);
  const pt = toLogicalCoords(e.clientX, e.clientY);
  activeGameInstance.onPointerDown(pt.x, pt.y);
});

canvas.addEventListener("pointermove", (e) => {
  if (!activeGameInstance) return;
  const pt = toLogicalCoords(e.clientX, e.clientY);
  activeGameInstance.onPointerMove(pt.x, pt.y);
});

canvas.addEventListener("pointerup", (e) => {
  if (!activeGameInstance) return;
  const pt = toLogicalCoords(e.clientX, e.clientY);
  activeGameInstance.onPointerUp(pt.x, pt.y);
});

canvas.addEventListener("pointercancel", (e) => {
  if (!activeGameInstance) return;
  const pt = toLogicalCoords(e.clientX, e.clientY);
  activeGameInstance.onPointerUp(pt.x, pt.y);
});

window.addEventListener("resize", () => {
  if (activeGameInstance) resizeCanvas();
});

// Register PWA Service Worker
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  });
}

// Enter fullscreen only when explicitly invoked on touch devices (no global hijack on desktop clicks)
function requestAppFullscreen() {
  if (document.fullscreenElement || document.webkitFullscreenElement) return;
  const el = document.documentElement;
  const req = el.requestFullscreen || el.webkitRequestFullscreen;
  if (typeof req === "function") {
    try {
      const p = req.call(el);
      if (p && typeof p.catch === "function") p.catch(() => {});
    } catch {}
  }
}

// Live Users & Installed/Browser Stats UI
function renderStatsUI(stats, mode = detectAppMode()) {
  if (!stats) return;
  const fmt = (n) => Number(n || 0).toLocaleString();
  liveCountText.textContent = fmt(stats.liveNow);
  statLiveNow.textContent = fmt(stats.liveNow);
  statLiveBrowser.textContent = fmt(stats.liveBrowser);
  statLiveInstalled.textContent = fmt(stats.liveInstalled);
  statTotalUsers.textContent = fmt(stats.totalUsers);
  statTotalVisits.textContent = fmt(stats.totalVisits);
  statBrowserUsers.textContent = fmt(stats.browserUsers);
  statInstalledUsers.textContent = fmt(stats.installedUsers);
  statDeviceBadge.textContent =
    mode === "installed" ? "This device: Installed App (PWA)" : "This device: Web Browser";
  const t = new Date(stats.updatedAt || Date.now());
  statUpdatedText.textContent = `Updated ${t.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}`;
}

liveStatsBtn.addEventListener("click", () => {
  statDeviceBadge.textContent =
    detectAppMode() === "installed" ? "This device: Installed App (PWA)" : "This device: Web Browser";
  statsModal.classList.remove("hidden");
  pingStats(renderStatsUI);
});
closeStatsModal.addEventListener("click", () => statsModal.classList.add("hidden"));
statsModal.addEventListener("click", (e) => {
  if (e.target === statsModal) statsModal.classList.add("hidden");
});
refreshStatsBtn.addEventListener("click", async () => {
  statUpdatedText.textContent = "Refreshing...";
  const res = await pingStats(renderStatsUI);
  if (!res) statUpdatedText.textContent = "Offline / unable to refresh";
});

// Boot
updateSoundIcons();
renderHub();
renderScoresTab();
renderSandboxTab();
initLiveStats(renderStatsUI);
