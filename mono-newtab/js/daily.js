/* Imagem diária da Wikimedia. Módulo externo opt-in, com cache local. */

import * as db from "./db.js";
import { dateKeyInTZ } from "./util.js";

const API_BASE = "https://api.wikimedia.org/feed/v1/wikipedia/en/featured";
const ALLOWED_IMAGE_HOSTS = new Set([
  "upload.wikimedia.org",
  "thumb.wikimedia.org",
  "commons.wikimedia.org",
]);
const MAX_IMAGE_BYTES = 32 * 1024 * 1024;

function assertAllowedImageUrl(raw) {
  let url;
  try {
    url = new URL(raw);
  } catch {
    return null;
  }
  if (url.protocol !== "https:") return null;
  if (!ALLOWED_IMAGE_HOSTS.has(url.hostname)) return null;
  url.search = "";
  return url.toString();
}

function upgradedThumb(raw) {
  const clean = String(raw || "").split("?")[0];
  const url = assertAllowedImageUrl(clean);
  if (!url) return null;
  return url.replace(/\/(\d+)px-/, "/1920px-");
}

async function fetchImageBlob(candidates, signal) {
  const seen = new Set();
  for (const candidate of candidates) {
    const url = assertAllowedImageUrl(candidate);
    if (!url || seen.has(url)) continue;
    seen.add(url);
    try {
      const response = await fetch(url, {
        credentials: "omit",
        referrerPolicy: "no-referrer",
        cache: "no-store",
        signal,
        headers: { "Api-User-Agent": "MONO-NEWTAB/1.0 (local; sem telemetria)" },
      });
      if (!response.ok) continue;
      const type = response.headers.get("content-type") || "";
      if (!type.startsWith("image/")) continue;
      const length = Number(response.headers.get("content-length") || 0);
      if (length > MAX_IMAGE_BYTES) continue;
      const blob = await response.blob();
      if (!blob.type.startsWith("image/") || blob.size < 2048 || blob.size > MAX_IMAGE_BYTES) continue;
      return blob;
    } catch (error) {
      if (error?.name === "AbortError") throw error;
    }
  }
  return null;
}

export async function fetchDailyFromWikimedia(dateKey, { signal } = {}) {
  const [year, month, day] = String(dateKey).split("-");
  if (!year || !month || !day) throw new Error("data inválida");

  const response = await fetch(`${API_BASE}/${year}/${month}/${day}`, {
    credentials: "omit",
    referrerPolicy: "no-referrer",
    cache: "no-store",
    signal,
    headers: { "Api-User-Agent": "MONO-NEWTAB/1.0 (local; sem telemetria)" },
  });

  if (!response.ok) {
    throw new Error(`Wikimedia respondeu ${response.status}`);
  }

  const data = await response.json();
  const image = data?.image;
  if (!image) throw new Error("a Wikimedia não devolveu imagem para este dia");

  const thumb = image.thumbnail?.source || "";
  const original = image.image?.source || "";
  const candidates = [upgradedThumb(thumb), thumb, original].filter(Boolean);
  const blob = await fetchImageBlob(candidates, signal);
  if (!blob) throw new Error("não foi possível descarregar a imagem da Wikimedia");

  return {
    date: dateKey,
    blob,
    title: String(image.title || "Wikimedia Commons").replace(/^File:/, ""),
    artist: String(image.artist?.text || "").trim(),
    credit: String(image.credit?.text || "").trim(),
    license: String(image.license?.type || "").trim(),
    pageUrl: String(image.file_page || ""),
    fetchedAt: Date.now(),
    source: "wikimedia",
  };
}

export async function getDailyImage({ timeZone, force = false, signal } = {}) {
  const dateKey = dateKeyInTZ(timeZone || "UTC");
  const cached = await db.getDaily(dateKey);

  if (cached && !force) return cached;

  try {
    const fresh = await fetchDailyFromWikimedia(dateKey, { signal });
    await db.putDaily(fresh);
    await db.pruneDaily(12);
    return fresh;
  } catch (error) {
    if (cached) return cached;
    throw error;
  }
}

export async function getLatestCachedDaily() {
  const all = await db.getAllDaily();
  if (!all.length) return null;
  return all.sort((a, b) => String(b.date).localeCompare(String(a.date)))[0];
}
