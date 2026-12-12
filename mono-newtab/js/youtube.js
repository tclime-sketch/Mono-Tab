/* Módulo YouTube: externo, opt-in, pesquisa por API key e embed nocookie. */

import {
  $,
  formatDurationFromISO,
  parseYouTubeInput,
  youtubeWatchUrl,
} from "./util.js";
import { t } from "./i18n.js";

const SEARCH_ENDPOINT = "https://www.googleapis.com/youtube/v3/search";
const VIDEOS_ENDPOINT = "https://www.googleapis.com/youtube/v3/videos";

export async function testYouTubeKey(key, signal) {
  const clean = String(key || "").trim();
  if (!clean) throw new Error("API key vazia");
  const params = new URLSearchParams({
    part: "snippet",
    q: "test",
    type: "video",
    maxResults: "1",
    key: clean,
  });
  const response = await fetch(`${SEARCH_ENDPOINT}?${params.toString()}`, {
    credentials: "omit",
    referrerPolicy: "no-referrer",
    signal,
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data?.error?.message || `Google respondeu ${response.status}`);
  }
  return true;
}

async function searchYouTube(query, key, signal) {
  const cleanKey = String(key || "").trim();
  if (!cleanKey) throw new Error("sem API key");

  const searchParams = new URLSearchParams({
    part: "snippet",
    type: "video",
    maxResults: "12",
    q: query,
    videoCategoryId: "10",
    key: cleanKey,
    fields: "items(id/videoId,snippet(title,channelTitle))",
  });
  const searchResponse = await fetch(`${SEARCH_ENDPOINT}?${searchParams.toString()}`, {
    credentials: "omit",
    referrerPolicy: "no-referrer",
    signal,
  });
  const searchData = await searchResponse.json().catch(() => ({}));
  if (!searchResponse.ok) {
    throw new Error(searchData?.error?.message || `Google respondeu ${searchResponse.status}`);
  }

  const items = Array.isArray(searchData.items) ? searchData.items : [];
  const ids = items.map((item) => item?.id?.videoId).filter(Boolean);
  if (!ids.length) return [];

  let details = new Map();
  try {
    const detailParams = new URLSearchParams({
      part: "contentDetails,status",
      id: ids.join(","),
      key: cleanKey,
      fields: "items(id,contentDetails(duration),status(embeddable))",
    });
    const detailResponse = await fetch(`${VIDEOS_ENDPOINT}?${detailParams.toString()}`, {
      credentials: "omit",
      referrerPolicy: "no-referrer",
      signal,
    });
    const detailData = await detailResponse.json().catch(() => ({}));
    if (detailResponse.ok && Array.isArray(detailData.items)) {
      details = new Map(detailData.items.map((item) => [item.id, item]));
    }
  } catch (error) {
    if (error?.name === "AbortError") throw error;
    // A pesquisa já funciona; a duração/embeddable é um extra.
  }

  return items
    .map((item) => {
      const id = item?.id?.videoId;
      if (!id) return null;
      const detail = details.get(id);
      return {
        videoId: id,
        listId: "",
        title: String(item?.snippet?.title || "(sem título)"),
        channel: String(item?.snippet?.channelTitle || ""),
        duration: formatDurationFromISO(detail?.contentDetails?.duration || ""),
        embeddable: detail?.status?.embeddable !== false,
      };
    })
    .filter(Boolean);
}

export class YouTubeController {
  constructor({ settings, saveSettings, setStatus, toast, onChips }) {
    this.settings = settings;
    this.saveSettings = saveSettings;
    this.setStatus = setStatus || (() => {});
    this.toast = toast || (() => {});
    this.onChips = onChips || (() => {});
    this.searchAbort = null;
    this.results = [];
    this.current = null;

    this.el = {
      gate: $("#yt-gate"),
      ui: $("#yt-ui"),
      form: $("#yt-form"),
      input: $("#yt-search"),
      keyWarning: $("#yt-key-warning"),
      status: $("#yt-status"),
      results: $("#yt-results"),
      empty: $("#yt-empty"),
      now: $("#yt-now"),
      title: $("#yt-title"),
      sub: $("#yt-sub"),
      embed: $("#yt-embed"),
      source: $("#player-source"),
      open: $("#btn-yt-open"),
      audioBtn: $("#btn-yt-audio"),
      audioNote: $("#yt-audio-note"),
    };
  }

