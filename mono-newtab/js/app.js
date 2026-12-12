/* Mono — arranque, definições, diálogos, galeria e atalhos. */

import * as db from "./db.js";
import { Clock } from "./clock.js";
import { WallpaperController } from "./wallpaper.js";
import { YouTubeController, testYouTubeKey } from "./youtube.js";
import { ChatController } from "./chat.js";
import { BookmarksController } from "./bookmarks.js";
import { $, $$, clamp, dateKeyInTZ, fmtBytes } from "./util.js";
import { setLang, applyI18n, t } from "./i18n.js";

const TIMEZONE_FALLBACK = [
  "UTC",
  "Europe/Lisbon",
  "Europe/Madrid",
  "Europe/Paris",
  "Europe/London",
  "Europe/Berlin",
  "Europe/Rome",
  "America/New_York",
  "America/Chicago",
  "America/Denver",
  "America/Los_Angeles",
  "America/Sao_Paulo",
  "Africa/Luanda",
  "Africa/Cabo_Verde",
  "Asia/Tokyo",
  "Australia/Sydney",
];

function detectTimezone() {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const spoofed = ["UTC", "Etc/UTC", "Etc/GMT", "Etc/UCT", "Atlantic/Reykjavik"];
    if (tz && !spoofed.includes(tz) && /^[A-Za-z]+\/[A-Za-z0-9_+\-/]+$/.test(tz)) return tz;
  } catch {
    /* RFP pode esconder */
  }
  // O RFP do LibreWolf esconde o fuso real e devolve UTC. Este é só um
  // palpite; o primeiro arranque pede sempre confirmação.
  return "Europe/Lisbon";
}

function defaultSettings() {
  return {
    setupDone: false,
    lang: "pt",
    timezone: detectTimezone(),
    hour12: false,
    showSeconds: true,
    overlay: 55,
    blur: 0,
    fit: "cover",
    grayscale: true,
    scanlines: false,
    dailyEnabled: true,
    customActive: false,
    customWallpaperId: null,
    youtubeEnabled: false,
    youtubeAudioOnly: false,
    youtubeKey: "",
    aiEnabled: false,
    aiProvider: "groq",
    aiKey: "",
    aiModel: "",
    searchEngine: "brave",
  };
}

function normalizeSettings(raw) {
  const base = defaultSettings();
  if (!raw || typeof raw !== "object") return base;
  const merged = { ...base, ...raw };
  merged.lang = merged.lang === "en" ? "en" : "pt";
  merged.timezone = typeof merged.timezone === "string" && merged.timezone ? merged.timezone : base.timezone;
  merged.overlay = clamp(Number(merged.overlay) || 0, 0, 90);
  merged.blur = clamp(Number(merged.blur) || 0, 0, 24);
  merged.fit = merged.fit === "contain" ? "contain" : "cover";
  for (const key of [
    "setupDone",
    "hour12",
    "showSeconds",
    "grayscale",
    "scanlines",
    "dailyEnabled",
    "customActive",
    "youtubeEnabled",
    "youtubeAudioOnly",
    "aiEnabled",
  ]) {
    merged[key] = Boolean(merged[key]);
  }
  merged.youtubeKey = String(merged.youtubeKey || "");
  merged.aiProvider = ["groq","openrouter","gemini"].includes(merged.aiProvider) ? merged.aiProvider : "groq";
  merged.aiKey = String(merged.aiKey || "");
  merged.aiModel = String(merged.aiModel || "");
  const engines = ["brave","google","duckduckgo","startpage","qwant"];
  merged.searchEngine = engines.includes(merged.searchEngine) ? merged.searchEngine : "brave";
  return merged;
}

/* ---------- interface base ---------- */

const statusEl = $("#status-line");
const toastEl = $("#toast");
let toastTimer = 0;

function setStatus(message) {
  if (statusEl) statusEl.textContent = `› ${message}`;
}

function toast(message, ms = 2600) {
  if (!toastEl) return;
  toastEl.textContent = message;
  toastEl.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.hidden = true;
  }, ms);
}

const chipLocal = $("#chip-local");
const chipWikimedia = $("#chip-wikimedia");
const chipGoogle = $("#chip-google");
const chipAi = $("#chip-ai");

function setChip(el, on) {
  if (!el) return;
  el.classList.toggle("is-on", Boolean(on));
}

