/* Wallpapers locais + imagem diária da Wikimedia. */

import * as db from "./db.js";
import { getDailyImage, getLatestCachedDaily } from "./daily.js";
import { $, fmtBytes, compressImage, makeThumbnail, safeRevoke } from "./util.js";

const BG = document.getElementById("bg-layer");
const SCRIM = document.getElementById("bg-scrim");

export class WallpaperController {
  constructor({ settings, saveSettings, setStatus, toast, onChips, onChange }) {
    this.settings = settings;
    this.saveSettings = saveSettings;
    this.setStatus = setStatus || (() => {});
    this.toast = toast || (() => {});
    this.onChips = onChips || (() => {});
    this.onChange = onChange || (() => {});

    this.currentUrl = "";
    this.currentBlob = null;
    this.meta = null;
    this.dailyAbort = null;
    this.loading = false;

    this.el = {
      badge: $("#wp-badge"),
      name: $("#wp-name"),
      source: $("#wp-source"),
      credit: $("#wp-credit"),
      note: $("#wp-note"),
      dailyBtn: $("#btn-daily"),
      removeBtn: $("#btn-remove-wp"),
      uploadBtn: $("#btn-upload"),
      galleryBtn: $("#btn-gallery"),
      input: $("#wp-input"),
    };
  }

  async init() {
    this.applyVisuals();
    if (!this.settings.setupDone) {
      this.showEmpty("primeiro arranque · confirma as definições");
      return;
    }
    if (this.settings.customActive && this.settings.customWallpaperId) {
      const wp = await db.getWallpaper(this.settings.customWallpaperId);
      if (wp) {
        this.setImage(wp.blob, {
          kind: "upload",
          name: wp.name,
          source: "upload local",
          credit: `${wp.width}×${wp.height} · ${fmtBytes(wp.size)}`,
          pageUrl: "",
        });
        return;
      }
      this.settings.customActive = false;
      this.settings.customWallpaperId = null;
      await this.saveSettings();
      this.onChange();
    }

    if (!this.settings.dailyEnabled) {
      this.showEmpty("imagem diária desligada");
      return;
    }
    await this.loadDaily(false);
  }

  applyVisuals() {
    const s = this.settings;
    const blur = Number(s.blur) || 0;
    const grayscale = s.grayscale ? 1 : 0;
    const overlay = Math.min(90, Math.max(0, Number(s.overlay) || 0));

    BG.style.backgroundSize = s.fit === "contain" ? "contain" : "cover";
    BG.style.filter = `grayscale(${grayscale}) blur(${blur}px)`;
    BG.style.transform = blur > 0 ? "scale(1.05)" : "scale(1)";
    SCRIM.style.background = `rgba(0, 0, 0, ${overlay / 100})`;
    document.body.classList.toggle("scanlines", Boolean(s.scanlines));
  }

  setImage(blob, meta) {
    safeRevoke(this.currentUrl);
    this.currentBlob = blob;
    this.currentUrl = URL.createObjectURL(blob);
    BG.style.backgroundImage = `url("${this.currentUrl}")`;
    this.meta = meta;
    this.updatePanel();
    this.onChips({ wikimedia: meta?.kind === "daily" });
  }

  showEmpty(reason = "") {
    safeRevoke(this.currentUrl);
    this.currentUrl = "";
    this.currentBlob = null;
    this.meta = null;
    BG.style.backgroundImage = "none";
    this.updatePanel(reason);
    this.onChips({ wikimedia: false });
  }

  updatePanel(reason = "") {
    const custom = Boolean(this.settings.customActive);
    const daily = this.settings.dailyEnabled;
    const meta = this.meta;

    if (meta) {
      this.el.badge.textContent = meta.kind === "daily" ? "DIÁRIA" : "CUSTOM";
      this.el.badge.classList.add("is-live");
      this.el.name.textContent = meta.name || "Sem nome";
      this.el.source.textContent = meta.source || "";
      this.el.credit.textContent = meta.credit || "";
      this.el.removeBtn.disabled = false;
      this.el.dailyBtn.textContent = meta.kind === "daily" ? "ATUALIZAR" : "USAR DIÁRIA";
      this.el.note.textContent =
        meta.kind === "daily"
          ? "cache local · módulo Wikimedia (1 pedido/dia)"
          : "DIÁRIA SUSPENSA — imagem personalizada ativa";
      return;
    }

    this.el.badge.textContent = "VAZIO";
    this.el.badge.classList.remove("is-live");
    this.el.name.textContent = "Sem fundo";
    this.el.source.textContent = reason || (daily ? "imagem diária indisponível" : "imagem diária desligada");
    this.el.credit.textContent = "";
    this.el.removeBtn.disabled = true;
    this.el.dailyBtn.textContent = "DIÁRIA";
    this.el.note.textContent = custom
      ? "imagem personalizada em falta; escolhe outra na galeria"
      : "sem pedidos de rede até ativares uma imagem diária";
  }

