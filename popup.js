(() => {
  "use strict";

  const W = globalThis.WASkins;
  const root = document.documentElement;

  const els = {
    enabled: document.getElementById("enabledToggle"),
    statusText: document.getElementById("statusText"),
    controls: document.getElementById("controls"),
    layoutGrid: document.getElementById("layoutGrid"),
    layoutSub: document.getElementById("layoutSub"),
    paletteGrid: document.getElementById("paletteGrid"),
    paletteLabel: document.getElementById("paletteLabel"),
    compactBtn: document.getElementById("compactBtn"),
    hidePhotosBtn: document.getElementById("hidePhotosBtn"),
    crtBtn: document.getElementById("crtBtn"),
    wallpaperSelect: document.getElementById("wallpaperSelect"),
    privBtns: [...document.querySelectorAll("[data-priv]")],
    openOptionsTop: document.getElementById("openOptionsTop"),
    openOptionsFooter: document.getElementById("openOptionsFooter"),
    openWa: document.getElementById("openWa"),
  };

  let state = null;
  let waOpen = true;

  /** Há alguma aba do WhatsApp Web aberta? (host_permissions já permite o filtro por URL) */
  async function checkWaTab() {
    try {
      const tabs = await chrome.tabs.query({ url: "https://web.whatsapp.com/*" });
      waOpen = tabs.length > 0;
    } catch {
      waOpen = true; // na dúvida, não exibe aviso
    }
    els.openWa.hidden = waOpen;
    if (state) renderStatus(state);
  }

  function renderStatus(s) {
    if (!s.enabled) els.statusText.textContent = "Pausado (Alt+Shift+S para ligar)";
    else if (!waOpen) els.statusText.textContent = "Ativo, mas o WhatsApp Web não está aberto";
    else els.statusText.textContent = "Ativo no WhatsApp Web";
  }

  function makeThumb(layoutId) {
    const box = document.createElement("div");
    box.className = "layout-thumb";

    const bar = (flex, accent) => {
      const i = document.createElement("i");
      i.style.flex = flex;
      if (accent) i.style.background = "var(--wa-accent)";
      return i;
    };

    if (layoutId === "classic") {
      box.append(bar("0 0 12px", false), bar("1", false));
    } else if (layoutId === "focus") {
      box.append(bar("0 0 6px", true), bar("1", false));
    } else if (layoutId === "timeline") {
      box.append(bar("1", false), bar("0 0 12px", true));
    } else if (layoutId === "ide") {
      box.style.flexDirection = "column";
      const top = document.createElement("div");
      top.style.cssText = "display:flex;gap:2px;flex:1";
      top.append(bar("0 0 10px", false), bar("1", false));
      const status = bar("0 0 4px", true);
      box.append(top, status);
    } else if (layoutId === "retro") {
      box.style.flexDirection = "column";
      box.append(bar("0 0 4px", true), bar("1", false));
    }
    return box;
  }

  function applyPopupTheme(s) {
    const p = W.resolvePalette(s);
    const vars = W.paletteVars(p, s.accent);
    for (const [k, v] of Object.entries(vars)) root.style.setProperty(k, v);
  }

  function render(s) {
    state = s;
    applyPopupTheme(s);

    els.enabled.checked = s.enabled;
    renderStatus(s);
    els.controls.classList.toggle("is-disabled", !s.enabled);

    // Layouts
    const activeLayout = W.LAYOUTS.find((l) => l.id === s.layout) || W.LAYOUTS[0];
    els.layoutSub.textContent = activeLayout.sub;
    els.layoutGrid.replaceChildren();
    for (const l of W.LAYOUTS) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "layout-card" + (s.layout === l.id ? " active" : "");
      btn.title = l.sub;
      btn.append(makeThumb(l.id));
      const label = document.createElement("span");
      label.textContent = l.name;
      btn.append(label);
      btn.addEventListener("click", () => update({ layout: l.id }));
      els.layoutGrid.append(btn);
    }

    // Palettes (built-ins + custom)
    const customPalette = { id: "custom", name: "Personalizada", ...s.custom };
    const allPalettes = [...W.PALETTES, customPalette];
    const resolved = W.resolvePalette(s);
    els.paletteLabel.textContent = resolved.name;

    els.paletteGrid.replaceChildren();
    for (const p of allPalettes) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "palette-card" + (s.palette === p.id ? " active" : "");
      btn.title = p.name;

      const name = document.createElement("span");
      name.className = "palette-name";
      name.textContent = p.name;

      const swatches = document.createElement("span");
      swatches.className = "swatches";
      for (const color of [p.bg, p.accent, p.k, p.s]) {
        const dot = document.createElement("span");
        dot.className = "swatch";
        dot.style.background = color;
        swatches.append(dot);
      }

      btn.append(name, swatches);
      btn.addEventListener("click", () => update({ palette: p.id }));
      els.paletteGrid.append(btn);
    }

    // Visual pills
    els.compactBtn.classList.toggle("active", s.compact);
    els.hidePhotosBtn.classList.toggle("active", s.hidePhotos);
    els.wallpaperSelect.value = s.wallpaper;

    const hasCrt = Boolean(resolved.crt);
    els.crtBtn.hidden = !hasCrt;
    els.crtBtn.classList.toggle("active", Boolean(hasCrt && s.crt));

    // Privacy pills
    for (const btn of els.privBtns) {
      const key = btn.dataset.priv;
      btn.classList.toggle("active", Boolean(s.privacy[key]));
    }
  }

  async function update(patch) {
    const next = await W.save(patch);
    render(next);
  }

  function openOptions() {
    if (chrome.runtime.openOptionsPage) chrome.runtime.openOptionsPage();
    else window.open(chrome.runtime.getURL("options.html"), "_blank");
  }

  els.enabled.addEventListener("change", () => update({ enabled: els.enabled.checked }));
  els.compactBtn.addEventListener("click", () => update({ compact: !state.compact }));
  els.hidePhotosBtn.addEventListener("click", () => update({ hidePhotos: !state.hidePhotos }));
  els.crtBtn.addEventListener("click", () => update({ crt: !state.crt }));
  els.wallpaperSelect.addEventListener("change", () => update({ wallpaper: els.wallpaperSelect.value }));

  for (const btn of els.privBtns) {
    btn.addEventListener("click", () => {
      const key = btn.dataset.priv;
      update({ privacy: { [key]: !state.privacy[key] } });
    });
  }

  els.openOptionsTop.addEventListener("click", openOptions);
  els.openOptionsFooter.addEventListener("click", openOptions);

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "local" && changes[W.KEY]) {
      render(W.merge(W.DEFAULTS, changes[W.KEY].newValue || {}));
    }
  });

  els.openWa.addEventListener("click", () => {
    chrome.tabs.create({ url: "https://web.whatsapp.com/" });
    window.close();
  });

  W.load().then(render);
  checkWaTab();
})();
