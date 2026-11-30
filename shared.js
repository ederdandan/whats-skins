/**
 * shared.js
 * Fonte única de dados da extensão: layouts, paletas, configurações padrão
 * e helpers de leitura/gravação no chrome.storage.local.
 *
 * É carregado em três contextos:
 *  - content script (antes do content.js, no mesmo "isolated world");
 *  - popup.html;
 *  - options.html.
 * Expõe tudo em globalThis.WASkins.
 */
(() => {
  "use strict";

  const KEY = "settings";

  /** Layouts: mudam o POSICIONAMENTO dos blocos do WhatsApp Web. */
  const LAYOUTS = [
    { id: "classic",  name: "Original",       sub: "Só cores, posições do WhatsApp" },
    { id: "focus",    name: "Foco",           sub: "Trilho de avatares + chat central" },
    { id: "timeline", name: "Linha do tempo", sub: "Lista à direita, linha central" },
    { id: "ide",      name: "IDE",            sub: "Editor de código + terminal" },
    { id: "retro",    name: "Janela retrô",   sub: "Desktop anos 90, estilo IRC" },
  ];

  /**
   * Paletas: mudam só as CORES. Valem para qualquer layout.
   * bg/bg2/bg3 = fundos (conteúdo, painéis, elevado)
   * fg/muted   = texto principal e secundário
   * accent/on  = cor de destaque e cor do texto sobre ela
   * k/s/n/f/y  = cores "de sintaxe" (keyword, string, number, function, yellow)
   */
  const PALETTES = [
    { id: "dracula",         name: "Dracula",          bg: "#282a36", bg2: "#21222c", bg3: "#44475a", fg: "#f8f8f2", muted: "#6272a4", accent: "#bd93f9", on: "#21222c", k: "#ff79c6", s: "#50fa7b", n: "#ffb86c", f: "#8be9fd", y: "#f1fa8c" },
    { id: "monokai",         name: "Monokai",          bg: "#272822", bg2: "#1e1f1c", bg3: "#3e3d32", fg: "#f8f8f2", muted: "#75715e", accent: "#a6e22e", on: "#1e1f1c", k: "#f92672", s: "#e6db74", n: "#ae81ff", f: "#66d9ef", y: "#fd971f" },
    { id: "one-dark",        name: "One Dark",         bg: "#282c34", bg2: "#21252b", bg3: "#2c313a", fg: "#abb2bf", muted: "#5c6370", accent: "#61afef", on: "#1b1f25", k: "#c678dd", s: "#98c379", n: "#d19a66", f: "#56b6c2", y: "#e5c07b" },
    { id: "tokyo-night",     name: "Tokyo Night",      bg: "#1a1b26", bg2: "#16161e", bg3: "#292e42", fg: "#c0caf5", muted: "#565f89", accent: "#7aa2f7", on: "#16161e", k: "#bb9af7", s: "#9ece6a", n: "#ff9e64", f: "#7dcfff", y: "#e0af68" },
    { id: "catppuccin",      name: "Catppuccin Mocha", bg: "#1e1e2e", bg2: "#181825", bg3: "#313244", fg: "#cdd6f4", muted: "#6c7086", accent: "#cba6f7", on: "#181825", k: "#f5c2e7", s: "#a6e3a1", n: "#fab387", f: "#89b4fa", y: "#f9e2af" },
    { id: "gruvbox",         name: "Gruvbox",          bg: "#282828", bg2: "#1d2021", bg3: "#3c3836", fg: "#ebdbb2", muted: "#928374", accent: "#fe8019", on: "#1d2021", k: "#fb4934", s: "#b8bb26", n: "#d3869b", f: "#83a598", y: "#fabd2f" },
    { id: "nord",            name: "Nord",             bg: "#2e3440", bg2: "#272c36", bg3: "#3b4252", fg: "#eceff4", muted: "#7b88a1", accent: "#88c0d0", on: "#2e3440", k: "#81a1c1", s: "#a3be8c", n: "#b48ead", f: "#8fbcbb", y: "#ebcb8b" },
    { id: "solarized-dark",  name: "Solarized Dark",   bg: "#002b36", bg2: "#00212b", bg3: "#073642", fg: "#93a1a1", muted: "#586e75", accent: "#268bd2", on: "#fdf6e3", k: "#d33682", s: "#859900", n: "#cb4b16", f: "#2aa198", y: "#b58900" },
    { id: "solarized-light", name: "Solarized Light",  bg: "#fdf6e3", bg2: "#eee8d5", bg3: "#e4ddc8", fg: "#586e75", muted: "#93a1a1", accent: "#268bd2", on: "#fdf6e3", k: "#d33682", s: "#859900", n: "#cb4b16", f: "#2aa198", y: "#b58900", light: true },
    { id: "phosphor",        name: "Fósforo verde",    bg: "#020602", bg2: "#041004", bg3: "#0b2a12", fg: "#39ff6a", muted: "#1f9940", accent: "#39ff6a", on: "#020602", k: "#8affa8", s: "#39ff6a", n: "#1fa043", f: "#b6ffc8", y: "#39ff6a", crt: true },
    { id: "amber",           name: "Âmbar CRT",        bg: "#0a0600", bg2: "#120b00", bg3: "#2a1a00", fg: "#ffb000", muted: "#a66f00", accent: "#ffb000", on: "#0a0600", k: "#ffd27a", s: "#ffb000", n: "#cc8a00", f: "#ffe0a0", y: "#ffb000", crt: true },
  ];

  /** Cores editáveis da paleta "Personalizada" (página de configurações). */
  const CUSTOM_FIELDS = [
    { key: "bg",     label: "Fundo do chat" },
    { key: "bg2",    label: "Painéis" },
    { key: "bg3",    label: "Elevado / balão recebido" },
    { key: "fg",     label: "Texto" },
    { key: "muted",  label: "Texto secundário" },
    { key: "accent", label: "Destaque" },
    { key: "k",      label: "Sintaxe: nomes" },
    { key: "s",      label: "Sintaxe: textos" },
    { key: "n",      label: "Sintaxe: horários" },
    { key: "f",      label: "Sintaxe: você" },
    { key: "y",      label: "Sintaxe: avisos" },
  ];

  const DEFAULTS = {
    enabled: true,
    layout: "classic",
    palette: "dracula",
    accent: "",                 // cor de destaque própria ("" = usa a da paleta)
    custom: { bg: "#1f2430", bg2: "#191d26", bg3: "#2c3342", fg: "#e6e9f0", muted: "#7f8aa3", accent: "#7aa2f7", k: "#f28fad", s: "#a6e3a1", n: "#fab387", f: "#89dceb", y: "#f9e2af" },
    font: "auto",               // auto | sans | mono | serif
    fontScale: 100,             // % do tamanho do texto das mensagens
    compact: false,
    hidePhotos: false,
    wallpaper: "clean",         // original | clean | dots
    crt: true,                  // scanlines nas paletas CRT
    privacy: {
      messages: false,          // borra mensagens
      chatlist: false,          // borra nomes e prévias da lista
      photos: false,            // borra fotos de perfil
      onBlur: false,            // borra tudo quando a janela perde o foco
      strength: 6,              // px de blur
    },
    debug: false,
  };

  const isObj = (v) => v && typeof v === "object" && !Array.isArray(v);

  /** Mescla profunda: tudo que existir em `saved` sobrescreve `base`, só para chaves conhecidas. */
  function merge(base, saved) {
    const out = Array.isArray(base) ? [...base] : { ...base };
    if (!isObj(saved)) return out;
    for (const k of Object.keys(base)) {
      if (!(k in saved)) continue;
      if (isObj(base[k])) out[k] = merge(base[k], saved[k]);
      else if (typeof saved[k] === typeof base[k]) out[k] = saved[k];
    }
    return out;
  }

  async function load() {
    const r = await chrome.storage.local.get(KEY);
    return merge(DEFAULTS, r[KEY] || {});
  }

  /**
   * Grava um patch parcial, ex: save({ layout: "ide" }) ou save({ privacy: { messages: true } }).
   * As gravações entram numa fila: sliders e seletores de cor disparam muitas em sequência,
   * e sem fila um load() concorrente poderia sobrescrever a mudança anterior.
   */
  let queue = Promise.resolve();
  function save(patch) {
    const run = queue.then(async () => {
      const next = merge(await load(), patch);
      await chrome.storage.local.set({ [KEY]: next });
      return next;
    });
    queue = run.catch(() => {});
    return run;
  }

  async function reset() {
    await chrome.storage.local.set({ [KEY]: DEFAULTS });
    return merge(DEFAULTS, {});
  }

  /** Cor de texto legível (#111 ou #fff) sobre uma cor de fundo hex. */
  function onColor(hex) {
    const m = /^#?([0-9a-f]{6})$/i.exec(hex || "");
    if (!m) return "#ffffff";
    const n = parseInt(m[1], 16);
    const lin = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
    const L = 0.2126 * lin((n >> 16) & 255) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255);
    return L > 0.4 ? "#111111" : "#ffffff";
  }

  function resolvePalette(s) {
    if (s.palette === "custom") {
      const c = s.custom;
      const L = onColor(c.bg) === "#111111";
      return { id: "custom", name: "Personalizada", ...c, on: onColor(c.accent), light: L };
    }
    return PALETTES.find((p) => p.id === s.palette) || PALETTES[0];
  }

  /** Converte a paleta em variáveis CSS --wa-* (aplicadas inline no <html>). */
  function paletteVars(p, accentOverride) {
    const accent = accentOverride || p.accent;
    return {
      "--wa-bg": p.bg, "--wa-bg2": p.bg2, "--wa-bg3": p.bg3,
      "--wa-fg": p.fg, "--wa-muted": p.muted,
      "--wa-accent": accent, "--wa-on": accentOverride ? onColor(accent) : p.on,
      "--wa-k": p.k, "--wa-s": p.s, "--wa-n": p.n, "--wa-f": p.f, "--wa-y": p.y,
    };
  }

  /* ---------------- Cores: utilitários hex ---------------- */

  const toRgb = (hex) => {
    const m = /^#?([0-9a-f]{6})$/i.exec(hex || "");
    const n = m ? parseInt(m[1], 16) : 0;
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  };
  const toHex = (rgb) => "#" + rgb.map((c) => Math.round(c).toString(16).padStart(2, "0")).join("");
  /** Mistura `a` sobre `b`: t=1 → a puro, t=0 → b puro. */
  const mix = (a, b, t) => { const A = toRgb(a), B = toRgb(b); return toHex(A.map((c, i) => c * t + B[i] * (1 - t))); };
  const rgbStr = (hex) => toRgb(hex).join(", ");

  const lum = (hex) => toRgb(hex).map((c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; })
    .reduce((a, c, i) => a + c * [0.2126, 0.7152, 0.0722][i], 0);
  const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };

  /**
   * Garante contraste mínimo (WCAG AA = 4.5:1) puxando `color` em direção a `toward`.
   * Usado no texto secundário (prévias, horários): várias paletas clássicas de editor
   * têm "comment color" com ~2.5–3.5:1, bonito no código mas difícil de ler em UI.
   */
  function readable(color, bg, toward, min = 4.5) {
    let c = color;
    for (let t = 0.1; contrast(c, bg) < min && t <= 1; t += 0.1) c = mix(toward, color, t);
    return c;
  }

  /**
   * Tokens do design system atual do WhatsApp Web (--WDS-*).
   * O WhatsApp define esses tokens no <html> através de uma classe gerada
   * (ex: .x1yxlj09.x1yxlj09:root). Por isso o content.js grava estes valores
   * como estilo INLINE no <html>, que vence qualquer regra de folha de estilo.
   * Cada cor também ganha a variante "-RGB" ("r, g, b"), usada pelo WhatsApp
   * em rgba(var(--X-RGB), alpha).
   * Tokens semânticos de erro/aviso/sucesso não são sobrescritos de propósito.
   */
  function wdsVars(p, accentOverride) {
    const accent = accentOverride || p.accent;
    const on = accentOverride ? onColor(accent) : p.on;
    const line = mix(p.fg, p.bg, 0.12);
    const out = mix(accent, p.bg2, 0.26);
    const fg = readable(p.fg, p.bg2, p.light ? "#000000" : "#ffffff");
    const muted = readable(p.muted, p.bg2, fg);
    const c = {
      "accent": accent,
      "accent-emphasized": mix(accent, p.fg, 0.8),
      "accent-deemphasized": mix(accent, p.bg2, 0.22),
      "app-wash": p.bg2,
      "background-wash-plain": p.bg2,
      "background-wash-inset": mix(p.bg2, p.bg, 0.5),
      "background-elevated-wash-plain": p.bg3,
      "background-elevated-wash-inset": p.bg2,
      "components-active-list-row": mix(accent, p.bg2, 0.2),
      "components-filter-surface-selected": mix(accent, p.bg2, 0.28),
      "components-surface-nav-bar": mix(p.bg2, p.bg, 0.7),
      "content-default": fg,
      "content-action-default": fg,
      "content-action-emphasized": accent,
      "content-deemphasized": muted,
      "content-read-only": muted,
      "content-disabled": mix(p.muted, p.bg, 0.6),
      "content-external-link": p.f,
      "content-inverse": p.bg,
      "content-on-accent": on,
      "content-read": p.f,
      "lines-divider": line,
      "lines-outline-deemphasized": mix(p.fg, p.bg, 0.2),
      "lines-outline-default": p.muted,
      "persistent-activity-indicator": p.s,
      "surface-default": p.bg,
      "surface-subtle": p.bg3,
      "surface-emphasized": p.bg3,
      "surface-elevated-default": p.bg3,
      "surface-elevated-emphasized": mix(p.fg, p.bg3, 0.08),
      "surface-highlight": mix(accent, p.bg3, 0.18),
      "surface-pressed": mix(p.fg, p.bg, 0.15),
      "surface-inverse": p.fg,
      "systems-bubble-surface-incoming": p.bg3,
      "systems-bubble-surface-outgoing": out,
      "systems-bubble-surface-overlay": mix(p.fg, p.bg3, 0.1),
      "systems-bubble-surface-system": p.bg2,
      "systems-bubble-surface-e2e": mix(p.y, p.bg2, 0.14),
      "systems-bubble-surface-business": mix(p.s, p.bg2, 0.14),
      "systems-bubble-content-deemphasized": muted,
      "systems-bubble-content-e2e": muted,
      "systems-bubble-content-business": muted,
      "systems-chat-background-wallpaper": p.bg,
      "systems-chat-foreground-wallpaper": mix(p.fg, p.bg, 0.06),
      "systems-chat-surface-composer": p.bg3,
      "systems-chat-surface-tray": p.bg2,
      "systems-status-seen": muted,
    };
    const vars = {};
    for (const [k, v] of Object.entries(c)) {
      vars[`--WDS-${k}`] = v;
      vars[`--WDS-${k}-RGB`] = rgbStr(v);
    }
    // Triplets RGB da paleta, para o themes.css montar rgba() por linha de mensagem.
    for (const k of ["bg", "bg2", "bg3", "fg", "muted", "k", "s", "n", "f", "y"]) vars[`--wa-${k}-rgb`] = rgbStr(p[k]);
    vars["--wa-accent-rgb"] = rgbStr(accent);
    vars["--wa-on-rgb"] = rgbStr(on);
    return vars;
  }

  globalThis.WASkins = { KEY, LAYOUTS, PALETTES, CUSTOM_FIELDS, DEFAULTS, merge, load, save, reset, onColor, resolvePalette, paletteVars, wdsVars, mix };
})();
