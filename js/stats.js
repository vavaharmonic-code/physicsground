/* Live Users & Installed/Browser Usage Tracker */

const DEVICE_KEY = "pg_device_id_v1";
const SESSION_KEY = "pg_session_counted_v1";
const HEARTBEAT_MS = 30000;

function generateId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID().replace(/-/g, "");
  }
  return `pg_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 12)}`;
}

export function getDeviceId() {
  try {
    let id = localStorage.getItem(DEVICE_KEY);
    if (!id || !/^[a-zA-Z0-9_-]{8,64}$/.test(id)) {
      id = generateId();
      localStorage.setItem(DEVICE_KEY, id);
    }
    return id;
  } catch {
    return generateId();
  }
}

export function detectAppMode() {
  try {
    const standalone = window.matchMedia?.("(display-mode: standalone)").matches;
    const fullscreen = window.matchMedia?.("(display-mode: fullscreen)").matches;
    const iosStandalone = window.navigator?.standalone === true;
    return standalone || fullscreen || iosStandalone ? "installed" : "browser";
  } catch {
    return "browser";
  }
}

let currentStats = null;
let installedOverride = false;
let timerId = null;

function effectiveMode() {
  return installedOverride ? "installed" : detectAppMode();
}

export function getLatestStats() {
  return currentStats;
}

export async function pingStats(onUpdate, { forceVisit = false } = {}) {
  let isVisit = forceVisit;
  try {
    if (!sessionStorage.getItem(SESSION_KEY)) {
      sessionStorage.setItem(SESSION_KEY, "1");
      isVisit = true;
    }
  } catch {}

  try {
    const resp = await fetch("/api/stats", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
      body: JSON.stringify({
        id: getDeviceId(),
        mode: effectiveMode(),
        visit: isVisit,
      }),
    });
    if (!resp.ok) return null;
    const data = await resp.json();
    currentStats = data;
    onUpdate?.(data, effectiveMode());
    return data;
  } catch {
    return null;
  }
}

export async function fetchStatsOnly(onUpdate) {
  try {
    const resp = await fetch("/api/stats", { cache: "no-store" });
    if (!resp.ok) return null;
    const data = await resp.json();
    currentStats = data;
    onUpdate?.(data, effectiveMode());
    return data;
  } catch {
    return null;
  }
}

export function initLiveStats(onUpdate) {
  // Initial heartbeat + visit count
  pingStats(onUpdate);

  // Immediately record when user installs the PWA
  window.addEventListener("appinstalled", () => {
    installedOverride = true;
    pingStats(onUpdate);
  });

  // Periodic heartbeat while page is visible
  if (timerId) clearInterval(timerId);
  timerId = setInterval(() => {
    if (document.visibilityState === "visible") {
      pingStats(onUpdate);
    }
  }, HEARTBEAT_MS);

  // Update right away when returning to tab / app
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") {
      pingStats(onUpdate);
    }
  });
}