  async loadDaily(force = false) {
    if (this.settings.customActive) {
      this.setStatus("imagem diária suspensa: há uma imagem personalizada ativa");
      return;
    }
    if (!this.settings.dailyEnabled) {
      this.showEmpty("imagem diária desligada");
      return;
    }

    this.dailyAbort?.abort();
    this.dailyAbort = new AbortController();
    const { signal } = this.dailyAbort;
    this.loading = true;
    this.setStatus(force ? "a atualizar imagem diária da Wikimedia…" : "a obter imagem diária da Wikimedia…");

    try {
      const day = await getDailyImage({
        timeZone: this.settings.timezone,
        force,
        signal,
      });
      if (signal.aborted) return;
      this.setImage(day.blob, {
        kind: "daily",
        name: day.title,
        source: `Wikimedia · ${day.date}`,
        credit: [day.artist, day.license].filter(Boolean).join(" · "),
        pageUrl: day.pageUrl,
        date: day.date,
      });
      this.setStatus(`imagem diária pronta: ${day.date}`);
    } catch (error) {
      if (error?.name === "AbortError") return;
      const latest = await getLatestCachedDaily();
      if (latest) {
        this.setImage(latest.blob, {
          kind: "daily",
          name: latest.title,
          source: `Wikimedia · ${latest.date} (cache)`,
          credit: [latest.artist, latest.license].filter(Boolean).join(" · "),
          pageUrl: latest.pageUrl,
          date: latest.date,
        });
        this.setStatus(`sem rede: a usar a última imagem em cache (${latest.date})`);
      } else {
        this.showEmpty("sem rede e sem cache diária");
        this.setStatus(`imagem diária falhou: ${error.message || error}`);
      }
    } finally {
      this.loading = false;
    }
  }

  async upload(files) {
    const list = Array.from(files || []).filter((file) => file.type.startsWith("image/"));
    if (!list.length) {
      this.toast("nenhum ficheiro de imagem válido");
      return;
    }

    this.setStatus(`a importar ${list.length} imagem(ns)…`);
    const imported = [];
    for (const file of list) {
      try {
        const compressed = await compressImage(file, 2560, 0.86);
        const thumb = await makeThumbnail(compressed.blob, 420, 0.8);
        const id =
          globalThis.crypto?.randomUUID?.() ||
          `${Date.now()}-${Math.random().toString(16).slice(2)}`;
        const wallpaper = {
          id,
          name: file.name || "imagem",
          blob: compressed.blob,
          thumb,
          width: compressed.width,
          height: compressed.height,
          size: compressed.blob.size,
          originalSize: file.size,
          addedAt: Date.now(),
        };
        await db.putWallpaper(wallpaper);
        imported.push(wallpaper);
      } catch (error) {
        this.toast(`falhou ${file.name}: ${error.message || error}`);
      }
    }

    if (!imported.length) {
      this.setStatus("não foi possível importar nenhuma imagem");
      return;
    }

    const chosen = imported[imported.length - 1];
    this.settings.customActive = true;
    this.settings.customWallpaperId = chosen.id;
    await this.saveSettings();
    this.setImage(chosen.blob, {
      kind: "upload",
      name: chosen.name,
      source: "upload local",
      credit: `${chosen.width}×${chosen.height} · ${fmtBytes(chosen.size)}`,
      pageUrl: "",
    });
    this.onChange();
    this.onWallpapersChanged?.();
    this.setStatus(
      imported.length === 1
        ? `wallpaper aplicado: ${chosen.name}`
        : `${imported.length} wallpapers importados; a usar ${chosen.name}`
    );
    this.toast(`wallpaper aplicado · diária suspensa`);
  }

  async applyWallpaper(id) {
    const wp = await db.getWallpaper(id);
    if (!wp) {
      this.toast("wallpaper não encontrado");
      return false;
    }
    this.settings.customActive = true;
    this.settings.customWallpaperId = id;
    await this.saveSettings();
    this.setImage(wp.blob, {
      kind: "upload",
      name: wp.name,
      source: "upload local",
      credit: `${wp.width}×${wp.height} · ${fmtBytes(wp.size)}`,
      pageUrl: "",
    });
    this.onChange();
    this.setStatus(`wallpaper aplicado: ${wp.name} · diária suspensa`);
    return true;
  }

  async useDaily() {
    this.settings.customActive = false;
    this.settings.customWallpaperId = null;
    this.settings.dailyEnabled = true;
    await this.saveSettings();
    this.onChange();
    await this.loadDaily(true);
  }

  async removeCurrent() {
    if (this.settings.customActive) {
      this.settings.customActive = false;
      this.settings.customWallpaperId = null;
      await this.saveSettings();
      this.onChange();
      if (this.settings.dailyEnabled) {
        await this.loadDaily(false);
      } else {
        this.showEmpty("fundo removido");
      }
      this.setStatus("wallpaper personalizado removido");
      return;
    }

    this.settings.dailyEnabled = false;
    await this.saveSettings();
    this.onChange();
    this.showEmpty("fundo removido");
    this.setStatus("fundo removido; imagem diária desligada");
  }

  async toggleDaily() {
    this.settings.dailyEnabled = !this.settings.dailyEnabled;
    await this.saveSettings();
    this.onChange();
    if (!this.settings.customActive) {
      if (this.settings.dailyEnabled) await this.loadDaily(true);
      else this.showEmpty("imagem diária desligada");
    }
    this.setStatus(this.settings.dailyEnabled ? "imagem diária ligada" : "imagem diária desligada");
    return this.settings.dailyEnabled;
  }

  async setDailyEnabled(enabled) {
    this.settings.dailyEnabled = Boolean(enabled);
    await this.saveSettings();
    this.onChange();
    if (!this.settings.customActive) {
      if (this.settings.dailyEnabled) await this.loadDaily(true);
      else this.showEmpty("imagem diária desligada");
    }
  }

  async clearWallpapers() {
    await db.clearWallpapers();
    if (this.settings.customActive) {
      this.settings.customActive = false;
      this.settings.customWallpaperId = null;
      await this.saveSettings();
      this.onChange();
      if (this.settings.dailyEnabled) await this.loadDaily(false);
      else this.showEmpty("wallpapers apagados");
    }
    this.onWallpapersChanged?.();
    this.setStatus("wallpapers locais apagados");
    this.toast("wallpapers apagados");
  }
}
