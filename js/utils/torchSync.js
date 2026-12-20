/* Safe optional Android Chrome WebRTC/MediaDevices rear LED torch sync helper.
 * Always wrapped in try/catch with graceful screen-flash fallback so gameplay
 * never breaks on unsupported browsers (iOS Safari, desktop, or denied permission).
 */

let stream = null;
let videoTrack = null;
let torchSupported = false;
let enabled = false;
let permissionState = "idle"; // "idle" | "granted" | "denied" | "unsupported"

export function getTorchStatus() {
  return { enabled, torchSupported, permissionState };
}

export async function enableTorchSync() {
  enabled = true;
  if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== "function") {
    torchSupported = false;
    permissionState = "unsupported";
    return {
      ok: false,
      fallback: true,
      message: "Device torch unsupported — using screen-only flash sync.",
    };
  }

  try {
    if (!stream) {
      stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" } },
        audio: false,
      });
      videoTrack = stream.getVideoTracks()[0] || null;
    }

    if (!videoTrack) {
      torchSupported = false;
      permissionState = "unsupported";
      return { ok: false, fallback: true, message: "No rear camera found — using screen flash." };
    }

    const caps = typeof videoTrack.getCapabilities === "function" ? videoTrack.getCapabilities() : {};
    if (!caps || !("torch" in caps)) {
      torchSupported = false;
      permissionState = "unsupported";
      return { ok: false, fallback: true, message: "Torch not supported on this browser — using screen flash." };
    }

    torchSupported = true;
    permissionState = "granted";
    return { ok: true, fallback: false, message: "Phone Flash Sync enabled!" };
  } catch (err) {
    torchSupported = false;
    permissionState = err && err.name === "NotAllowedError" ? "denied" : "unsupported";
    return {
      ok: false,
      fallback: true,
      message:
        permissionState === "denied"
          ? "Camera permission denied — using screen-only flash sync."
          : "Torch unavailable — using screen-only flash sync.",
    };
  }
}

export function disableTorchSync() {
  enabled = false;
  if (videoTrack) {
    try {
      if (torchSupported) {
        videoTrack.applyConstraints({ advanced: [{ torch: false }] }).catch(() => {});
      }
      videoTrack.stop();
    } catch {}
  }
  if (stream) {
    try {
      stream.getTracks().forEach((t) => t.stop());
    } catch {}
  }
  stream = null;
  videoTrack = null;
  torchSupported = false;
}

async function setHardwareTorch(on) {
  if (!enabled || !videoTrack || !torchSupported) return;
  try {
    await videoTrack.applyConstraints({ advanced: [{ torch: Boolean(on) }] });
  } catch {
    torchSupported = false;
  }
}

export function triggerFlashPulse(screenFlashCallback, durationMs = 110) {
  if (typeof screenFlashCallback === "function") screenFlashCallback();
  if (!enabled || !torchSupported) return;
  setHardwareTorch(true);
  setTimeout(() => setHardwareTorch(false), durationMs);
}

export function triggerWinBlinkPattern(screenFlashCallback) {
  const blinks = [0, 220, 440];
  blinks.forEach((delay) => {
    setTimeout(() => triggerFlashPulse(screenFlashCallback, 95), delay);
  });
}
