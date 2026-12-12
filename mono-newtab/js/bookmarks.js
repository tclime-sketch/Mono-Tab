/* Bookmarks locais: guardados no IndexedDB, sem tracking. */

import { $ } from "./util.js";
import * as db from "./db.js";

function normalizeUrl(raw) {
  let u = String(raw || "").trim();
  if (!u) return "";
  if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(u)) u = "https://" + u;
  try {
    const url = new URL(u);
    if (!["http:", "https:"].includes(url.protocol)) return "";
    return url.toString();
  } catch {
    return "";
  }
}

export class BookmarksController {
  constructor({ setStatus, toast }) {
    this.setStatus = setStatus || (() => {});
    this.toast = toast || (() => {});
    this.items = [];
    this.el = {
      form: $("#bm-form"),
      name: $("#bm-name"),
      url: $("#bm-url"),
      list: $("#bm-list"),
      empty: $("#bm-empty"),
    };
  }

  async init() {
    try {
      this.items = await db.getAllBookmarks();
    } catch (err) {
      console.error("bookmarks init failed", err);
      this.items = [];
    }
    this.render();
  }

  render() {
    const list = this.el.list;
    if (!list) return;
    list.replaceChildren();
    if (!this.items.length) {
      if (this.el.empty) this.el.empty.hidden = false;
      return;
    }
    if (this.el.empty) this.el.empty.hidden = true;

    for (const item of this.items) {
      const li = document.createElement("li");
      li.className = "bm-item";

      const a = document.createElement("a");
      a.className = "bm-link";
      a.href = item.url;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.title = item.url;

      const mark = document.createElement("span");
      mark.className = "bm-mark";
      mark.textContent = "›";
      mark.setAttribute("aria-hidden", "true");

      const name = document.createElement("span");
      name.className = "bm-name";
      name.textContent = item.name || item.url;

      const host = document.createElement("span");
      host.className = "bm-host dim";
      try { host.textContent = new URL(item.url).hostname; } catch { host.textContent = ""; }

      a.append(mark, name, host);

      const del = document.createElement("button");
      del.type = "button";
      del.className = "bm-del";
      del.textContent = "×";
      del.title = "Remover bookmark";
      del.setAttribute("aria-label", `Remover ${item.name || item.url}`);
      del.addEventListener("click", async () => {
        await db.deleteBookmark(item.id);
        this.items = this.items.filter((b) => b.id !== item.id);
        this.render();
        this.setStatus("bookmark removido");
      });

      li.append(a, del);
      list.append(li);
    }
  }

  async add(name, url) {
    const cleanUrl = normalizeUrl(url);
    if (!cleanUrl) {
      this.toast("URL inválido (usa https://...)", 3000);
      return false;
    }
    const cleanName = String(name || "").trim() || new URL(cleanUrl).hostname;
    const entry = {
      id: `bm_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      name: cleanName.slice(0, 80),
      url: cleanUrl,
      addedAt: Date.now(),
    };
    try {
      await db.putBookmark(entry);
    } catch (err) {
      console.error("bookmark save failed", err);
      this.toast("Não foi possível guardar o bookmark", 3500);
      return false;
    }
    this.items.push(entry);
    this.render();
    this.setStatus("bookmark adicionado");
    return true;
  }
}
