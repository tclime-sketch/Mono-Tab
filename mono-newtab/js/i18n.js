const STRINGS = {
  pt: {
    "search.label": "[ PESQUISA ]",
    "search.placeholder": "Pesquisar na web…",
    "search.button": "PESQUISAR",
    "search.hint": "Pesquisa externa. Nada é enviado sem submeteres.",
    "search.aria": "Pesquisar na web",
    "settings.title": "[ DEFINIÇÕES ]",
    "settings.interface": "[ INTERFACE ]",
    "settings.lang": "Língua",
    "settings.clock": "[ RELÓGIO ]",
    "settings.wallpaper": "[ WALLPAPER ]",
    "settings.youtube": "[ YOUTUBE · EXTERNO ]",
    "settings.storage": "[ ARMAZENAMENTO ]",
    "settings.save": "GUARDAR",
    "settings.cancel": "CANCELAR",
    "settings.timezone": "Fuso horário",
    "settings.hour12": "Formato 12h",
    "settings.seconds": "Mostrar segundos",
    "settings.overlay": "Escurecer",
    "settings.blur": "Blur",
    "settings.fit": "Encaixe",
    "settings.fit.cover": "cover (preencher)",
    "settings.fit.contain": "contain (caber inteira)",
    "settings.grayscale": "Preto e branco",
    "settings.scanlines": "Scanlines",
    "settings.daily": "Imagem diária da Wikimedia",
    "settings.dailyHint": "A diária é suspensa automaticamente quando aplicas uma imagem própria.",
    "settings.ytHint": "A Google vê o IP, as pesquisas e o vídeo. O módulo está desligado por defeito.",
    "settings.key": "API key gratuita",
    "settings.saveKey": "GUARDAR KEY",
    "settings.testKey": "TESTAR",
    "settings.clearKey": "LIMPAR",
    "settings.ytEnabled": "Módulo YouTube ativo",
    "settings.ytAudio": "Esconder vídeo (apenas áudio)",
    "settings.clearDaily": "LIMPAR CACHE DIÁRIA",
    "settings.clearWallpapers": "APAGAR WALLPAPERS",
    "privacy.title": "[ PRIVACIDADE ]",
    "help.title": "[ AJUDA / ATALHOS ]",
    "gallery.title": "[ WALLPAPERS LOCAIS ]",
    "player.nowPlaying": "[ NOW PLAYING ]",
    "player.audioOnly": "ÁUDIO SÓ",
    "player.showVideo": "MOSTRAR VÍDEO",
    "player.stop": "STOP",
    "player.audioNote": "[ ÁUDIO ] vídeo oculto — a tocar em segundo plano",
    "player.openYoutube": "ABRIR NO YOUTUBE",
    "player.deactivate": "DESLIGAR MÓDULO",
    "search.external": "WEB",
    "wp.label": "[ WALLPAPER ]",
    "wp.upload": "UPLOAD",
    "wp.gallery": "GALERIA",
    "wp.daily": "DIÁRIA",
    "wp.remove": "REMOVER",
    "wp.noBg": "Sem fundo",
    "wp.dailyOff": "imagem diária desligada",
    "player.label": "[ PLAYER ]",
    "player.sourceOff": "YOUTUBE · OFF",
    "player.sourceOn": "YOUTUBE · EXTERNO",
    "player.gateTitle": "[ EXTERNO ] YOUTUBE / GOOGLE",
    "player.gateHint": "Este módulo faz pedidos à Google. Está desligado por defeito. Usa <code>youtube-nocookie.com</code>, sem conta, sem thumbnails e sem cookies de sessão. O núcleo da página continua local.",
    "player.activate": "ATIVAR MÓDULO YOUTUBE",
    "player.searchPlaceholder": "Pesquisar música ou colar link do YouTube…",
    "player.searchBtn": "PESQUISAR",
    "player.keyWarn": "Sem API key: cola um link/ID do YouTube ou configura a key gratuita em DEFINIÇÕES.",
    "player.empty": "Pesquisa para começar. Resultados em texto, sem thumbnails.",
    "clock.label": "[ RELÓGIO ]",
    "clock.loading": "a carregar data…",
    "privacy.intro": "O núcleo não faz um único pedido de rede. Só os módulos abaixo contactam o exterior, e apenas quando os usas.",
    "privacy.thModule": "Módulo",
    "privacy.thReq": "Pedidos",
    "privacy.thWho": "Quem vê",
    "privacy.row1": "UI, relógio, uploads",
    "privacy.row1b": "0",
    "privacy.row1c": "ninguém",
    "privacy.row2": "Pesquisa Brave",
    "privacy.row2b": "ao submeter",
    "privacy.row2c": "Brave: IP + query",
    "privacy.row3": "Imagem diária",
    "privacy.row3b": "1–2 / dia",
    "privacy.row3c": "Wikimedia: IP + User-Agent",
    "privacy.row4": "Pesquisa YouTube",
    "privacy.row4b": "por pesquisa",
    "privacy.row4c": "Google: IP + query + key",
    "privacy.row5": "Reprodução YouTube",
    "privacy.row5b": "por vídeo",
    "privacy.row5c": "Google: IP + vídeo",
    "privacy.row6": "Telemetria / fontes / CDNs",
    "privacy.row6b": "0",
    "privacy.row6c": "ninguém",
    "privacy.row7": "Chat AI",
    "privacy.row7b": "por mensagem",
    "privacy.row7c": "Groq / OpenRouter / Gemini",
    "privacy.note": "YouTube “nocookie” reduz tracking, mas não o elimina. O LibreWolf bloqueia cookies de terceiros; mesmo assim a Google vê o teu IP.",
    "privacy.panic": "DESLIGAR TUDO EXTERNO",
    "privacy.panicHint": "Desliga a imagem diária, descarrega o iframe e limpa os resultados. Os ficheiros locais ficam.",
    "help.k1": "esta ajuda",
    "help.k2": "definições",
    "help.k3": "privacidade",
    "help.k4": "upload de wallpaper",
    "help.k5": "galeria de wallpapers",
    "help.k6": "ligar/desligar imagem diária",
    "help.k7": "focar a pesquisa do player",
    "help.k8": "barra de comando",
    "help.k9": "fechar / cancelar",
    "help.cmds": "Comandos: <code>:help</code> <code>:settings</code> <code>:privacy</code> <code>:gallery</code> <code>:daily</code> <code>:daily off</code> <code>:daily on</code> <code>:yt</code> <code>:audio</code> <code>:stop</code> <code>:reload</code>",
    "help.yt": "Para pesquisa integrada no YouTube precisas de uma API key gratuita. Ver <code>docs/YOUTUBE_API.md</code>.",
    "cmd.placeholder": "comando… (help, settings, privacy, daily off, yt, audio, stop)",
    "chat.label": "◈ [ AI / CHAT ]",
    "chat.gateTitle": "[ EXTERNO ] AI / API",
    "chat.gateHint": "Este módulo envia mensagens para a API que escolheres (Groq, OpenRouter ou Gemini). Está desligado por defeito. A chave fica só no teu browser.",
    "chat.activate": "ATIVAR CHAT AI",
    "chat.placeholder": "Escreve uma mensagem…",
    "chat.send": "ENVIAR",
    "chat.clear": "LIMPAR",
    "chat.deactivate": "DESLIGAR",
    "chat.settingsLabel": "[ AI / CHAT ]",
    "chat.settingsHint": "Escolhe o fornecedor, cola a API key e guarda. A chave fica apenas no IndexedDB local.",
    "chat.provider": "Fornecedor",
    "chat.model": "Modelo",
    "chat.key": "API key",
    "chat.enabled": "Chat AI ativo",
    "chat.noKey": "Configura a API key nas definições.",
    "chat.active": "Chat AI ativo.",
    "chat.off": "Chat AI desligado.",
    "chat.thinking": "A pensar…",
    "chat.ready": "Pronto.",
    "chat.fail": "Erro: ",
    "chat.you": "VOCÊ",
    "chat.err": "ERRO",
    "lemmy.label": "[ LEMMY ]",
    "lemmy.gateTitle": "[ EXTERNO ] LEMMY",
    "lemmy.gateHint": "Feed público do Lemmy (sem API key). Faz pedidos à instância escolhida quando procuras ou carregas posts.",
    "lemmy.activate": "ATIVAR LEMMY",
    "lemmy.searchPlaceholder": "Pesquisar posts…",
    "lemmy.searchBtn": "PESQUISAR",
    "lemmy.feed": "FEED",
    "lemmy.more": "MAIS",
    "lemmy.deactivate": "DESLIGAR",
    "lemmy.settingsLabel": "[ LEMMY ]",
    "lemmy.settingsHint": "Feed público do Lemmy, sem API key. Escolhe a instância.",
    "lemmy.instance": "Instância",
    "lemmy.enabled": "Lemmy ativo",
    "lemmy.loading": "A carregar…",
    "lemmy.empty": "Sem resultados.",
    "lemmy.end": "Fim do feed.",
    "lemmy.off": "Lemmy desligado.",
    "privacy.row8": "Lemmy",
    "privacy.row8b": "por pesquisa/feed",
    "privacy.row8c": "Instância Lemmy: IP + query",
    "footer.privacy": "PRIVACIDADE",
    "footer.settings": "DEFINIÇÕES",
    "setup.note": "Primeiro arranque: confirma o fuso horário e a imagem diária. Nada é enviado para fora sem escolha.",
    "footer.help": "ajuda",
    "footer.bg": "fundo",
    "footer.player": "player",
    "footer.settingsKey": "definições",
    "footer.privacyKey": "privacidade",
    "footer.cmd": "comando",
    "status.ready": "pronto · tudo local",
    "status.first": "primeiro arranque · confirma as definições",
    "status.saved": "definições guardadas",
    "status.keySaved": "API key guardada",
    "status.keyRemoved": "API key removida",
    "status.dailyOn": "imagem diária ligada",
    "status.dailyOff": "imagem diária desligada",
    "status.extOff": "modo local: tudo externo desligado",
    "toast.saved": "definições guardadas",
    "toast.keySaved": "API key guardada localmente",
    "toast.keyRemoved": "API key removida",
    "toast.extOff": "tudo externo desligado · página 100% local",
    "toast.ytEnable": "ativa o módulo YouTube no painel PLAYER",
    "footer.bg": "fundo",
    "footer.player": "player",
    "footer.settingsKey": "definições",
    "footer.privacyKey": "privacidade",
    "footer.cmd": "comando",
  },
  en: {
    "search.label": "[ SEARCH ]",
    "search.placeholder": "Search the web…",
    "search.button": "SEARCH",
    "search.hint": "External search. Nothing is sent until you submit.",
    "search.aria": "Search the web",
    "settings.title": "[ SETTINGS ]",
    "settings.interface": "[ INTERFACE ]",
    "settings.lang": "Language",
    "settings.clock": "[ CLOCK ]",
    "settings.wallpaper": "[ WALLPAPER ]",
    "settings.youtube": "[ YOUTUBE · EXTERNAL ]",
    "settings.storage": "[ STORAGE ]",
    "settings.save": "SAVE",
    "settings.cancel": "CANCEL",
    "settings.timezone": "Time zone",
    "settings.hour12": "12-hour format",
    "settings.seconds": "Show seconds",
    "settings.overlay": "Darken",
    "settings.blur": "Blur",
    "settings.fit": "Fit",
    "settings.fit.cover": "cover (fill)",
    "settings.fit.contain": "contain (fit entire)",
    "settings.grayscale": "Grayscale",
    "settings.scanlines": "Scanlines",
    "settings.daily": "Wikimedia daily image",
    "settings.dailyHint": "Daily image is automatically suspended when you apply your own wallpaper.",
    "settings.ytHint": "Google sees your IP, searches, and video. This module is off by default.",
    "settings.key": "Free API key",
    "settings.saveKey": "SAVE KEY",
    "settings.testKey": "TEST",
    "settings.clearKey": "CLEAR",
    "settings.ytEnabled": "YouTube module active",
    "settings.ytAudio": "Hide video (audio only)",
    "settings.clearDaily": "CLEAR DAILY CACHE",
    "settings.clearWallpapers": "DELETE WALLPAPERS",
    "privacy.title": "[ PRIVACY ]",
    "help.title": "[ HELP / SHORTCUTS ]",
    "gallery.title": "[ LOCAL WALLPAPERS ]",
    "player.nowPlaying": "[ NOW PLAYING ]",
    "player.audioOnly": "AUDIO ONLY",
    "player.showVideo": "SHOW VIDEO",
    "player.stop": "STOP",
    "player.audioNote": "[ AUDIO ] video hidden — playing in background",
    "player.openYoutube": "OPEN ON YOUTUBE",
    "player.deactivate": "DISABLE MODULE",
    "search.external": "WEB",
    "wp.label": "[ WALLPAPER ]",
    "wp.upload": "UPLOAD",
    "wp.gallery": "GALLERY",
    "wp.daily": "DAILY",
    "wp.remove": "REMOVE",
    "wp.noBg": "No background",
    "wp.dailyOff": "daily image off",
    "player.label": "[ PLAYER ]",
    "player.sourceOff": "YOUTUBE · OFF",
    "player.sourceOn": "YOUTUBE · EXTERNAL",
    "player.gateTitle": "[ EXTERNAL ] YOUTUBE / GOOGLE",
    "player.gateHint": "This module makes requests to Google. It is off by default. Uses <code>youtube-nocookie.com</code>, no account, no thumbnails, no session cookies. The page core stays local.",
    "player.activate": "ENABLE YOUTUBE MODULE",
    "player.searchPlaceholder": "Search music or paste a YouTube link…",
    "player.searchBtn": "SEARCH",
    "player.keyWarn": "No API key: paste a YouTube link/ID or configure the free key in SETTINGS.",
    "player.empty": "Search to start. Text results, no thumbnails.",
    "clock.label": "[ CLOCK ]",
    "clock.loading": "loading date…",
    "privacy.intro": "The core makes no network requests. Only the modules below contact the outside, and only when you use them.",
    "privacy.thModule": "Module",
    "privacy.thReq": "Requests",
    "privacy.thWho": "Who sees",
    "privacy.row1": "UI, clock, uploads",
    "privacy.row1b": "0",
    "privacy.row1c": "nobody",
    "privacy.row2": "Brave search",
    "privacy.row2b": "on submit",
    "privacy.row2c": "Brave: IP + query",
    "privacy.row3": "Daily image",
    "privacy.row3b": "1–2 / day",
    "privacy.row3c": "Wikimedia: IP + User-Agent",
    "privacy.row4": "YouTube search",
    "privacy.row4b": "per search",
    "privacy.row4c": "Google: IP + query + key",
    "privacy.row5": "YouTube playback",
    "privacy.row5b": "per video",
    "privacy.row5c": "Google: IP + video",
    "privacy.row6": "Telemetry / fonts / CDNs",
    "privacy.row6b": "0",
    "privacy.row6c": "nobody",
    "privacy.note": "YouTube “nocookie” reduces tracking, but does not eliminate it. LibreWolf blocks third-party cookies; Google still sees your IP.",
    "privacy.panic": "DISABLE ALL EXTERNAL",
    "privacy.panicHint": "Turns off daily image, unloads the iframe, and clears results. Local files stay.",
    "help.k1": "this help",
    "help.k2": "settings",
    "help.k3": "privacy",
    "help.k4": "upload wallpaper",
    "help.k5": "wallpaper gallery",
    "help.k6": "toggle daily image",
    "help.k7": "focus player search",
    "help.k8": "command bar",
    "help.k9": "close / cancel",
    "help.cmds": "Commands: <code>:help</code> <code>:settings</code> <code>:privacy</code> <code>:gallery</code> <code>:daily</code> <code>:daily off</code> <code>:daily on</code> <code>:yt</code> <code>:audio</code> <code>:stop</code> <code>:reload</code>",
    "help.yt": "For integrated YouTube search you need a free API key. See <code>docs/YOUTUBE_API.md</code>.",
    "cmd.placeholder": "command… (help, settings, privacy, daily off, yt, audio, stop)",
    "footer.privacy": "PRIVACY",
    "footer.settings": "SETTINGS",
    "setup.note": "First run: confirm the time zone and daily image. Nothing is sent out without your choice.",
    "footer.help": "help",
    "footer.bg": "wallpaper",
    "footer.player": "player",
    "footer.settingsKey": "settings",
    "footer.privacyKey": "privacy",
    "footer.cmd": "command",
  },
};