function refreshChips(state = {}) {
  setChip(chipLocal, true);
  if (typeof state.wikimedia === "boolean") setChip(chipWikimedia, state.wikimedia);
  if (typeof state.google === "boolean") setChip(chipGoogle, state.google);
  if (typeof state.ai === "boolean") setChip(chipAi, state.ai);
  updatePrivacyStatus();
}

function syncChipsFromSettings(settings) {
  refreshChips({
    wikimedia: Boolean(settings.setupDone && settings.dailyEnabled && !settings.customActive),
    google: Boolean(settings.youtubeEnabled),
    ai: Boolean(settings.aiEnabled),
  });
}

/* ---------- definições guardadas ---------- */

let settings = normalizeSettings(await db.loadSettings().catch(() => null));

async function saveSettings() {
  try {
    await db.saveSettings(settings);
  } catch (error) {
    toast(`não foi possível guardar: ${error.message || error}`, 4200);
  }
}

/* ---------- relógio ---------- */

const clock = new Clock({
  timeEl: $("#clock-time"),
  dateEl: $("#clock-date"),
  tzEl: $("#clock-tz"),
  weekEl: $("#clock-week"),
  doyEl: $("#clock-doy"),
  hintEl: $("#clock-hint"),
});
clock.setSettings(settings);
clock.start();

/* ---------- wallpapers ---------- */

const wallpapers = new WallpaperController({
  settings,
  saveSettings,
  setStatus,
  toast,
  onChips: (state) => refreshChips(state),
  onChange: () => {
    syncChipsFromSettings(settings);
    fillSettingsForm();
  },
});

/* ---------- player ---------- */

const youtube = new YouTubeController({
  settings,
  saveSettings,
  setStatus,
  toast,
  onChips: (state) => refreshChips(state),
});

/* ---------- chat AI ---------- */

const chat = new ChatController({
  settings,
  saveSettings,
  setStatus,
  toast,
});

/* ---------- bookmarks ---------- */

const bookmarks = new BookmarksController({
  setStatus,
  toast,
});

/* ---------- diálogos ---------- */

function openDialog(id) {
  const dialog = document.getElementById(id);
  if (!dialog) return;
  if (!dialog.open) dialog.showModal();
  if (id === "settings-dialog") {
    fillSettingsForm();
    refreshStorageInfo();
    setTimeout(() => $("#set-timezone")?.focus(), 40);
  }
  if (id === "privacy-dialog") updatePrivacyStatus();
  if (id === "gallery-dialog") renderGallery();
}

function closeDialog(id) {
  const dialog = typeof id === "string" ? document.getElementById(id) : id;
  if (dialog?.open) dialog.close();
}

for (const button of $$("[data-open]")) {
  button.addEventListener("click", () => openDialog(button.dataset.open));
}

for (const button of $$("[data-close]")) {
  button.addEventListener("click", () => closeDialog(button.closest("dialog")));
}

for (const dialog of $$("dialog.tui-dialog")) {
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener("close", () => {
    if (dialog.id === "gallery-dialog") revokeGalleryUrls();
  });
}

/* ---------- formulário de definições ---------- */

const tzSelect = $("#set-timezone");
const overlayInput = $("#set-overlay");
const overlayOut = $("#out-overlay");
const blurInput = $("#set-blur");
const blurOut = $("#out-blur");

function timezoneList() {
  const values = new Set();
  try {
    if (Array.isArray(Intl.supportedValuesOf?.("timeZone"))) {
      for (const tz of Intl.supportedValuesOf("timeZone")) values.add(tz);
    }
  } catch {
    /* lista curta abaixo */
  }
  for (const tz of TIMEZONE_FALLBACK) values.add(tz);
  for (const tz of [settings.timezone, clock.settings?.timezone]) {
    if (tz) values.add(tz);
  }
  return Array.from(values).sort((a, b) => a.localeCompare(b));
}

function populateTimezones() {
  if (!tzSelect || tzSelect.options.length) return;
  const list = timezoneList();
  const frag = document.createDocumentFragment();
  for (const tz of list) {
    const option = document.createElement("option");
    option.value = tz;
    option.textContent = tz;
    frag.append(option);
  }
  tzSelect.append(frag);
}

