/* Vercel Serverless Function: Real-time live user count & browser vs installed PWA stats */
import { BlobNotFoundError, BlobPreconditionFailedError, get, put } from "@vercel/blob";

const BLOB_PATH = "stats/live-users.json";
const LIVE_WINDOW_MS = 90 * 1000; // Active within the last 90 seconds
const MAX_DEVICES = 15000;
const MAX_RETRIES = 4;

function emptyStore() {
  return {
    totalVisits: 0,
    archivedBrowser: 0,
    archivedInstalled: 0,
    devices: {},
    updatedAt: Date.now(),
  };
}

function isValidDeviceId(id) {
  return typeof id === "string" && /^[a-zA-Z0-9_-]{8,64}$/.test(id);
}

async function readStore() {
  try {
    const res = await get(BLOB_PATH, { access: "private", useCache: false });
    if (!res || res.statusCode !== 200 || !res.stream) {
      return { data: emptyStore(), etag: null };
    }
    const text = await new Response(res.stream).text();
    const parsed = JSON.parse(text);
    const data = {
      totalVisits: Number(parsed.totalVisits || 0),
      archivedBrowser: Number(parsed.archivedBrowser || 0),
      archivedInstalled: Number(parsed.archivedInstalled || 0),
      devices: parsed.devices && typeof parsed.devices === "object" ? parsed.devices : {},
      updatedAt: Number(parsed.updatedAt || Date.now()),
    };
    return { data, etag: res.blob?.etag || null };
  } catch (err) {
    if (err instanceof BlobNotFoundError || err?.name === "BlobNotFoundError") {
      return { data: emptyStore(), etag: null };
    }
    throw err;
  }
}

async function writeStore(data, etag) {
  const opts = {
    access: "private",
    contentType: "application/json",
    allowOverwrite: true,
    addRandomSuffix: false,
  };
  if (etag) opts.ifMatch = etag;
  await put(BLOB_PATH, JSON.stringify(data), opts);
}

function pruneIfNeeded(store) {
  const entries = Object.entries(store.devices);
  if (entries.length <= MAX_DEVICES) return;
  entries.sort((a, b) => (a[1].lastSeen || 0) - (b[1].lastSeen || 0));
  const removeCount = entries.length - MAX_DEVICES;
  for (let i = 0; i < removeCount; i++) {
    const [k, rec] = entries[i];
    if (rec?.wasInstalled) store.archivedInstalled += 1;
    else store.archivedBrowser += 1;
    delete store.devices[k];
  }
}

function summarize(store, now = Date.now()) {
  let liveNow = 0;
  let liveBrowser = 0;
  let liveInstalled = 0;
  let browserUsers = store.archivedBrowser || 0;
  let installedUsers = store.archivedInstalled || 0;

  for (const rec of Object.values(store.devices)) {
    if (!rec) continue;
    if (rec.wasInstalled) installedUsers += 1;
    else browserUsers += 1;

    if (now - Number(rec.lastSeen || 0) <= LIVE_WINDOW_MS) {
      liveNow += 1;
      if (rec.mode === "installed") liveInstalled += 1;
      else liveBrowser += 1;
    }
  }

  return {
    liveNow,
    liveBrowser,
    liveInstalled,
    totalUsers: browserUsers + installedUsers,
    browserUsers,
    installedUsers,
    totalVisits: Number(store.totalVisits || 0),
    updatedAt: now,
  };
}

async function parseJsonBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  if (typeof req.body === "string") {
    try { return JSON.parse(req.body); } catch { return {}; }
  }
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  if (!chunks.length) return {};
  try { return JSON.parse(Buffer.concat(chunks).toString("utf8")); } catch { return {}; }
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate");
  res.setHeader("Content-Type", "application/json; charset=utf-8");

  try {
    if (req.method === "GET") {
      const { data } = await readStore();
      return res.status(200).json(summarize(data));
    }

    if (req.method === "POST") {
      const body = await parseJsonBody(req);
      const id = body?.id;
      const mode = body?.mode === "installed" ? "installed" : "browser";
      const isVisit = Boolean(body?.visit);

      if (!isValidDeviceId(id)) {
        return res.status(400).json({ error: "Invalid device id" });
      }

      const now = Date.now();
      for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
        const { data, etag } = await readStore();
        const prev = data.devices[id];
        data.devices[id] = {
          mode,
          wasInstalled: Boolean(prev?.wasInstalled || mode === "installed"),
          firstSeen: Number(prev?.firstSeen || now),
          lastSeen: now,
        };
        if (isVisit || !prev) {
          data.totalVisits = Number(data.totalVisits || 0) + 1;
        }
        data.updatedAt = now;
        pruneIfNeeded(data);

        try {
          await writeStore(data, etag);
          return res.status(200).json(summarize(data, now));
        } catch (err) {
          if (
            (err instanceof BlobPreconditionFailedError || err?.name === "BlobPreconditionFailedError") &&
            attempt < MAX_RETRIES - 1
          ) {
            continue;
          }
          throw err;
        }
      }
    }

    return res.status(405).json({ error: "Method not allowed" });
  } catch (err) {
    console.error("Stats API error:", err);
    return res.status(500).json({ error: "Unable to load stats" });
  }
}
