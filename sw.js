const CACHE_NAME = "physics-ground-v20";
const ASSETS = [
  "./",
  "./index.html",
  "./styles.css",
  "./manifest.json",
  "./icons/icon.svg",
  "./js/vendor/matter.min.js",
  "./js/physics/terrain.js",
  "./js/physics/vehicleBuilder.js",
  "./js/utils/fx.js",
  "./js/utils/torchSync.js",
  "./js/demo.js",
  "./js/main.js",
  "./js/stats.js",
  "./js/storage.js",
  "./js/audio.js",
  "./js/illustrations.js",
  "./js/games/lens_beam.js",
  "./js/games/gravity_well.js",
  "./js/games/pendulum_rhythm.js",
  "./js/games/bridge_snap.js",
  "./js/games/echo_pulse.js",
  "./js/games/magnet_shift.js",
  "./js/games/paper_glider.js",
  "./js/games/chain_reaction.js",
  "./js/games/carRace.js",
  "./js/games/bikeRace.js",
  "./js/games/ragdollDismount.js",
  "./js/games/happyWheels.js",
  "./js/games/tabsBattle.js",
  "./js/games/bottleFlip.js",
  "./js/games/cupStack.js",
  "./js/games/hammerClimb.js",
  "./js/games/magbotLab.js",
  "./js/games/gravityFlipRun.js",
  "./js/games/densityTank.js",
  "./js/games/pendulumSwing.js",
  "./js/games/prismShadow.js",
  "./js/games/magRail.js",
  "./js/games/dipoleSlingshot.js",
  "./js/games/ferroDrops.js",
  "./js/games/magStack.js",
  "./js/games/shadowBalance.js",
  "./js/games/polarityFerry.js",
  "./js/games/bubbleLift.js",
  "./js/games/dosaChef.js",
  "./js/games/gearChain.js"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Network-first strategy so live updates always show immediately on refresh
self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/") || url.pathname.startsWith("/_vercel/")) return;

  event.respondWith(
    fetch(event.request)
      .then((resp) => {
        if (resp.ok) {
          const clone = resp.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone)).catch(() => {});
        }
        return resp;
      })
      .catch(() => caches.match(event.request))
  );
});
