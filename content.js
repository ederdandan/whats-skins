/**
 * content.js — roda em https://web.whatsapp.com/* (document_start).
 *
 * O que ele FAZ:
 *  1. Lê as configurações do chrome.storage.local e escreve atributos
 *     data-wa-* + variáveis CSS --wa-* no <html>. O themes.css reage a eles.
 *  2. Marca os grandes blocos da tela com data-wa-col="nav|side|main|drawer"
 *     e o contêiner deles com data-wa-shell, para os layouts reposicionarem
 *     sem depender de classes ofuscadas.
 *  3. Escuta chrome.storage.onChanged e reaplica na hora, sem recarregar.
 *
 * O que ele NUNCA faz:
 *  - não lê nem altera conteúdo de mensagens, não toca na caixa de texto,
 *    não clica, não envia, não faz requisições de rede.
 *  A única escrita no DOM do WhatsApp são atributos data-wa-* e estilos inline
 *  de variáveis CSS no <html>.
 */
(() => {
  "use strict";

  const W = globalThis.WASkins;
  const root = document.documentElement;

  // Todos os atributos que a extensão pode colocar no <html>.
  const ATTRS = [
    "data-wa-skin", "data-wa-layout", "data-wa-palette", "data-wa-tone", "data-wa-font",
    "data-wa-wallpaper", "data-wa-compact", "data-wa-nophotos", "data-wa-crt",
    "data-wa-priv-msg", "data-wa-priv-list", "data-wa-priv-photos", "data-wa-priv-away",
    "data-wa-away", "data-wa-debug",
  ];

  let settings = null;
  let appliedVars = [];

  /* ------------------------------------------------------------------ */
  /* Aplicação dos atributos e variáveis                                */
  /* ------------------------------------------------------------------ */

  function setAttr(name, value) {
    if (value === false || value == null) root.removeAttribute(name);
    else root.setAttribute(name, value === true ? "" : String(value));
  }

  function clearAll() {
    ATTRS.forEach((a) => root.removeAttribute(a));
    appliedVars.forEach((v) => root.style.removeProperty(v));
    appliedVars = [];
    document.querySelectorAll("[data-wa-shell],[data-wa-col]").forEach(untag);
    document.querySelectorAll("[data-wa-dir]").forEach((el) => el.removeAttribute("data-wa-dir"));
  }

  function apply(s) {
    settings = s;
    if (!s.enabled) { clearAll(); return; }

    const p = W.resolvePalette(s);

    setAttr("data-wa-skin", "on");
    setAttr("data-wa-layout", s.layout);
    setAttr("data-wa-palette", p.id);
    setAttr("data-wa-tone", p.light ? "light" : "dark");
    setAttr("data-wa-font", s.font);
    setAttr("data-wa-wallpaper", s.wallpaper);
    setAttr("data-wa-compact", s.compact);
    setAttr("data-wa-nophotos", s.hidePhotos);
    setAttr("data-wa-crt", Boolean(p.crt && s.crt));
    setAttr("data-wa-priv-msg", s.privacy.messages);
    setAttr("data-wa-priv-list", s.privacy.chatlist);
    setAttr("data-wa-priv-photos", s.privacy.photos);
    setAttr("data-wa-priv-away", s.privacy.onBlur);
    setAttr("data-wa-debug", s.debug);
    if (!s.privacy.onBlur) root.removeAttribute("data-wa-away");

    const vars = { ...W.paletteVars(p, s.accent), ...W.wdsVars(p, s.accent) };
    vars["--wa-font-scale"] = String(s.fontScale / 100);
    vars["--wa-blur"] = `${s.privacy.strength}px`;
    vars["--wa-palette-label"] = JSON.stringify(p.name); // string CSS usada no content: das barras de status

    appliedVars.filter((v) => !(v in vars)).forEach((v) => root.style.removeProperty(v));
    for (const [k, v] of Object.entries(vars)) root.style.setProperty(k, v);
    appliedVars = Object.keys(vars);

    scheduleTag(true);
    if (s.debug) setTimeout(diagnose, 1500);
  }

  /* ------------------------------------------------------------------ */
  /* Marcação estrutural (data-wa-shell / data-wa-col)                  */
  /* ------------------------------------------------------------------ */

  function untag(el) {
    el.removeAttribute("data-wa-shell");
    el.removeAttribute("data-wa-col");
  }

  /** As marcas atuais ainda batem com o DOM? (barato, roda a cada lote de mutações) */
  function tagsValid() {
    const side = document.getElementById("side");
    if (!side) return true; // tela de login/carregamento: nada a marcar
    const sideCol = document.querySelector('[data-wa-col="side"]');
    if (!sideCol || !sideCol.contains(side)) return false;
    const main = document.getElementById("main");
    if (main && !main.closest('[data-wa-col="main"]')) return false;
    const intro = document.querySelector('[data-testid="intro-panel"]');
    if (intro && !intro.closest('[data-wa-col="main"]')) return false;
    return true;
  }

  /**
   * Caminho principal (estrutura do WhatsApp Web 2025/2026):
   * [data-testid="wa-web-main-screen"] > div  é o contêiner flex com
   * barra de navegação, coluna da lista, coluna da conversa, gavetas e overlays.
   * Overlays absolutos não recebem marca.
   */
  function tagFromMainScreen() {
    const shell = document.querySelector('[data-testid="wa-web-main-screen"] > div');
    if (!shell || !shell.querySelector("#side")) return false;
    shell.setAttribute("data-wa-shell", "");
    let mainDone = false;
    for (const k of shell.children) {
      let role = null;
      if (k.querySelector('[data-testid="navbar-primary-section"]')) role = "nav";
      else if (k.querySelector("#side")) role = "side";
      else if (k.querySelector('#main, [data-testid="intro-panel"]')) role = "main";
      else if (k.dataset.testid === "drawer-right") role = "drawer";
      else if (!mainDone && getComputedStyle(k).position !== "absolute" && getComputedStyle(k).flexGrow === "1") role = "main";
      if (role === "main") mainDone = true;
      if (role) k.setAttribute("data-wa-col", role);
    }
    return true;
  }

  /** Marca cada linha de mensagem com data-wa-dir="in|out|sys". */
  function tagRows() {
    const main = document.getElementById("main");
    if (!main) return;
    let prev = null;
    for (const row of main.querySelectorAll('[role="row"]')) {
      const known = row.getAttribute("data-wa-dir");
      if (known) { if (known !== "sys") prev = known; continue; }
      const mc = row.querySelector('[data-testid="msg-container"]');
      let dir;
      if (!mc) dir = "sys";
      else if (row.querySelector('[data-icon^="tail-out"], [data-testid^="tail-out"]')) dir = "out";
      else if (row.querySelector('[data-icon^="tail-in"], [data-testid^="tail-in"]')) dir = "in";
      else if (prev) dir = prev; // mensagens agrupadas: só a primeira do grupo tem "rabinho"
      else dir = /end/.test(getComputedStyle(mc.parentElement).alignItems) ? "out" : "in";
      row.setAttribute("data-wa-dir", dir);
      if (dir !== "sys") prev = dir;
    }
  }

  function tag() {
    if (!settings || !settings.enabled) return;
    const side = document.getElementById("side");
    if (!side) return;

    document.querySelectorAll("[data-wa-shell],[data-wa-col]").forEach(untag);
    if (tagFromMainScreen()) return;

    // Caminho reserva (estrutura antiga/desconhecida): heurística por ancestral comum.
    const main = document.getElementById("main");
    let shell = null;
    let sideCol = side;

    if (main) {
      // Contêiner = menor ancestral comum entre a lista (#side) e a conversa (#main).
      shell = side.parentElement;
      while (shell && !shell.contains(main)) shell = shell.parentElement;
      if (!shell) return;
      while (sideCol.parentElement !== shell) sideCol = sideCol.parentElement;
    } else {
      // Sem conversa aberta: sobe a partir de #side até achar um irmão largo (a área principal).
      while (sideCol.parentElement && sideCol.parentElement !== document.body) {
        const p = sideCol.parentElement;
        const wide = [...p.children].some((c) => c !== sideCol && c.getBoundingClientRect().width > 240);
        if (wide) { shell = p; break; }
        sideCol = p;
      }
      if (!shell) return;
    }

    shell.setAttribute("data-wa-shell", "");
    const kids = [...shell.children];
    const si = kids.indexOf(sideCol);
    let mainAssigned = false;

    kids.forEach((k, i) => {
      let role;
      if (k === sideCol) role = "side";
      else if (i < si) role = "nav";
      else if (main ? k.contains(main) : !mainAssigned) role = "main";
      else role = "drawer";
      if (role === "main") mainAssigned = true;
      k.setAttribute("data-wa-col", role);
    });
  }

  let tagTimer = 0;
  function scheduleTag(force) {
    if (tagTimer) return;
    tagTimer = setTimeout(() => {
      tagTimer = 0;
      if (force || !tagsValid()) tag();
      tagRows();
    }, 120);
  }

  /* ------------------------------------------------------------------ */
  /* Observadores                                                       */
  /* ------------------------------------------------------------------ */

  // O WhatsApp é uma SPA: painéis são recriados ao trocar de conversa.
  // O observador só agenda uma verificação barata (no máximo ~8x/s).
  const domObserver = new MutationObserver(() => {
    if (settings && settings.enabled) scheduleTag(false);
  });

  // Se algum script remover nossos atributos do <html>, reaplicamos.
  const rootObserver = new MutationObserver(() => {
    if (settings && settings.enabled && !root.hasAttribute("data-wa-skin")) apply(settings);
  });
  rootObserver.observe(root, { attributes: true, attributeFilter: ["data-wa-skin"] });

  function startDomObserver() {
    domObserver.observe(document.body, { childList: true, subtree: true });
    scheduleTag(true);
  }
  if (document.body) startDomObserver();
  else document.addEventListener("DOMContentLoaded", startDomObserver, { once: true });

  // Privacidade: borrar tudo quando a janela perde o foco.
  const setAway = (away) => {
    if (settings && settings.enabled && settings.privacy.onBlur) setAttr("data-wa-away", away);
  };
  window.addEventListener("blur", () => setAway(true));
  window.addEventListener("focus", () => setAway(false));
  document.addEventListener("visibilitychange", () => setAway(document.hidden));

  // Sincronização em tempo real com popup / página de configurações.
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "local" && changes[W.KEY]) apply(W.merge(W.DEFAULTS, changes[W.KEY].newValue || {}));
  });

  /* ------------------------------------------------------------------ */
  /* Diagnóstico (ativado nas configurações)                            */
  /* ------------------------------------------------------------------ */

  /**
   * Lista no console as variáveis CSS nativas que o WhatsApp está usando agora
   * e as colunas que foram marcadas. Serve para ajustar o themes.css quando o
   * WhatsApp renomear variáveis. Não lê nenhum texto de mensagem.
   */
  function diagnose() {
    const names = new Set();
    const els = [root, document.body, document.querySelector(".dark"), document.getElementById("app")].filter(Boolean);
    for (const el of els) {
      const cs = getComputedStyle(el);
      for (let i = 0; i < cs.length; i++) {
        const n = cs[i];
        if (n.startsWith("--") && !n.startsWith("--wa-")) names.add(n);
      }
    }
    const cols = [...document.querySelectorAll("[data-wa-col]")].map((e) => `${e.dataset.waCol} (${Math.round(e.getBoundingClientRect().width)}px)`);
    console.groupCollapsed("[WA Skins] diagnóstico");
    console.info("Colunas marcadas:", cols.length ? cols : "nenhuma (#side não encontrado)");
    console.info("#main presente:", Boolean(document.getElementById("main")));
    console.info(`Variáveis CSS nativas (${names.size}):`, [...names].sort());
    console.groupEnd();
  }

  /* ------------------------------------------------------------------ */
  /* Início                                                             */
  /* ------------------------------------------------------------------ */

  W.load().then(apply).catch((e) => console.warn("[WA Skins] falha ao carregar configurações", e));
})();