function fillSettingsForm() {
  if (!tzSelect) return;
  populateTimezones();
  if (!Array.from(tzSelect.options).some((o) => o.value === settings.timezone)) {
    const option = document.createElement("option");
    option.value = settings.timezone;
    option.textContent = settings.timezone;
    tzSelect.append(option);
  }
  tzSelect.value = settings.timezone;
  $("#set-hour12").checked = settings.hour12;
  $("#set-seconds").checked = settings.showSeconds;
  overlayInput.value = String(settings.overlay);
  overlayOut.value = String(settings.overlay);
  overlayOut.textContent = String(settings.overlay);
  blurInput.value = String(settings.blur);
  blurOut.value = String(settings.blur);
  blurOut.textContent = String(settings.blur);
  $("#set-fit").value = settings.fit;
  $("#set-grayscale").checked = settings.grayscale;
  $("#set-scanlines").checked = settings.scanlines;
  $("#set-daily").checked = settings.dailyEnabled;
  $("#set-lang").value = settings.lang;
  $("#set-yt-key").value = settings.youtubeKey;
  $("#set-yt-enabled").checked = settings.youtubeEnabled;
  $("#set-yt-audio").checked = settings.youtubeAudioOnly;
  $("#set-ai-provider").value = settings.aiProvider;
  $("#set-ai-model").value = settings.aiModel;
  $("#set-ai-key").value = settings.aiKey;
  $("#set-ai-enabled").checked = settings.aiEnabled;
  $("#setup-note").hidden = settings.setupDone;
  const saveButton = $("#btn-save-settings");
  if (saveButton) saveButton.textContent = settings.setupDone ? "GUARDAR" : "COMEÇAR";
  const se = $("#search-engine-select");
  if (se) se.value = settings.searchEngine || "brave";
}

overlayInput?.addEventListener("input", () => {
  overlayOut.value = overlayInput.value;
  overlayOut.textContent = overlayInput.value;
});
blurInput?.addEventListener("input", () => {
  blurOut.value = blurInput.value;
  blurOut.textContent = blurInput.value;
});

function isValidTimezone(tz) {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: tz }).format(new Date());
    return true;
  } catch {
    return false;
  }
}

$("#settings-form")?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const timezone = tzSelect.value;
  if (!isValidTimezone(timezone)) {
    toast("fuso horário inválido", 3500);
    return;
  }

  const previousDaily = settings.dailyEnabled;
  settings.lang = $("#set-lang").value === "en" ? "en" : "pt";
  settings.timezone = timezone;
  settings.hour12 = $("#set-hour12").checked;
  settings.showSeconds = $("#set-seconds").checked;
  settings.overlay = clamp(Number(overlayInput.value) || 0, 0, 90);
  settings.blur = clamp(Number(blurInput.value) || 0, 0, 24);
  settings.fit = $("#set-fit").value === "contain" ? "contain" : "cover";
  settings.grayscale = $("#set-grayscale").checked;
  settings.scanlines = $("#set-scanlines").checked;
  settings.dailyEnabled = $("#set-daily").checked;
  settings.youtubeKey = String($("#set-yt-key").value || "").trim();
  settings.youtubeEnabled = $("#set-yt-enabled").checked;
  settings.youtubeAudioOnly = $("#set-yt-audio").checked;
  settings.aiProvider = $("#set-ai-provider").value || "groq";
  settings.aiModel = String($("#set-ai-model").value || "").trim();
  settings.aiKey = String($("#set-ai-key").value || "").trim();
  settings.aiEnabled = $("#set-ai-enabled").checked;
  settings.setupDone = true;

  await saveSettings();
  setLang(settings.lang);
  applyI18n(settings.lang);
  clock.setSettings(settings);
  wallpapers.applyVisuals();
  youtube.setSettings(settings);
  chat.setSettings(settings);
  syncChipsFromSettings(settings);
  fillSettingsForm();
  refreshStorageInfo();

  const needsDaily =
    settings.dailyEnabled && !settings.customActive && (!previousDaily || !wallpapers.meta);
  if (!settings.customActive && (needsDaily || !settings.dailyEnabled)) {
    if (settings.dailyEnabled && needsDaily) await wallpapers.loadDaily(false);
    else if (!settings.dailyEnabled) wallpapers.showEmpty("imagem diária desligada");
  }

  closeDialog("settings-dialog");
  setStatus(settings.setupDone ? t("status.saved","definições guardadas") : t("status.ready","pronto"));
  toast(t("toast.saved","definições guardadas"));
});