  setSettings(settings) {
    this.settings = settings;
    this.render();
  }

  applyAudioMode() {
    const on = Boolean(this.settings.youtubeAudioOnly);
    this.el.now?.classList.toggle("audio-only", on);
    if (this.el.audioBtn) {
      this.el.audioBtn.textContent = on ? t("player.showVideo", "MOSTRAR VÍDEO") : t("player.audioOnly", "ÁUDIO SÓ");
      this.el.audioBtn.setAttribute("aria-pressed", on ? "true" : "false");
    }
    if (this.el.audioNote) {
      this.el.audioNote.textContent = t("player.audioNote", this.el.audioNote.textContent);
      this.el.audioNote.hidden = !on || this.el.now?.hidden;
    }
  }

  async toggleAudioOnly() {
    this.settings.youtubeAudioOnly = !this.settings.youtubeAudioOnly;
    await this.saveSettings();
    this.applyAudioMode();
    this.setStatus(this.settings.youtubeAudioOnly ? t("yt.audioOn","modo áudio: vídeo oculto") : t("yt.audioOff","modo vídeo: a mostrar o player"));
  }

  render() {
    const enabled = Boolean(this.settings.youtubeEnabled);
    if (this.el.gate) this.el.gate.hidden = enabled;
    if (this.el.ui) this.el.ui.hidden = !enabled;
    if (this.el.source) this.el.source.textContent = enabled ? t("player.sourceOn", "YOUTUBE · EXTERNO") : t("player.sourceOff", "YOUTUBE · OFF");
    if (this.el.keyWarning) {
      this.el.keyWarning.hidden = !enabled || Boolean(String(this.settings.youtubeKey || "").trim());
    }
    this.applyAudioMode();
    this.onChips({ google: enabled });
  }

  async activate() {
    this.settings.youtubeEnabled = true;
    await this.saveSettings();
    this.render();
    this.setStatus(t("yt.active", "módulo YouTube ativo · pedidos à Google só quando pesquisares"));
    setTimeout(() => this.el.input?.focus(), 50);
  }

  async deactivate() {
    this.stop();
    this.settings.youtubeEnabled = false;
    await this.saveSettings();
    this.render();
    this.setStatus(t("yt.off", "módulo YouTube desligado"));
  }

  async handleSubmit(event) {
    event.preventDefault();
    const query = String(this.el.input?.value || "").trim();
    if (!query) {
      this.setStatus(t("yt.noQuery","escreve uma pesquisa ou cola um link do YouTube"));
      return;
    }

    const parsed = parseYouTubeInput(query);
    if (parsed) {
      this.play({
        ...parsed,
        title: parsed.videoId ? `Vídeo ${parsed.videoId}` : "Playlist do YouTube",
        channel: "link colado",
        duration: "",
        embeddable: true,
      });
      return;
    }

    if (!String(this.settings.youtubeKey || "").trim()) {
      this.el.keyWarning.hidden = false;
      this.setStatus(t("yt.noKey","sem API key: configura em DEFINIÇÕES ou cola um link/ID"));
      return;
    }

    this.searchAbort?.abort();
    this.searchAbort = new AbortController();
    const { signal } = this.searchAbort;
    this.setStatus(`a pesquisar “${query}” no YouTube…`);
    this.el.status.textContent = t("yt.searching","a pesquisar…");
    this.el.results.replaceChildren();
    this.el.empty.hidden = true;

    try {
      const results = await searchYouTube(query, this.settings.youtubeKey, signal);
      if (signal.aborted) return;
      this.results = results;
      this.renderResults();
      this.el.status.textContent = results.length
        ? t("yt.results","{n} resultados · escolhe com clique ou Enter").replace("{n}", results.length)
        : t("yt.noResults","sem resultados para esta pesquisa");
      this.setStatus(results.length ? t("yt.results","{n} resultados · escolhe com clique ou Enter").replace("{n}", results.length) : t("yt.noResults","sem resultados"));
    } catch (error) {
      if (error?.name === "AbortError") return;
      const errMsg = error.message || error;
      this.el.status.textContent = `erro: ${errMsg}`;
      this.setStatus(t("yt.searchFail","pesquisa YouTube falhou: {err}").replace("{err}", errMsg));
      if (/api key|key not valid|invalid/i.test(String(error.message || ""))) {
        this.el.keyWarning.hidden = false;
      }
    }
  }

