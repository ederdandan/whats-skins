(() => {
  "use strict";

  const W = globalThis.WASkins;
  const root = document.documentElement;

  const els = {
    enabled: document.getElementById("enabledToggle"),
    exportBtn: document.getElementById("exportBtn"),
    importBtn: document.getElementById("importBtn"),
    importFile: document.getElementById("importFile"),
    resetBtn: document.getElementById("resetBtn"),
    layoutList: document.getElementById("layoutList"),
    paletteList: document.getElementById("paletteList"),
    accentHint: document.getElementById("accentHint"),
    accentPicker: document.getElementById("accentPicker"),
    accentHex: document.getElementById("accentHex"),
    accentClear: document.getElementById("accentClear"),
    customEditor: document.getElementById("customEditor"),
    customFields: document.getElementById("customFields"),
    fontSelect: document.getElementById("fontSelect"),
    wallpaperSelect: document.getElementById("wallpaperSelect"),
    fontScaleRange: document.getElementById("fontScaleRange"),
    fontScaleVal: document.getElementById("fontScaleVal"),
    compactCheck: document.getElementById("compactCheck"),
    hidePhotosCheck: document.getElementById("hidePhotosCheck"),
    crtCheck: document.getElementById("crtCheck"),
    privMsg: document.getElementById("privMsg"),
    privList: document.getElementById("privList"),
    privPhotos: document.getElementById("privPhotos"),
    privOnBlur: document.getElementById("privOnBlur"),
    blurRange: document.getElementById("blurRange"),
    blurVal: document.getElementById("blurVal"),
    debugCheck: document.getElementById("debugCheck"),
    previewStage: document.getElementById("previewStage"),
    previewBadge: document.getElementById("previewBadge"),
    toast: document.getElementById("toast"),
  };

  let state = null;
  let toastTimer = 0;

  function showToast(msg) {
    els.toast.textContent = msg;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { els.toast.textContent = ""; }, 2400);
  }

  function applyTheme(s) {
    const p = W.resolvePalette(s);
    const vars = W.paletteVars(p, s.accent);
    vars["--wa-blur"] = `${s.privacy.strength}px`;
    vars["--wa-font-scale"] = String(s.fontScale / 100);
    for (const [k, v] of Object.entries(vars)) root.style.setProperty(k, v);
    return p;
  }

  function renderPreview(s, p) {
    const pv = els.previewStage;
    pv.dataset.layout = s.layout;
    pv.dataset.wallpaper = s.wallpaper;
    pv.classList.toggle("pv-compact", s.compact);
    pv.classList.toggle("pv-nophotos", s.hidePhotos);
    pv.classList.toggle("pv-crt", Boolean(p.crt && s.crt));
    pv.classList.toggle("pv-priv-msg", s.privacy.messages);
    pv.classList.toggle("pv-priv-list", s.privacy.chatlist);
    pv.classList.toggle("pv-priv-photos", s.privacy.photos);

    const fontMap = {
      sans: 'Inter, "Segoe UI", system-ui, sans-serif',
      mono: '"JetBrains Mono", "Cascadia Code", Consolas, monospace',
      serif: "Georgia, Cambria, serif",
    };
    const autoMono = s.font === "auto" && (s.layout === "ide" || s.layout === "retro");
    pv.style.fontFamily = autoMono ? fontMap.mono : (fontMap[s.font] || "");

    const layoutObj = W.LAYOUTS.find((l) => l.id === s.layout) || W.LAYOUTS[0];
    els.previewBadge.textContent = `${layoutObj.name} · ${p.name}`;
  }

  function render(s) {
    state = s;
    const p = applyTheme(s);
    renderPreview(s, p);

    els.enabled.checked = s.enabled;

    // Layouts
    els.layoutList.replaceChildren();
    for (const l of W.LAYOUTS) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "layout-opt" + (s.layout === l.id ? " active" : "");
      const title = document.createElement("strong");
      title.textContent = l.name;
      const sub = document.createElement("span");
      sub.textContent = l.sub;
      btn.append(title, sub);
      btn.addEventListener("click", () => update({ layout: l.id }));
      els.layoutList.append(btn);
    }

    // Palettes
    const customPalette = { id: "custom", name: "Personalizada", ...s.custom };
    const allPalettes = [...W.PALETTES, customPalette];
    els.paletteList.replaceChildren();
    for (const pal of allPalettes) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "palette-opt" + (s.palette === pal.id ? " active" : "");

      const name = document.createElement("span");
      name.textContent = pal.name;

      const swatches = document.createElement("span");
      swatches.className = "swatches";
      for (const c of [pal.bg, pal.accent, pal.k, pal.s]) {
        const dot = document.createElement("span");
        dot.className = "swatch";
        dot.style.background = c;
        swatches.append(dot);
      }

      btn.append(name, swatches);
      btn.addEventListener("click", () => update({ palette: pal.id }));
      els.paletteList.append(btn);
    }

    // Accent override
    const effectiveAccent = s.accent || p.accent;
    els.accentPicker.value = /^#[0-9a-f]{6}$/i.test(effectiveAccent) ? effectiveAccent : "#bd93f9";
    els.accentHex.value = s.accent || "";
    els.accentHint.textContent = s.accent ? `Personalizada (${s.accent})` : `Usando da paleta (${p.accent})`;
    els.accentClear.disabled = !s.accent;

    // Custom editor
    els.customEditor.hidden = s.palette !== "custom";
    if (s.palette === "custom" && els.customFields.children.length) {
      // Já montado: só sincroniza os valores. Recriar os inputs fecharia o seletor de cor aberto.
      for (const input of els.customFields.querySelectorAll("input[data-key]")) {
        if (document.activeElement !== input) input.value = s.custom[input.dataset.key];
      }
    } else if (s.palette === "custom") {
      for (const field of W.CUSTOM_FIELDS) {
        const wrap = document.createElement("label");
        wrap.className = "custom-item";

        const label = document.createElement("span");
        label.textContent = field.label;

        const input = document.createElement("input");
        input.type = "color";
        input.dataset.key = field.key;
        input.value = s.custom[field.key];
        input.addEventListener("input", () => {
          update({ custom: { [field.key]: input.value } });
        });

        wrap.append(label, input);
        els.customFields.append(wrap);
      }
    }

    // Typography & appearance
    els.fontSelect.value = s.font;
    els.wallpaperSelect.value = s.wallpaper;
    els.fontScaleRange.value = String(s.fontScale);
    els.fontScaleVal.textContent = `${s.fontScale}%`;
    els.compactCheck.checked = s.compact;
    els.hidePhotosCheck.checked = s.hidePhotos;
    els.crtCheck.checked = s.crt;

    // Privacy
    els.privMsg.checked = s.privacy.messages;
    els.privList.checked = s.privacy.chatlist;
    els.privPhotos.checked = s.privacy.photos;
    els.privOnBlur.checked = s.privacy.onBlur;
    els.blurRange.value = String(s.privacy.strength);
    els.blurVal.textContent = `${s.privacy.strength}px`;

    // Debug
    els.debugCheck.checked = s.debug;
  }

  async function update(patch, message) {
    const next = await W.save(patch);
    render(next);
    if (message) showToast(message);
  }

  // Bindings
  els.enabled.addEventListener("change", () => update({ enabled: els.enabled.checked }));

  els.accentPicker.addEventListener("input", () => {
    update({ accent: els.accentPicker.value });
  });

  els.accentHex.addEventListener("change", () => {
    const val = els.accentHex.value.trim();
    if (!val) { update({ accent: "" }); return; }
    if (/^#[0-9a-f]{6}$/i.test(val)) update({ accent: val });
    else els.accentHex.value = state.accent || "";
  });

  els.accentClear.addEventListener("click", () => update({ accent: "" }, "Cor de destaque restaurada"));

  els.fontSelect.addEventListener("change", () => update({ font: els.fontSelect.value }));
  els.wallpaperSelect.addEventListener("change", () => update({ wallpaper: els.wallpaperSelect.value }));
  els.fontScaleRange.addEventListener("input", () => {
    const val = Number(els.fontScaleRange.value);
    els.fontScaleVal.textContent = `${val}%`;
    update({ fontScale: val });
  });

  els.compactCheck.addEventListener("change", () => update({ compact: els.compactCheck.checked }));
  els.hidePhotosCheck.addEventListener("change", () => update({ hidePhotos: els.hidePhotosCheck.checked }));
  els.crtCheck.addEventListener("change", () => update({ crt: els.crtCheck.checked }));

  els.privMsg.addEventListener("change", () => update({ privacy: { messages: els.privMsg.checked } }));
  els.privList.addEventListener("change", () => update({ privacy: { chatlist: els.privList.checked } }));
  els.privPhotos.addEventListener("change", () => update({ privacy: { photos: els.privPhotos.checked } }));
  els.privOnBlur.addEventListener("change", () => update({ privacy: { onBlur: els.privOnBlur.checked } }));
  els.blurRange.addEventListener("input", () => {
    const val = Number(els.blurRange.value);
    els.blurVal.textContent = `${val}px`;
    update({ privacy: { strength: val } });
  });

  els.debugCheck.addEventListener("change", () => update({ debug: els.debugCheck.checked }));

  // Export / Import / Reset
  els.exportBtn.addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "wa-skins-config.json";
    a.click();
    URL.revokeObjectURL(url);
    showToast("Configurações exportadas.");
  });

  els.importBtn.addEventListener("click", () => els.importFile.click());
  els.importFile.addEventListener("change", async () => {
    const file = els.importFile.files[0];
    els.importFile.value = "";
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      const merged = W.merge(W.DEFAULTS, parsed);
      await chrome.storage.local.set({ [W.KEY]: merged });
      render(merged);
      showToast("Configurações importadas!");
    } catch {
      showToast("Arquivo JSON inválido.");
    }
  });

  els.resetBtn.addEventListener("click", async () => {
    if (!confirm("Restaurar todas as configurações do WA Skins para o padrão?")) return;
    const next = await W.reset();
    render(next);
    showToast("Padrões restaurados.");
  });

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "local" && changes[W.KEY]) {
      render(W.merge(W.DEFAULTS, changes[W.KEY].newValue || {}));
    }
  });

  W.load().then(render);
})();