$("#btn-save-key")?.addEventListener("click", async () => {
  settings.youtubeKey = String($("#set-yt-key").value || "").trim();
  if (settings.youtubeKey && !/^AIza[0-9A-Za-z_-]{20,}$/.test(settings.youtubeKey)) {
    toast("formato de key inválido (deve começar por AIza)", 4000);
  }
  await saveSettings();
  youtube.setSettings(settings);
  chat.setSettings(settings);
  setStatus(settings.youtubeKey ? t("status.keySaved","API key guardada") : t("status.keyRemoved","API key removida"));
  toast(settings.youtubeKey ? t("toast.keySaved","API key guardada localmente") : t("toast.keyRemoved","API key removida"));
});

$("#btn-clear-key")?.addEventListener("click", async () => {
  settings.youtubeKey = "";
  $("#set-yt-key").value = "";
  await saveSettings();
  youtube.setSettings(settings);
  toast(t("toast.keyRemoved","API key removida"));
});

$("#btn-test-key")?.addEventListener("click", async () => {
  const button = $("#btn-test-key");
  const key = String($("#set-yt-key").value || "").trim();
  if (!key) {
    toast("escreve uma API key primeiro", 3000);
    return;
  }
  button.disabled = true;
  button.textContent = "A TESTAR…";
  try {
    await testYouTubeKey(key);
    toast("key válida · pesquisa YouTube disponível", 4000);
    setStatus("API key testada com sucesso");
  } catch (error) {
    toast(`key inválida: ${error.message || error}`, 5000);
    setStatus("teste da API key falhou");
  } finally {
    button.disabled = false;
    button.textContent = "TESTAR";
  }
});

/* ---------- armazenamento ---------- */

async function refreshStorageInfo() {
  const node = $("#storage-info");
  if (!node) return;
  try {
    const estimate = await db.storageEstimate();
    const all = await db.getAllWallpapers();
    const daily = await db.getAllDaily();
    const parts = [
      `${all.length} wallpaper(s)`,
      `${daily.length} dia(s) em cache`,
      estimate ? `${fmtBytes(estimate.usage || 0)} de ${fmtBytes(estimate.quota || 0)}` : "quota desconhecida",
    ];
    node.textContent = parts.join(" · ");
  } catch {
    node.textContent = "não foi possível ler o armazenamento";
  }
}

$("#btn-clear-daily")?.addEventListener("click", async () => {
  await db.clearDaily();
  await refreshStorageInfo();
  setStatus("cache diária apagada");
  toast("cache diária apagada");
});

$("#btn-clear-wallpapers")?.addEventListener("click", async () => {
  await wallpapers.clearWallpapers();
  await refreshStorageInfo();
});

/* ---------- galeria ---------- */

const galleryGrid = $("#gallery-grid");
const galleryEmpty = $("#gallery-empty");
const galleryUrls = [];

function revokeGalleryUrls() {
  while (galleryUrls.length) {
    try {
      URL.revokeObjectURL(galleryUrls.pop());
    } catch {
      /* noop */
    }
  }
  galleryGrid?.replaceChildren();
}