  renderResults() {
    this.el.results.replaceChildren();
    this.results.forEach((item, index) => {
      const li = document.createElement("li");
      const button = document.createElement("button");
      button.type = "button";
      button.className = "result-btn";
      button.title = item.embeddable
        ? "Tocar neste vídeo"
        : "Este vídeo não permite incorporação; abre no YouTube Music";

      const idx = document.createElement("span");
      idx.className = "result-index";
      idx.textContent = String(index + 1).padStart(2, "0");

      const main = document.createElement("span");
      main.className = "result-main";
      const title = document.createElement("span");
      title.className = "result-title";
      title.textContent = item.title;
      const sub = document.createElement("span");
      sub.className = "result-sub";
      sub.textContent = [item.channel, item.duration].filter(Boolean).join(" · ");
      main.append(title, sub);

      const tag = document.createElement("span");
      tag.className = "result-tag";
      if (!item.embeddable) {
        tag.classList.add("is-bad");
        tag.textContent = "SEM EMBED";
      } else {
        tag.textContent = "PLAY";
      }

      button.append(idx, main, tag);
      button.addEventListener("click", () => {
        if (item.embeddable) {
          this.play(item);
        } else {
          this.openExternal(youtubeWatchUrl(item));
          this.setStatus("vídeo sem embed; aberto no YouTube Music");
        }
      });
      li.append(button);
      this.el.results.append(li);
    });
    this.el.empty.hidden = this.results.length > 0;
  }

  play(item) {
    this.current = item;
    this.el.now.hidden = false;
    this.applyAudioMode();
    this.el.title.textContent = item.title || "YouTube";
    this.el.sub.textContent = [item.channel, item.duration].filter(Boolean).join(" · ") || "YouTube / Google";

    const params = new URLSearchParams({
      autoplay: "1",
      rel: "0",
      modestbranding: "1",
      playsinline: "1",
      controls: "1",
    });

    let src;
    if (item.listId && item.videoId) {
      params.set("list", item.listId);
      src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(item.videoId)}?${params.toString()}`;
    } else if (item.listId) {
      src = `https://www.youtube-nocookie.com/embed/videoseries?list=${encodeURIComponent(item.listId)}&${params.toString()}`;
    } else {
      src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(item.videoId)}?${params.toString()}`;
    }

    const iframe = document.createElement("iframe");
    iframe.src = src;
    iframe.title = "YouTube player";
    // ERR 153: o player da Google exige Referer; "no-referrer" quebra o embed.
    iframe.referrerPolicy = "strict-origin-when-cross-origin";
    iframe.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    iframe.allowFullscreen = true;
    this.el.embed.replaceChildren(iframe);
    this.el.open.disabled = false;
    this.onChips({ google: true });
    this.setStatus(t("yt.playing","a tocar: {title}").replace("{title}", item.title));
  }

  stop() {
    this.el.embed.replaceChildren();
    this.el.now.hidden = true;
    this.applyAudioMode();
    this.el.title.textContent = "—";
    this.el.sub.textContent = "—";
    this.el.open.disabled = true;
    this.current = null;
    this.onChips({ google: Boolean(this.settings.youtubeEnabled) });
    this.setStatus(t("yt.stopped","player parado; iframe descarregado"));
  }

  openCurrent() {
    if (!this.current) return;
    this.openExternal(youtubeWatchUrl(this.current));
  }

  openExternal(url) {
    if (!url) return;
    if (globalThis.browser?.tabs?.create) {
      globalThis.browser.tabs.create({ url }).catch(() => {
        window.open(url, "_blank", "noopener,noreferrer");
      });
    } else {
      window.open(url, "_blank", "noopener,noreferrer");
    }
  }
}

export { searchYouTube };