let currentLang = "pt";

export function setLang(lang) {
  currentLang = lang === "en" ? "en" : "pt";
  document.documentElement.lang = currentLang === "en" ? "en" : "pt-PT";
}

export function getLang() {
  return currentLang;
}

export function t(key, fallback = "") {
  return STRINGS[currentLang]?.[key] ?? STRINGS.pt?.[key] ?? fallback ?? key;
}

export function applyI18n(lang) {
  if (lang) setLang(lang);
  const map = [
    ["#search-label", "search.label"],
    ["#search-submit", "search.button"],
    ["#search-hint", "search.hint"],
    ["#settings-title", "settings.title"],
    ["#lbl-lang", "settings.lang"],
    ["#privacy-title", "privacy.title"],
    ["#help-title", "help.title"],
    ["#gallery-title", "gallery.title"],
    ["#btn-save-settings", "settings.save"],
    ["#btn-save-key", "settings.saveKey"],
    ["#btn-test-key", "settings.testKey"],
    ["#btn-clear-key", "settings.clearKey"],
    ["#btn-clear-daily", "settings.clearDaily"],
    ["#btn-clear-wallpapers", "settings.clearWallpapers"],
    ["#btn-yt-open", "player.openYoutube"],
    ["#btn-yt-deactivate", "player.deactivate"],
    ["#btn-yt-stop", "player.stop"],
    ["#yt-audio-note", "player.audioNote"],
  ];
  for (const [sel, key] of map) {
    const el = document.querySelector(sel);
    if (el) el.textContent = t(key, el.textContent);
  }
  const searchInput = document.querySelector("#search-input");
  if (searchInput) {
    searchInput.placeholder = t("search.placeholder", searchInput.placeholder);
    searchInput.setAttribute("aria-label", t("search.aria", "Search"));
  }
  const srSearch = document.querySelector('label[for="search-input"]');
  if (srSearch) srSearch.textContent = t("search.aria", srSearch.textContent);

  // Settings legend/text nodes - targeted
  const legendMap = {
    "[ INTERFACE ]": "settings.interface",
    "[ RELÓGIO ]": "settings.clock",
    "[ WALLPAPER ]": "settings.wallpaper",
    "[ YOUTUBE · EXTERNO ]": "settings.youtube",
    "[ YOUTUBE · EXTERNAL ]": "settings.youtube",
    "[ ARMAZENAMENTO ]": "settings.storage",
    "[ STORAGE ]": "settings.storage",
  };
  document.querySelectorAll("#settings-dialog legend").forEach((el) => {
    const k = legendMap[el.textContent.trim()];
    if (k) el.textContent = t(k, el.textContent);
  });

  // checkboxes/labels in settings by id
  const labelFor = (id, key) => {
    const input = document.getElementById(id);
    const label = input?.closest("label");
    if (!label) return;
    // for checkbox labels, text is last text node
    const span = label.querySelector("span");
    if (span) { span.textContent = t(key, span.textContent); return; }
    // checkbox label: replace trailing text
    const nodes = Array.from(label.childNodes);
    const textNode = nodes.find((n) => n.nodeType === 3 && n.textContent.trim());
    if (textNode) textNode.textContent = " " + t(key, textNode.textContent.trim());
  };
  labelFor("set-timezone", "settings.timezone");
  labelFor("set-hour12", "settings.hour12");
  labelFor("set-seconds", "settings.seconds");
  labelFor("set-overlay", "settings.overlay");
  labelFor("set-blur", "settings.blur");
  labelFor("set-fit", "settings.fit");
  labelFor("set-grayscale", "settings.grayscale");
  labelFor("set-scanlines", "settings.scanlines");
  labelFor("set-daily", "settings.daily");
  labelFor("set-yt-key", "settings.key");
  labelFor("set-yt-enabled", "settings.ytEnabled");
  labelFor("set-yt-audio", "settings.ytAudio");

  const fit = document.getElementById("set-fit");
  if (fit) {
    const opts = fit.options;
    if (opts[0]) opts[0].textContent = t("settings.fit.cover", opts[0].textContent);
    if (opts[1]) opts[1].textContent = t("settings.fit.contain", opts[1].textContent);
  }

  // small hints
  const dailyHint = document.querySelector("#settings-dialog fieldset:nth-of-type(3) .hint.small");
  if (dailyHint) dailyHint.textContent = t("settings.dailyHint", dailyHint.textContent);
  const ytHint = document.querySelector("#settings-dialog fieldset:nth-of-type(4) p.hint.small");
  if (ytHint) ytHint.textContent = t("settings.ytHint", ytHint.textContent);

  // top actions
  const topActions = document.querySelectorAll(".top-actions button");
  topActions.forEach((btn) => {
    const open = btn.getAttribute("data-open");
    if (open === "privacy-dialog") btn.textContent = currentLang === "en" ? "PRIVACY" : "PRIVACIDADE";
    if (open === "settings-dialog") btn.textContent = currentLang === "en" ? "SETTINGS" : "DEFINIÇÕES";
  });

  // cancel button in settings
  const cancel = document.querySelector('#settings-dialog button[data-close]');
  if (cancel) cancel.textContent = t("settings.cancel", cancel.textContent);

  // search panel external label
  const searchExt = document.querySelector("#search-panel .panel-head .dim");
  if (searchExt) searchExt.textContent = t("search.external", searchExt.textContent);

  // now playing label
  const nowHead = document.querySelector(".yt-now-head > span");
  if (nowHead) nowHead.textContent = t("player.nowPlaying", nowHead.textContent);

  // audio button - dynamic, handled by youtube controller but update default
  const audioBtn = document.getElementById("btn-yt-audio");
  if (audioBtn) {
    const on = audioBtn.getAttribute("aria-pressed") === "true";
    audioBtn.textContent = t(on ? "player.showVideo" : "player.audioOnly", audioBtn.textContent);
  }

  // footer keyhints
  const hints = document.querySelectorAll('.keyhints span');
  const hintKeys = ['footer.help','footer.bg','footer.player','footer.settingsKey','footer.privacyKey','footer.cmd'];
  hints.forEach((el,i) => { const k=hintKeys[i]; if(!k) return; const kb=el.querySelector('kbd'); if(kb){ el.innerHTML=''; el.appendChild(kb); el.append(' '+t(k,el.textContent)); }});

  // Generic data-i18n attributes
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const k = el.getAttribute("data-i18n");
    const val = t(k, "");
    if (val) el.textContent = val;
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    const k = el.getAttribute("data-i18n-placeholder");
    const val = t(k, "");
    if (val) el.setAttribute("placeholder", val);
  });
  document.querySelectorAll("[data-i18n-title]").forEach((el) => {
    const k = el.getAttribute("data-i18n-title");
    const val = t(k, "");
    if (val) el.setAttribute("title", val);
  });
  document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
    const k = el.getAttribute("data-i18n-aria");
    const val = t(k, "");
    if (val) el.setAttribute("aria-label", val);
  });
  document.querySelectorAll("[data-i18n-html]").forEach((el) => {
    const k = el.getAttribute("data-i18n-html");
    const val = t(k, "");
    if (val) el.innerHTML = val;
  });
}