async function renderGallery() {
  if (!galleryGrid) return;
  revokeGalleryUrls();
  const all = await db.getAllWallpapers();
  galleryEmpty.hidden = all.length > 0;
  if (!all.length) return;

  for (const wp of all) {
    const card = document.createElement("article");
    card.className = "gallery-card";
    if (settings.customActive && settings.customWallpaperId === wp.id) {
      card.classList.add("is-active");
    }

    const img = document.createElement("img");
    img.alt = wp.name || "wallpaper";
    img.loading = "lazy";
    img.decoding = "async";
    if (wp.thumb) {
      const url = URL.createObjectURL(wp.thumb);
      galleryUrls.push(url);
      img.src = url;
    }
    img.style.filter = settings.grayscale ? "grayscale(1)" : "none";

    const meta = document.createElement("div");
    meta.className = "gallery-meta";
    const name = document.createElement("div");
    name.className = "gallery-name";
    name.textContent = wp.name || "imagem";
    name.title = wp.name || "imagem";
    const info = document.createElement("div");
    info.className = "dim small";
    info.textContent = `${wp.width}×${wp.height} · ${fmtBytes(wp.size)}`;
    meta.append(name, info);

    const actions = document.createElement("div");
    actions.className = "gallery-actions";
    const apply = document.createElement("button");
    apply.type = "button";
    apply.textContent = settings.customWallpaperId === wp.id ? "ATIVO" : "APLICAR";
    apply.disabled = Boolean(settings.customActive && settings.customWallpaperId === wp.id);
    apply.addEventListener("click", async () => {
      await wallpapers.applyWallpaper(wp.id);
      await renderGallery();
    });

    const del = document.createElement("button");
    del.type = "button";
    del.textContent = "APAGAR";
    del.addEventListener("click", async () => {
      await db.deleteWallpaper(wp.id);
      if (settings.customWallpaperId === wp.id) {
        settings.customActive = false;
        settings.customWallpaperId = null;
        await saveSettings();
        syncChipsFromSettings(settings);
        if (settings.dailyEnabled) await wallpapers.loadDaily(false);
        else wallpapers.showEmpty("wallpaper apagado");
      }
      await renderGallery();
      await refreshStorageInfo();
      setStatus(`wallpaper apagado: ${wp.name || wp.id}`);
    });

    actions.append(apply, del);
    card.append(img, meta, actions);
    galleryGrid.append(card);
  }
}

$("#btn-gallery-upload")?.addEventListener("click", () => $("#wp-input")?.click());

/* ---------- upload / drag & drop ---------- */

$("#btn-upload")?.addEventListener("click", () => $("#wp-input")?.click());
$("#btn-gallery")?.addEventListener("click", () => openDialog("gallery-dialog"));
$("#btn-daily")?.addEventListener("click", async () => {
  const meta = wallpapers.meta;
  if (meta?.kind === "daily") {
    await wallpapers.loadDaily(true);
  } else {
    await wallpapers.useDaily();
  }
  fillSettingsForm();
  refreshStorageInfo();
});
$("#btn-remove-wp")?.addEventListener("click", async () => {
  await wallpapers.removeCurrent();
  fillSettingsForm();
  refreshStorageInfo();
});

$("#wp-input")?.addEventListener("change", async (event) => {
  const input = event.target;
  const files = input.files;
  input.value = "";
  if (!files?.length) return;
  await wallpapers.upload(files);
  fillSettingsForm();
  await refreshStorageInfo();
  setChip(chipWikimedia, Boolean(settings.dailyEnabled && !settings.customActive));
});

const dropOverlay = $("#drop-overlay");
let dragDepth = 0;

window.addEventListener("dragenter", (event) => {
  if (!event.dataTransfer?.types?.includes("Files")) return;
  dragDepth += 1;
  dropOverlay.hidden = false;
});

window.addEventListener("dragover", (event) => {
  if (event.dataTransfer?.types?.includes("Files")) event.preventDefault();
});

window.addEventListener("dragleave", () => {
  dragDepth = Math.max(0, dragDepth - 1);
  if (!dragDepth) dropOverlay.hidden = true;
});

window.addEventListener("drop", async (event) => {
  if (!event.dataTransfer?.files?.length) return;
  event.preventDefault();
  dragDepth = 0;
  dropOverlay.hidden = true;
  await wallpapers.upload(event.dataTransfer.files);
  fillSettingsForm();
  await refreshStorageInfo();
});

/* ---------- pesquisa web ---------- */

const SEARCH_ENGINES = {
  brave: "https://search.brave.com/search?q=",
  google: "https://www.google.com/search?q=",
  duckduckgo: "https://duckduckgo.com/?q=",
  startpage: "https://www.startpage.com/sp/search?query=",
  qwant: "https://www.qwant.com/?q=",
};

$("#search-form")?.addEventListener("submit", (event) => {
  event.preventDefault();
  const q = String($("#search-input")?.value || "").trim();
  if (!q) return;
  const engine = settings.searchEngine || "brave";
  window.location.href = (SEARCH_ENGINES[engine] || SEARCH_ENGINES.brave) + encodeURIComponent(q);
});

$("#search-engine-select")?.addEventListener("change", async (e) => {
  settings.searchEngine = e.target.value || "brave";
  await saveSettings();
});

/* ---------- player: botões ---------- */

