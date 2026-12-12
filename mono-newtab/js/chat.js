/* Módulo AI/Chat: externo, opt-in, suporte a Groq/OpenRouter/Gemini. */

import { $ } from "./util.js";
import { t } from "./i18n.js";

export class ChatController {
  constructor({ settings, saveSettings, setStatus, toast }) {
    this.settings = settings;
    this.saveSettings = saveSettings;
    this.setStatus = setStatus || (() => {});
    this.toast = toast || (() => {});
    this.messages = [];
    this.busy = false;

    this.el = {
      gate: $("#chat-gate"),
      ui: $("#chat-ui"),
      log: $("#chat-log"),
      form: $("#chat-form"),
      input: $("#chat-input"),
      provider: $("#chat-provider"),
      sendBtn: $("#btn-chat-send"),
    };
  }

  setSettings(settings) {
    this.settings = settings;
    this.render();
  }

  render() {
    const enabled = Boolean(this.settings.aiEnabled);
    if (this.el.gate) this.el.gate.hidden = enabled;
    if (this.el.ui) this.el.ui.hidden = !enabled;
    if (this.el.provider) {
      const prov = String(this.settings.aiProvider || "").toUpperCase();
      this.el.provider.textContent = enabled && prov ? prov : "OFF";
    }
  }

  async activate() {
    const key = String(this.settings.aiKey || "").trim();
    if (!key) {
      this.toast(t("chat.noKey", "Configura a API key nas definições."), 3500);
      this.setStatus(t("chat.noKey", "Configura a API key nas definições."));
      return;
    }
    this.settings.aiEnabled = true;
    await this.saveSettings();
    this.render();
    this.setStatus(t("chat.active", "Chat AI ativo."));
    setTimeout(() => this.el.input?.focus(), 50);
  }

  async deactivate() {
    this.settings.aiEnabled = false;
    await this.saveSettings();
    this.render();
    this.setStatus(t("chat.off", "Chat AI desligado."));
  }

  clearLog() {
    this.messages = [];
    if (this.el.log) this.el.log.replaceChildren();
  }

  addMessage(role, text) {
    if (!this.el.log) return;
    const div = document.createElement("div");
    div.className = "chat-msg " + (role === "user" ? "user" : role === "error" ? "error" : "assistant");
    const who = document.createElement("span");
    who.className = "chat-role";
    who.textContent = role === "user" ? t("chat.you","VOCÊ") : role === "error" ? t("chat.err","ERRO") : "AI";
    const body = document.createElement("span");
    body.textContent = String(text || "");
    div.append(who, body);
    this.el.log.append(div);
    this.el.log.scrollTop = this.el.log.scrollHeight;
  }

  async sendMessage(text) {
    const msg = String(text || "").trim();
    if (!msg || this.busy) return;
    const key = String(this.settings.aiKey || "").trim();
    if (!key) {
      this.toast(t("chat.noKey", "Configura a API key nas definições."), 3500);
      return;
    }
    this.busy = true;
    if (this.el.sendBtn) this.el.sendBtn.disabled = true;
    this.messages.push({ role: "user", content: msg });
    this.addMessage("user", msg);
    if (this.el.input) this.el.input.value = "";
    this.setStatus(t("chat.thinking", "A pensar…"));

    try {
      const reply = await this.callAPI(msg);
      this.messages.push({ role: "assistant", content: reply });
      this.addMessage("assistant", reply);
      this.setStatus(t("chat.ready", "Pronto."));
    } catch (err) {
      const emsg = err?.message || String(err);
      this.addMessage("error", emsg);
      this.setStatus(t("chat.fail", "Erro: ") + emsg);
    } finally {
      this.busy = false;
      if (this.el.sendBtn) this.el.sendBtn.disabled = false;
    }
  }

  async callAPI(newMessage) {
    const provider = String(this.settings.aiProvider || "groq").toLowerCase();
    let key = String(this.settings.aiKey || "").trim();
    if (key.toLowerCase().startsWith("bearer ")) key = key.slice(7).trim();
    const model = String(this.settings.aiModel || "").trim();

    const defaultModel = "google/gemma-3-4b-it";
    if (provider === "groq") {
      return this.callGroq(key, model || defaultModel);
    } else if (provider === "openrouter") {
      return this.callOpenRouter(key, model || defaultModel);
    } else if (provider === "gemini") {
      return this.callGemini(key, model || defaultModel);
    }
    throw new Error("Fornecedor desconhecido: " + provider);
  }

  async callGroq(key, model) {
    const body = {
      model,
      messages: this.messages.map((m) => ({ role: m.role, content: m.content })),
      temperature: 0.7,
    };
    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${key}`,
      },
      body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data?.error?.message || `Groq ${res.status}`);
    const text = data?.choices?.[0]?.message?.content;
    if (!text) throw new Error("Resposta vazia do Groq");
    return text;
  }

  async callOpenRouter(key, model) {
    const body = {
      model,
      messages: this.messages.map((m) => ({ role: m.role, content: m.content })),
    };
    const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${key}`,
      },
      body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data?.error?.message || `OpenRouter ${res.status}`);
    const text = data?.choices?.[0]?.message?.content;
    if (!text) throw new Error("Resposta vazia do OpenRouter");
    return text;
  }

  async callGemini(key, model) {
    // Gemini expects contents, role "model" for assistant
    const contents = [];
    for (const m of this.messages) {
      if (m.role === "user") {
        contents.push({ role: "user", parts: [{ text: m.content }] });
      } else if (m.role === "assistant") {
        contents.push({ role: "model", parts: [{ text: m.content }] });
      }
      // skip system for simplicity
    }
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(key)}`;
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contents }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data?.error?.message || `Gemini ${res.status}`);
    const text = data?.candidates?.[0]?.content?.parts?.map((p) => p.text).join("") || "";
    if (!text) throw new Error("Resposta vazia do Gemini");
    return text;
  }
}
