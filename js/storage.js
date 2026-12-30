/* localStorage persistence for unlocked levels, stars, high scores, and settings */

const STORAGE_KEY = "physics_playground_state_v1";

export const GAME_IDS = [
  "lens", "gravity", "pendulum", "bridge", "echo", "magnet", "glider", "chain", "car", "bike",
  "ragdoll", "wheels", "tabs", "bottle", "cupstack", "hammer",
  "magbot", "gravrun", "buoyancy", "swing", "prism",
  "magrail", "dipolesling", "ferrodrops", "magstack",
  "shadowbalance", "polarityferry", "bubblelift", "dosachef", "gearchain",
];

function defaultState() {
  const games = {};
  for (const id of GAME_IDS) {
    games[id] = {
      unlocked: 1,
      stars: {},      // levelNum -> 1..3
      bestScores: {}, // levelNum -> numeric score
      bestTimes: {},  // levelNum -> seconds (for racing games)
      coins: 0,
      highScore: 0,
    };
  }
  return {
    games,
    settings: {
      sound: true,
      guides: true,
    },
    daily: {
      date: todayKey(),
      completed: false,
      badges: 0,
    },
    bannerDismissed: false,
  };
}

function todayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    const base = defaultState();
    for (const id of GAME_IDS) {
      if (parsed.games && parsed.games[id]) {
        base.games[id] = {
          ...base.games[id],
          ...parsed.games[id],
          stars: { ...(parsed.games[id].stars || {}) },
          bestScores: { ...(parsed.games[id].bestScores || {}) },
          bestTimes: { ...(parsed.games[id].bestTimes || {}) },
          coins: Number(parsed.games[id].coins || 0),
        };
      }
    }
    if (parsed.settings) {
      base.settings = { ...base.settings, ...parsed.settings };
    }
    if (parsed.daily) {
      base.daily = {
        ...base.daily,
        ...parsed.daily,
      };
      if (base.daily.date !== todayKey()) {
        base.daily.date = todayKey();
        base.daily.completed = false;
      }
    }
    base.bannerDismissed = Boolean(parsed.bannerDismissed);
    return base;
  } catch {
    return defaultState();
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function recordLevelResult(state, gameId, levelNum, stars, score, totalLevels, isDaily = false, extra = {}) {
  const g = state.games[gameId];
  if (!g) return;

  const prevStars = Number(g.stars[levelNum] || 0);
  if (stars > prevStars) g.stars[levelNum] = stars;

  const prevScore = Number(g.bestScores[levelNum] || 0);
  if (score > prevScore) g.bestScores[levelNum] = score;

  if (typeof extra.time === "number" && extra.time > 0) {
    const prevTime = Number(g.bestTimes[levelNum] || Infinity);
    if (extra.time < prevTime) g.bestTimes[levelNum] = +extra.time.toFixed(2);
  }
  if (typeof extra.coins === "number" && extra.coins > 0) {
    g.coins = Number(g.coins || 0) + extra.coins;
  }

  const sumScore = Object.values(g.bestScores).reduce((a, b) => a + Number(b || 0), 0);
  g.highScore = Math.max(g.highScore || 0, sumScore);

  if (levelNum >= g.unlocked && levelNum < totalLevels) {
    g.unlocked = levelNum + 1;
  }

  if (isDaily && !state.daily.completed) {
    state.daily.completed = true;
    state.daily.date = todayKey();
    state.daily.badges = Number(state.daily.badges || 0) + 1;
  }

  saveState(state);
}

export function getGameStars(state, gameId) {
  const g = state.games[gameId];
  if (!g) return 0;
  return Object.values(g.stars).reduce((a, b) => a + Number(b || 0), 0);
}

export function getTotalStars(state) {
  return GAME_IDS.reduce((sum, id) => sum + getGameStars(state, id), 0);
}

export function getClearedLevelsCount(state) {
  return GAME_IDS.reduce((sum, id) => {
    const g = state.games[id];
    return sum + Object.keys(g.stars || {}).length;
  }, 0);
}

export function getDailyChallenge() {
  const key = todayKey();
  let hash = 0;
  for (let i = 0; i < key.length; i++) hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  const gameId = GAME_IDS[hash % GAME_IDS.length];
  const level = ((hash >> 3) % 3) + 1;
  return { gameId, level, date: key };
}

export function resetAllProgress() {
  const fresh = defaultState();
  saveState(fresh);
  return fresh;
}