$("#yt-form")?.addEventListener("submit", (event) => youtube.handleSubmit(event));
$("#btn-yt-activate")?.addEventListener("click", () => youtube.activate());
$("#btn-yt-deactivate")?.addEventListener("click", async () => {
  await youtube.deactivate();
  fillSettingsForm();
});
$("#btn-yt-stop")?.addEventListener("click", () => youtube.stop());
$("#btn-yt-open")?.addEventListener("click", () => youtube.openCurrent());
$("#btn-yt-audio")?.addEventListener("click", async () => {
  await youtube.toggleAudioOnly();
  fillSettingsForm();
});

/* ---------- chat AI ---------- */

$("#chat-form")?.addEventListener("submit", async (event) => {
  event.preventDefault();
  await chat.sendMessage($("#chat-input")?.value || "");
});
$("#btn-chat-activate")?.addEventListener("click", async () => {
  await chat.activate();
  fillSettingsForm();
  syncChipsFromSettings(settings);
});
$("#btn-chat-deactivate")?.addEventListener("click", async () => {
  await chat.deactivate();
  fillSettingsForm();
  syncChipsFromSettings(settings);
});
$("#btn-chat-clear")?.addEventListener("click", () => chat.clearLog());

/* ---------- bookmarks ---------- */

$("#bm-form")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const name = $("#bm-name")?.value || "";
  const url = $("#bm-url")?.value || "";
  const ok = await bookmarks.add(name, url);
  if (ok) {
    $("#bm-name").value = "";
    $("#bm-url").value = "";
    $("#bm-name")?.focus();
  }
});

/* ---------- privacidade ---------- */

function updatePrivacyStatus() {
  const node = $("#privacy-status");
  if (!node) return;
  const external = [];
  if (settings.setupDone && settings.dailyEnabled && !settings.customActive) external.push("imagem diária Wikimedia");
  if (settings.youtubeEnabled) external.push("YouTube/Google");
  if (settings.aiEnabled) external.push("AI/Chat");
  node.textContent = external.length
    ? `Estado: exteriores ativos → ${external.join(" + ")}`
    : "Estado: LOCAL — nenhum módulo externo ativo.";
}

$("#panic-btn")?.addEventListener("click", async () => {
  settings.dailyEnabled = false;
  settings.youtubeEnabled = false;
  settings.aiEnabled = false;
  await youtube.deactivate();
  await chat.deactivate();
  await saveSettings();
  youtube.el.results.replaceChildren();
  youtube.el.empty.hidden = false;
  youtube.el.status.textContent = "";
  youtube.el.keyWarning.hidden = false;
  chat.clearLog();
  if (!settings.customActive) wallpapers.showEmpty("modo local: tudo externo desligado");
  syncChipsFromSettings(settings);
  fillSettingsForm();
  updatePrivacyStatus();
  setStatus(t("status.extOff","modo local: tudo externo desligado"));
  toast(t("toast.extOff","tudo externo desligado · página 100% local"), 4000);
});

/* ---------- barra de comando ---------- */

const commandBar = $("#command-bar");
const commandInput = $("#command-input");

function openCommandBar() {
  if (!commandBar) return;
  commandBar.hidden = false;
  commandInput.value = "";
  commandInput.focus();
}

function closeCommandBar() {
  if (commandBar) commandBar.hidden = true;
}

async function runCommand(raw) {
  const line = String(raw || "").trim().replace(/^:+/, "");
  const [verb, ...rest] = line.split(/\s+/);
  const arg = rest.join(" ").toLowerCase();
  switch (verb.toLowerCase()) {
    case "":
      break;
    case "help":
    case "?":
      openDialog("help-dialog");
      break;
    case "settings":
    case "s":
      openDialog("settings-dialog");
      break;
    case "privacy":
    case "p":
      openDialog("privacy-dialog");
      break;
    case "gallery":
    case "g":
      openDialog("gallery-dialog");
      break;
    case "upload":
    case "u":
      $("#wp-input")?.click();
      break;
    case "daily":
      if (arg === "on" || arg === "off") {
        await wallpapers.setDailyEnabled(arg === "on");
        fillSettingsForm();
        setStatus(`imagem diária ${arg === "on" ? "ligada" : "desligada"}`);
      } else {
        const enabled = await wallpapers.toggleDaily();
        fillSettingsForm();
        setStatus(`imagem diária ${enabled ? "ligada" : "desligada"}`);
      }
      break;
    case "yt":
    case "youtube":
      if (settings.youtubeEnabled) $("#yt-search")?.focus();
      else openDialog("settings-dialog");
      break;
    case "audio":
      if (settings.youtubeEnabled) {
        await youtube.toggleAudioOnly();
        fillSettingsForm();
      } else {
        toast("ativa o YouTube primeiro", 2200);
      }
      break;
    case "stop":
      youtube.stop();
      break;
    case "reload":
      location.reload();
      break;
    case "clear-daily":
      await db.clearDaily();
      await refreshStorageInfo();
      setStatus("cache diária apagada");
      break;
    default:
      toast(`comando desconhecido: ${verb}`, 2600);
      setStatus(`comando desconhecido: ${verb}`);
  }
}

