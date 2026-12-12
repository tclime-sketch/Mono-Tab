/* Relógio local. Sem APIs: o instante é local e o fuso é explícito. */

import { localDateParts, isoWeekAndDayOfYear } from "./util.js";
import { t, getLang } from "./i18n.js";

function localeForLang(lang) {
  return lang === "en" ? "en-GB" : "pt-PT";
}

function setText(node, text) {
  if (node && node.textContent !== text) node.textContent = text;
}

export class Clock {
  constructor({ timeEl, dateEl, tzEl, weekEl, doyEl, hintEl }) {
    this.timeEl = timeEl;
    this.dateEl = dateEl;
    this.tzEl = tzEl;
    this.weekEl = weekEl;
    this.doyEl = doyEl;
    this.hintEl = hintEl;
    this.settings = null;
    this.timer = 0;
    this.formatters = null;
  }

  setSettings(settings) {
    this.settings = settings;
    this.formatters = this.buildFormatters(settings);
    this.render();
  }

  buildFormatters(settings) {
    const tz = settings.timezone || "UTC";
    const loc = localeForLang(settings.lang || getLang());
    const timeOptions = {
      timeZone: tz,
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: settings.hour12 ? "h12" : "h23",
    };
    if (settings.showSeconds) timeOptions.second = "2-digit";
    return {
      time: new Intl.DateTimeFormat(loc, timeOptions),
      date: new Intl.DateTimeFormat(loc, {
        timeZone: tz,
        weekday: "long",
        day: "2-digit",
        month: "long",
        year: "numeric",
      }),
    };
  }

  start() {
    this.stop();
    this.render();
    this.timer = setInterval(() => this.render(), 250);
  }

  stop() {
    if (this.timer) clearInterval(this.timer);
    this.timer = 0;
  }

  render() {
    if (!this.settings || !this.formatters) return;
    const now = new Date();
    const tz = this.settings.timezone || "UTC";

    try {
      setText(this.timeEl, this.formatters.time.format(now));
      setText(this.dateEl, this.formatters.date.format(now));
    } catch {
      setText(this.timeEl, "--:--");
      setText(this.dateEl, (this.settings.lang || getLang()) === "en" ? "invalid timezone" : "fuso inválido");
    }

    setText(this.tzEl, `TZ ${tz}`);

    try {
      const parts = localDateParts(tz, now);
      const { week, doy } = isoWeekAndDayOfYear(parts);
      const en = (this.settings.lang || getLang()) === "en";
      setText(this.weekEl, `${en ? "WEEK" : "SEMANA"} ${String(week).padStart(2, "0")}`);
      setText(this.doyEl, `${en ? "DAY" : "DIA"} ${String(doy).padStart(3, "0")}`);
    } catch {
      const en = (this.settings.lang || getLang()) === "en";
      setText(this.weekEl, en ? "WEEK --" : "SEMANA --");
      setText(this.doyEl, en ? "DAY ---" : "DIA ---");
    }

    if (this.hintEl) {
      let hint = "";
      const en = (this.settings.lang || getLang()) === "en";
      const browserTz = (() => {
        try {
          return Intl.DateTimeFormat().resolvedOptions().timeZone;
        } catch {
          return "";
        }
      })();
      if (!this.settings.setupDone) {
        hint = en
          ? "Confirm the time zone in SETTINGS. LibreWolf hides the real time zone."
          : "Confirma o fuso horário em DEFINIÇÕES. O LibreWolf esconde o fuso real.";
      } else if (browserTz === "UTC" || browserTz === "Etc/UTC" || browserTz === "Atlantic/Reykjavik") {
        if (tz === "UTC" || tz === "Etc/UTC" || tz === "Atlantic/Reykjavik") {
          hint = en ? "UTC timezone. If that's not yours, change it in SETTINGS." : "Fuso UTC. Se não é o teu, muda em DEFINIÇÕES.";
        } else {
          hint = en ? "RFP active: using chosen timezone, not system timezone." : "RFP ativo: a usar o fuso escolhido, não o fuso do sistema.";
        }
      } else if (tz === "UTC") {
        hint = en ? "UTC timezone. If that's not yours, change it in SETTINGS." : "Fuso UTC. Se não é o teu, muda em DEFINIÇÕES.";
      } else {
        hint = en ? "Local time calculated in browser. Zero network requests." : "Hora local calculada no browser. Zero pedidos de rede.";
      }
      setText(this.hintEl, hint);
    }
  }
}
