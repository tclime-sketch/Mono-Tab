/* Utilidades sem dependências. */

export const $ = (selector, root = document) => root.querySelector(selector);
export const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

export function fmtBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  let n = bytes;
  let i = 0;
  while (n >= 1024 && i < units.length - 1) {
    n /= 1024;
    i += 1;
  }
  return `${n.toFixed(n >= 10 || i === 0 ? 0 : 1)} ${units[i]}`;
}

export function debounce(fn, ms = 250) {
  let timer = 0;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
}

export function safeRevoke(url) {
  if (url) {
    try {
      URL.revokeObjectURL(url);
    } catch {
      /* noop */
    }
  }
}

export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

export function dateKeyInTZ(timeZone, date = new Date()) {
  try {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).formatToParts(date);
    const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
    return `${map.year}-${map.month}-${map.day}`;
  } catch {
    return date.toISOString().slice(0, 10);
  }
}

export function localDateParts(timeZone, date = new Date()) {
  try {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).formatToParts(date);
    const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
    return { year: Number(map.year), month: Number(map.month), day: Number(map.day) };
  } catch {
    return { year: date.getUTCFullYear(), month: date.getUTCMonth() + 1, day: date.getUTCDate() };
  }
}

export function isoWeekAndDayOfYear({ year, month, day }) {
  const utc = new Date(Date.UTC(year, month - 1, day));
  const dayNum = utc.getUTCDay() || 7;
  utc.setUTCDate(utc.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(utc.getUTCFullYear(), 0, 1));
  const week = Math.ceil(((utc - yearStart) / 86400000 + 1) / 7);
  const start = Date.UTC(year, 0, 1);
  const doy = Math.floor((Date.UTC(year, month - 1, day) - start) / 86400000) + 1;
  return { week, doy };
}

/**
 * Redimensiona e converte uma imagem para WebP (fallback JPEG).
 * Devolve um Blob já pronto para IndexedDB.
 */
export async function compressImage(fileOrBlob, maxEdge = 2560, quality = 0.86) {
  const decoded = await decodeImage(fileOrBlob);
  const { source, width, height, cleanup } = decoded;

  try {
    if (!width || !height) throw new Error("imagem sem dimensões");
    const scale = Math.min(1, maxEdge / Math.max(width, height));
    const w = Math.max(1, Math.round(width * scale));
    const h = Math.max(1, Math.round(height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) throw new Error("canvas indisponível");
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(source, 0, 0, w, h);

    let blob = await canvasToBlob(canvas, "image/webp", quality);
    if (!blob) blob = await canvasToBlob(canvas, "image/jpeg", quality);
    if (!blob) throw new Error("não foi possível codificar a imagem");
    return { blob, width: w, height: h, type: blob.type };
  } finally {
    cleanup();
  }
}

export async function makeThumbnail(blob, maxEdge = 420, quality = 0.8) {
  const decoded = await decodeImage(blob);
  const { source, width, height, cleanup } = decoded;
  try {
    const scale = Math.min(1, maxEdge / Math.max(width, height));
    const w = Math.max(1, Math.round(width * scale));
    const h = Math.max(1, Math.round(height * scale));
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("canvas indisponível");
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(source, 0, 0, w, h);
    const out = await canvasToBlob(canvas, "image/webp", quality);
    return out || blob;
  } finally {
    cleanup();
  }
}

function canvasToBlob(canvas, type, quality) {
  return new Promise((resolve) => {
    try {
      canvas.toBlob((blob) => resolve(blob), type, quality);
    } catch {
      resolve(null);
    }
  });
}

async function decodeImage(fileOrBlob) {
  try {
    const bitmap = await createImageBitmap(fileOrBlob, { imageOrientation: "from-image" });
    return {
      source: bitmap,
      width: bitmap.width,
      height: bitmap.height,
      cleanup: () => {
        try {
          bitmap.close();
        } catch {
          /* noop */
        }
      },
    };
  } catch {
    const url = URL.createObjectURL(fileOrBlob);
    try {
      const img = new Image();
      img.decoding = "async";
      img.src = url;
      await img.decode();
      return {
        source: img,
        width: img.naturalWidth,
        height: img.naturalHeight,
        cleanup: () => safeRevoke(url),
      };
    } catch (error) {
      safeRevoke(url);
      throw error;
    }
  }
}

export function formatDurationFromISO(iso) {
  if (!iso || typeof iso !== "string") return "";
  const match = iso.match(/^P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+(?:\.\d+)?)S)?$/);
  if (!match) return "";
  const days = Number(match[1] || 0);
  const hours = Number(match[2] || 0) + days * 24;
  const minutes = Number(match[3] || 0);
  const seconds = Math.floor(Number(match[4] || 0));
  const total = hours * 3600 + minutes * 60 + seconds;
  return formatSeconds(total);
}

export function formatSeconds(total) {
  if (!Number.isFinite(total) || total < 0) return "0:00";
  const s = Math.floor(total % 60);
  const m = Math.floor((total / 60) % 60);
  const h = Math.floor(total / 3600);
  if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  return `${m}:${String(s).padStart(2, "0")}`;
}

const VIDEO_ID = /^[A-Za-z0-9_-]{11}$/;

/**
 * Aceita ID, youtu.be, watch?v=, shorts, live, embed, music.youtube.com,
 * playlists e links com list=. Devolve null se for uma pesquisa normal.
 */
export function parseYouTubeInput(raw) {
  const input = String(raw || "").trim();
  if (!input) return null;
  if (VIDEO_ID.test(input)) return { videoId: input, listId: "" };

  let url;
  try {
    url = new URL(input.startsWith("http") ? input : `https://${input}`);
  } catch {
    return null;
  }

  const host = url.hostname.replace(/^www\./, "").toLowerCase();
  const allowed = [
    "youtube.com",
    "m.youtube.com",
    "music.youtube.com",
    "youtu.be",
    "youtube-nocookie.com",
  ];
  if (!allowed.includes(host) && !host.endsWith(".youtube.com")) return null;

  const listId = url.searchParams.get("list") || "";
  let videoId = url.searchParams.get("v") || "";

  if (!videoId && host === "youtu.be") {
    videoId = url.pathname.split("/").filter(Boolean)[0] || "";
  }
  if (!videoId) {
    const parts = url.pathname.split("/").filter(Boolean);
    const marker = parts.findIndex((p) => ["shorts", "embed", "live", "v"].includes(p));
    if (marker >= 0 && parts[marker + 1]) videoId = parts[marker + 1];
  }

  if (videoId && !VIDEO_ID.test(videoId)) videoId = "";
  if (!videoId && !listId) return null;
  return { videoId, listId };
}

export function youtubeWatchUrl({ videoId, listId }) {
  if (videoId) {
    const params = new URLSearchParams({ v: videoId });
    if (listId) params.set("list", listId);
    return `https://music.youtube.com/watch?${params.toString()}`;
  }
  if (listId) return `https://music.youtube.com/playlist?list=${encodeURIComponent(listId)}`;
  return "https://music.youtube.com/";
}