commandInput?.addEventListener("keydown", async (event) => {
  if (event.key === "Escape") {
    event.preventDefault();
    closeCommandBar();
    return;
  }
  if (event.key === "Enter") {
    event.preventDefault();
    const value = commandInput.value;
    closeCommandBar();
    await runCommand(value);
  }
});

/* ---------- atalhos globais ---------- */

function isTyping(target) {
  if (!target) return false;
  const tag = target.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target.isContentEditable;
}

function anyDialogOpen() {
  return $$("dialog[open]").length > 0;
}

document.addEventListener("keydown", async (event) => {
  if (event.defaultPrevented) return;

  if (event.key === "Escape") {
    if (!commandBar?.hidden) {
      closeCommandBar();
      return;
    }
    if (anyDialogOpen()) return;
    youtube.stop();
    return;
  }

  if (isTyping(event.target) || anyDialogOpen()) return;
  if (event.ctrlKey || event.metaKey || event.altKey) return;

  switch (event.key) {
    case "?":
      event.preventDefault();
      openDialog("help-dialog");
      break;
    case ":":
      event.preventDefault();
      openCommandBar();
      break;
    case "s":
    case "S":
      event.preventDefault();
      openDialog("settings-dialog");
      break;
    case "p":
    case "P":
      event.preventDefault();
      openDialog("privacy-dialog");
      break;
    case "g":
    case "G":
      event.preventDefault();
      openDialog("gallery-dialog");
      break;
    case "u":
    case "U":
      event.preventDefault();
      $("#wp-input")?.click();
      break;
    case "d":
    case "D":
      event.preventDefault();
      {
        const enabled = await wallpapers.toggleDaily();
        fillSettingsForm();
        setStatus(`imagem diária ${enabled ? "ligada" : "desligada"}`);
      }
      break;
    case "m":
    case "M":
      event.preventDefault();
      if (settings.youtubeEnabled) $("#yt-search")?.focus();
      else {
        setStatus(t("yt.off","módulo YouTube desligado"));
        toast(t("toast.ytEnable","ativa o módulo YouTube no painel PLAYER"));
      }
      break;
    case "w":
    case "W":
      event.preventDefault();
      openDialog("settings-dialog");
      break;
    default:
      break;
  }
});

/* ---------- rotação da imagem diária ---------- */

let currentDateKey = dateKeyInTZ(settings.timezone);
setInterval(async () => {
  const key = dateKeyInTZ(settings.timezone);
  if (key === currentDateKey) return;
  currentDateKey = key;
  if (settings.dailyEnabled && !settings.customActive) {
    await wallpapers.loadDaily(false);
    refreshStorageInfo();
  }
}, 30_000);

document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") {
    clock.start();
    clock.render();
    currentDateKey = dateKeyInTZ(settings.timezone);
  } else {
    clock.stop();
  }
});
window.addEventListener("pagehide", () => {
  clock.stop();
  youtube.stop();
});

/* ---------- arranque ---------- */

async function init() {
  setLang(settings.lang);
  applyI18n(settings.lang);
  await wallpapers.init();
  youtube.setSettings(settings);
  chat.setSettings(settings);
  await bookmarks.init();
  syncChipsFromSettings(settings);
  fillSettingsForm();
  updatePrivacyStatus();
  setStatus(settings.setupDone ? t("status.ready","pronto · tudo local") : t("status.first","primeiro arranque · confirma as definições"));

  if (!settings.setupDone) {
    openDialog("settings-dialog");
    setStatus(t("status.first","primeiro arranque: confirma o fuso e a imagem diária"));
  }
}

init().catch((error) => {
  setStatus(`erro no arranque: ${error.message || error}`);
  console.error(error);
});
