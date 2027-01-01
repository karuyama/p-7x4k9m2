/* ==========================================================================
   AnimAI Studio — UI Controller
   Connects Perchance-style prompt builder, live AI Horde / Pollinations
   engines, img2img upload, IndexedDB local gallery, and bilingual RTL/LTR UI.
   ========================================================================== */

(() => {
  const P = window.AnimAIPresets;
  const S = window.AnimAIStorage;
  const E = window.AnimAIEngines;

  const state = {
    lang: S.getPref("lang", "ar") === "en" ? "en" : "ar",
    theme: S.getPref("theme", "light") === "dark" ? "dark" : "light",
    view: "txt2img", // txt2img | img2img | gallery
    selectedStyleId: "shinkai",
    activeTagCat: P.TAG_CATEGORIES[0].id,
    engine: "horde", // horde | pollinations
    selectedRatioId: "portrait",
    count: 1,
    animeModels: [],
    otherModels: [],
    totalOnlineModels: 0,
    modelsLoadedLive: false,
    sourceFile: null,
    sourcePrepared: null,
    isGenerating: false,
    abortController: null,
    elapsedTimer: null,
    cooldownTimer: null,
    sessionResults: [],
    galleryItems: [],
    lightboxItem: null,
    confirmCallback: null,
  };

  const $ = (id) => document.getElementById(id);
  const t = (key, ...args) => {
    const dict = P.I18N[state.lang] || P.I18N.ar;
    const val = dict[key];
    return typeof val === "function" ? val(...args) : val ?? key;
  };

  function showToast(msg) {
    const region = $("toast-region");
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = msg;
    region.appendChild(el);
    setTimeout(() => {
      el.style.opacity = "0";
      el.style.transition = "opacity 0.2s ease";
      setTimeout(() => el.remove(), 220);
    }, 2600);
  }

  function openConfirm(title, message, onConfirm) {
    $("confirm-title").textContent = title;
    $("confirm-message").textContent = message;
    state.confirmCallback = onConfirm;
    $("confirm-modal").classList.remove("hidden");
  }

  function closeConfirm() {
    $("confirm-modal").classList.add("hidden");
    state.confirmCallback = null;
  }

  function applyTheme(theme) {
    state.theme = theme;
    document.documentElement.setAttribute("data-theme", theme);
    S.setPref("theme", theme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute("content", theme === "dark" ? "#131316" : "#f6f3ee");
    }
  }

  function applyLanguage(lang) {
    state.lang = lang;
    S.setPref("lang", lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    $("btn-lang").textContent = lang === "ar" ? "EN" : "AR";

    document.title =
      lang === "ar"
        ? "أنيماي — مولد صور الأنمي بالذكاء الاصطناعي مجاناً بدون حساب"
        : "AnimAI — Free AI Anime Image Generator (No Account)";

    const navEl = document.querySelector(".mode-nav");
    if (navEl) navEl.setAttribute("aria-label", lang === "ar" ? "الأقسام الرئيسية" : "Main navigation");
    const asideEl = document.querySelector(".controls-panel");
    if (asideEl) asideEl.setAttribute("aria-label", lang === "ar" ? "إعدادات التوليد" : "Generation controls");
    $("btn-settings").setAttribute("title", lang === "ar" ? "إعدادات المفتاح الاختياري" : "Optional API settings");
    $("btn-settings").setAttribute("aria-label", lang === "ar" ? "إعدادات" : "Settings");
    $("btn-lang").setAttribute("aria-label", lang === "ar" ? "تبديل اللغة" : "Switch language");
    $("btn-theme").setAttribute("title", lang === "ar" ? "تبديل الوضع الليلي" : "Toggle theme");
    $("btn-theme").setAttribute("aria-label", lang === "ar" ? "تبديل المظهر" : "Toggle theme");
    $("btn-copy-prompt").setAttribute("title", lang === "ar" ? "نسخ الوصف" : "Copy prompt");
    $("btn-clear-prompt").setAttribute("title", lang === "ar" ? "مسح الوصف" : "Clear prompt");
    $("btn-random-seed").setAttribute("title", lang === "ar" ? "بذرة عشوائية" : "Random seed");

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      const val = P.I18N[lang]?.[key];
      if (typeof val === "string") el.textContent = val;
    });

    $("gallery-search").placeholder = t("searchPlaceholder");
    $("prompt-input").placeholder =
      lang === "ar"
        ? "مثال: anime girl with silver hair under cherry blossom trees at sunset, cinematic lighting..."
        : "e.g. anime girl with silver hair under cherry blossom trees at sunset, cinematic lighting...";

    renderStyles();
    renderTagTabs();
    renderTagChips();
    renderRatios();
    renderExamples();
    updateModelStatusText();
    updatePollinationsNote();
    renderSessionResults();
    renderGallery();
  }

  /* ---------- View Navigation ---------- */

  function setView(view) {
    state.view = view;
    document.querySelectorAll(".nav-tab").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.view === view);
    });

    const isGallery = view === "gallery";
    $("studio-view").classList.toggle("hidden", isGallery);
    $("gallery-view").classList.toggle("hidden", !isGallery);
    $("img2img-block").classList.toggle("hidden", view !== "img2img");

    if (view === "img2img" && state.engine === "pollinations") {
      setEngine("horde");
      showToast(t("img2imgPollWarn"));
    }

    if (isGallery) {
      refreshGallery();
    }
  }

  /* ---------- Styles & Tag Builder ---------- */

  function getSelectedStyle() {
    return P.ANIME_STYLES.find((s) => s.id === state.selectedStyleId) || P.ANIME_STYLES[0];
  }

  function renderStyles() {
    const grid = $("style-grid");
    grid.innerHTML = "";
    P.ANIME_STYLES.forEach((style) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `style-chip${style.id === state.selectedStyleId ? " is-active" : ""}`;
      btn.setAttribute("role", "radio");
      btn.setAttribute("aria-checked", String(style.id === state.selectedStyleId));

      const dot = document.createElement("span");
      dot.className = "style-swatch";
      dot.style.background = style.swatch;

      const label = document.createElement("span");
      label.textContent = state.lang === "ar" ? style.ar : style.en;

      btn.append(dot, label);
      btn.addEventListener("click", () => {
        state.selectedStyleId = style.id;
        renderStyles();
      });
      grid.appendChild(btn);
    });
    const active = getSelectedStyle();
    $("selected-style-name").textContent = state.lang === "ar" ? active.ar : active.en;
  }

  function renderTagTabs() {
    const wrap = $("tag-tabs");
    wrap.innerHTML = "";
    P.TAG_CATEGORIES.forEach((cat) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `tag-tab${cat.id === state.activeTagCat ? " is-active" : ""}`;
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", String(cat.id === state.activeTagCat));
      btn.textContent = state.lang === "ar" ? cat.ar : cat.en;
      btn.addEventListener("click", () => {
        state.activeTagCat = cat.id;
        renderTagTabs();
        renderTagChips();
      });
      wrap.appendChild(btn);
    });
  }

  function promptContainsTag(tagEn) {
    const norm = $("prompt-input").value.toLowerCase();
    return norm.includes(tagEn.toLowerCase());
  }

  function toggleTagInPrompt(tagEn) {
    const input = $("prompt-input");
    const current = input.value.trim();
    const esc = tagEn.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const re = new RegExp(`(?:^|,\\s*)${esc}(?=\\s*,|$)`, "i");

    if (re.test(current)) {
      input.value = current
        .replace(re, "")
        .replace(/,\s*,+/g, ", ")
        .replace(/^\s*,\s*|\s*,\s*$/g, "")
        .trim();
    } else {
      input.value = current ? `${current}, ${tagEn}` : tagEn;
    }

    onPromptChange();
    renderTagChips();
  }

  function renderTagChips() {
    const wrap = $("tag-chips");
    wrap.innerHTML = "";
    const cat =
      P.TAG_CATEGORIES.find((c) => c.id === state.activeTagCat) || P.TAG_CATEGORIES[0];
    cat.tags.forEach((tag) => {
      const btn = document.createElement("button");
      btn.type = "button";
      const active = promptContainsTag(tag.en);
      btn.className = `tag-chip${active ? " is-active" : ""}`;
      btn.textContent = state.lang === "ar" ? tag.ar : tag.en;
      btn.title = tag.en;
      btn.addEventListener("click", () => toggleTagInPrompt(tag.en));
      wrap.appendChild(btn);
    });
  }

  function onPromptChange() {
    const val = $("prompt-input").value;
    $("prompt-counter").textContent = String(val.length);
    const hasArabic = /[\u0600-\u06FF]/.test(val);
    $("arabic-hint").classList.toggle("hidden", !hasArabic);
  }

  /* ---------- Engine, Models & Ratios ---------- */

  function getActiveRatioPool() {
    if (state.engine === "pollinations") return P.RATIO_PRESETS.pollinations;
    return E.isUsingCustomHordeKey() ? P.RATIO_PRESETS.hordeKey : P.RATIO_PRESETS.hordeAnon;
  }

  function getSelectedRatio() {
    const pool = getActiveRatioPool();
    return pool.find((r) => r.id === state.selectedRatioId) || pool[0];
  }

  function renderRatios() {
    const pool = getActiveRatioPool();
    if (!pool.some((r) => r.id === state.selectedRatioId)) {
      state.selectedRatioId = pool[0].id;
    }
    const grid = $("ratio-grid");
    grid.innerHTML = "";
    pool.forEach((r) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `choice-pill${r.id === state.selectedRatioId ? " is-active" : ""}`;
      btn.textContent = `${r.label} (${r.w}×${r.h})`;
      btn.addEventListener("click", async () => {
        state.selectedRatioId = r.id;
        renderRatios();
        if (state.sourceFile) {
          await refreshPreparedSource();
        }
      });
      grid.appendChild(btn);
    });

    if (state.engine === "pollinations") {
      $("size-note").textContent = t("sizeNotePoll");
    } else if (E.isUsingCustomHordeKey()) {
      $("size-note").textContent = t("sizeNoteKey");
    } else {
      $("size-note").textContent = t("sizeNoteAnon");
    }
  }

  function setEngine(engine) {
    if (state.view === "img2img" && engine === "pollinations") {
      showToast(t("img2imgPollWarn"));
      return;
    }
    state.engine = engine;
    document.querySelectorAll(".seg-btn").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.engine === engine);
    });
    $("model-row").classList.toggle("hidden", engine !== "horde");
    $("pollinations-note").classList.toggle("hidden", engine !== "pollinations");

    // Pollinations free tier only handles 1 image at a time cleanly
    document.querySelectorAll("#count-grid .choice-pill").forEach((btn) => {
      const c = Number(btn.dataset.count);
      const disabled = engine === "pollinations" && c > 1;
      btn.disabled = disabled;
    });
    if (engine === "pollinations" && state.count > 1) {
      state.count = 1;
      updateCountButtons();
    }

    renderRatios();
    updatePollinationsNote();
  }

  function updateCountButtons() {
    document.querySelectorAll("#count-grid .choice-pill").forEach((btn) => {
      btn.classList.toggle("is-active", Number(btn.dataset.count) === state.count);
    });
  }

  function updatePollinationsNote() {
    if (state.engine !== "pollinations") return;
    const rem = E.getPollinationsCooldownRemaining();
    $("pollinations-note-text").textContent =
      rem > 0 ? t("pollCooldown", rem) : t("pollReady");
  }

  function updateModelStatusText() {
    if (state.modelsLoadedLive) {
      $("model-status").textContent = t(
        "modelsLoaded",
        state.animeModels.length,
        state.totalOnlineModels
      );
    } else {
      $("model-status").textContent = t("modelsFallback");
    }
  }

  function populateModelSelect() {
    const sel = $("model-select");
    const prev = sel.value;
    sel.innerHTML = "";

    const autoOpt = document.createElement("option");
    autoOpt.value = "auto";
    autoOpt.textContent =
      state.animeModels.length > 0
        ? `Auto — Best Anime (${state.animeModels[0].name})`
        : "Auto — Best Online Anime Model";
    sel.appendChild(autoOpt);

    if (state.animeModels.length > 0) {
      const grp = document.createElement("optgroup");
      grp.label = "Anime Models (Online)";
      state.animeModels.forEach((m) => {
        const opt = document.createElement("option");
        opt.value = m.name;
        const etaLabel = m.eta > 0 ? ` ~${m.eta}s` : "";
        opt.textContent = `${m.name} (${m.count} GPU${etaLabel})`;
        grp.appendChild(opt);
      });
      sel.appendChild(grp);
    }

    if (state.otherModels.length > 0) {
      const grp2 = document.createElement("optgroup");
      grp2.label = "Other Online Models";
      state.otherModels.forEach((m) => {
        const opt = document.createElement("option");
        opt.value = m.name;
        opt.textContent = `${m.name} (${m.count} GPU)`;
        grp2.appendChild(opt);
      });
      sel.appendChild(grp2);
    }

    if (prev && Array.from(sel.options).some((o) => o.value === prev)) {
      sel.value = prev;
    }
    updateModelStatusText();
  }

  async function loadHordeModels() {
    const btn = $("btn-refresh-models");
    btn.disabled = true;
    try {
      const { animeModels, otherModels, totalOnline } = await E.fetchHordeModels();
      state.animeModels = animeModels;
      state.otherModels = otherModels;
      state.totalOnlineModels = totalOnline;
      state.modelsLoadedLive = true;
    } catch {
      state.animeModels = P.FALLBACK_HORDE_MODELS.slice();
      state.otherModels = [];
      state.totalOnlineModels = 0;
      state.modelsLoadedLive = false;
    } finally {
      btn.disabled = false;
      populateModelSelect();
    }
  }

  /* ---------- Image-to-Image Upload ---------- */

  async function refreshPreparedSource() {
    if (!state.sourceFile) return;
    const ratio = getSelectedRatio();
    try {
      const prepared = await E.prepareSourceImage(state.sourceFile, ratio.w, ratio.h);
      state.sourcePrepared = prepared;
      $("source-preview-img").src = prepared.previewUrl;
      $("source-preview-meta").textContent = `${prepared.originalSize} → ${prepared.width}×${prepared.height}`;
      $("upload-placeholder").classList.add("hidden");
      $("upload-preview").classList.remove("hidden");
      $("btn-clear-source").classList.remove("hidden");
    } catch (err) {
      showToast(err.message || "Invalid image");
    }
  }

  async function handleSourceFile(file) {
    if (!file || !file.type.startsWith("image/")) return;
    state.sourceFile = file;
    await refreshPreparedSource();
  }

  function clearSourceImage() {
    state.sourceFile = null;
    state.sourcePrepared = null;
    $("source-file-input").value = "";
    $("source-preview-img").removeAttribute("src");
    $("upload-preview").classList.add("hidden");
    $("upload-placeholder").classList.remove("hidden");
    $("btn-clear-source").classList.add("hidden");
  }

  /* ---------- Build Prompts ---------- */

  function composePrompts() {
    const rawUser = $("prompt-input").value.trim();
    const style = getSelectedStyle();
    const enhance = $("toggle-enhance").checked;

    const parts = [rawUser];
    if (style?.prompt) parts.push(style.prompt);
    if (enhance) parts.push(P.QUALITY_ENHANCE_TAGS);

    const positive = parts.filter(Boolean).join(", ");
    const negUser = $("negative-input").value.trim();
    const negParts = [negUser, style?.negative].filter(Boolean);
    const negative = negParts.join(", ");

    return { rawUser, positive, negative, styleId: style?.id || "modern" };
  }

  /* ---------- Generation Flow ---------- */

  function showError(msg) {
    $("error-message").textContent = msg;
    $("error-card").classList.remove("hidden");
  }

  function hideError() {
    $("error-card").classList.add("hidden");
  }

  function startElapsedTimer() {
    const started = Date.now();
    $("status-elapsed").textContent = "0s";
    clearInterval(state.elapsedTimer);
    state.elapsedTimer = setInterval(() => {
      const s = Math.floor((Date.now() - started) / 1000);
      $("status-elapsed").textContent = `${s}s`;
    }, 1000);
  }

  function stopElapsedTimer() {
    clearInterval(state.elapsedTimer);
    state.elapsedTimer = null;
  }

  function updateStatusUI(info) {
    $("status-card").classList.remove("hidden");
    if (typeof info.percent === "number") {
      $("progress-fill").style.width = `${Math.max(5, Math.min(100, info.percent))}%`;
    }

    const metaWrap = $("status-meta");
    metaWrap.innerHTML = "";

    if (info.phase === "submitting") {
      $("status-heading").textContent = t("statusPreparing");
    } else if (info.phase === "queued") {
      $("status-heading").textContent = t(
        "statusQueued",
        info.queuePosition ?? "-",
        info.waitTime ?? "?"
      );
    } else if (info.phase === "processing") {
      $("status-heading").textContent = t("statusProcessing");
    } else if (info.phase === "pollinations") {
      $("status-heading").textContent = t("statusPollinations");
    } else if (info.phase === "saving") {
      $("status-heading").textContent = t("statusSaving");
    }

    const selectedModel = $("model-select").value;
    const chips = [];
    if (state.engine === "horde") {
      chips.push(selectedModel === "auto" ? "AI Horde (Auto Anime)" : selectedModel);
    } else {
      chips.push("Pollinations");
    }
    const r = getSelectedRatio();
    chips.push(`${r.w}×${r.h}`);
    if (info.total > 1) chips.push(`${info.finished || 0}/${info.total}`);

    chips.forEach((txt) => {
      const s = document.createElement("span");
      s.textContent = txt;
      metaWrap.appendChild(s);
    });
  }

  async function handleGenerate() {
    if (state.isGenerating) return;
    hideError();

    const { rawUser, positive, negative, styleId } = composePrompts();
    if (!rawUser) {
      showToast(t("toastNeedPrompt"));
      $("prompt-input").focus();
      return;
    }

    if (state.view === "img2img" && !state.sourcePrepared) {
      showToast(t("toastNeedSource"));
      return;
    }

    const ratio = getSelectedRatio();
    state.isGenerating = true;
    state.abortController = new AbortController();

    $("btn-generate").disabled = true;
    $("btn-cancel").classList.remove("hidden");
    $("status-card").classList.remove("hidden");
    $("progress-fill").style.width = "8%";
    startElapsedTimer();

    try {
      let outputs = [];
      if (state.engine === "horde") {
        outputs = await E.generateWithHorde(
          {
            prompt: positive,
            negativePrompt: negative,
            width: ratio.w,
            height: ratio.h,
            count: state.count,
            steps: Number($("steps-slider").value),
            cfgScale: Number($("cfg-slider").value),
            sampler: $("sampler-select").value,
            seed: $("seed-input").value,
            model: $("model-select").value,
            availableAnimeModels: state.animeModels,
            sourceImageBase64:
              state.view === "img2img" ? state.sourcePrepared?.base64 : null,
            denoisingStrength: Number($("denoising-slider").value),
          },
          updateStatusUI,
          state.abortController.signal
        );
      } else {
        outputs = await E.generateWithPollinations(
          {
            prompt: positive,
            width: ratio.w,
            height: ratio.h,
            seed: $("seed-input").value,
          },
          updateStatusUI,
          state.abortController.signal
        );
      }

      const now = Date.now();
      const newRecords = [];
      for (let i = 0; i < outputs.length; i++) {
        const out = outputs[i];
        const rec = {
          id: `art-${now}-${i}-${Math.random().toString(36).slice(2, 7)}`,
          src: out.src,
          prompt: rawUser,
          fullPrompt: positive,
          negativePrompt: negative,
          styleId,
          model: out.model,
          engine: out.engine,
          seed: out.seed,
          width: out.width,
          height: out.height,
          createdAt: now + i,
        };
        await S.saveImageRecord(rec);
        newRecords.push(rec);
      }

      state.sessionResults = [...newRecords, ...state.sessionResults].slice(0, 24);
      renderSessionResults();
      await refreshGallery();
      $("status-card").classList.add("hidden");
      showToast(t("statusDone"));
    } catch (err) {
      $("status-card").classList.add("hidden");
      if (err.name === "AbortError") {
        showToast(t("toastCanceled"));
      } else {
        showError(err.message || "Unexpected error");
      }
    } finally {
      stopElapsedTimer();
      state.isGenerating = false;
      state.abortController = null;
      $("btn-generate").disabled = false;
      $("btn-cancel").classList.add("hidden");
      updatePollinationsNote();
    }
  }

  /* ---------- Rendering Cards & Galleries ---------- */

  function renderExamples() {
    const grid = $("examples-grid");
    grid.innerHTML = "";
    P.INSPIRATION_EXAMPLES.forEach((ex) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "example-card";

      const img = document.createElement("img");
      img.src = ex.image;
      img.alt = state.lang === "ar" ? ex.titleAr : ex.titleEn;
      img.loading = "lazy";

      const overlay = document.createElement("div");
      overlay.className = "example-overlay";
      const strong = document.createElement("strong");
      strong.textContent = state.lang === "ar" ? ex.titleAr : ex.titleEn;
      const small = document.createElement("small");
      small.textContent = t("tryPromptBadge");
      overlay.append(strong, small);

      btn.append(img, overlay);
      btn.addEventListener("click", () => {
        $("prompt-input").value = ex.prompt;
        state.selectedStyleId = ex.styleId;
        renderStyles();
        onPromptChange();
        renderTagChips();
        showToast(t("toastExampleLoaded"));
        window.scrollTo({ top: 0, behavior: "smooth" });
      });

      grid.appendChild(btn);
    });
  }

  function createArtCard(item, { allowDelete = false } = {}) {
    const card = document.createElement("article");
    card.className = "art-card";

    const media = document.createElement("div");
    media.className = "art-media";
    const img = document.createElement("img");
    img.src = item.src;
    img.alt = item.prompt || "AI Anime Art";
    img.loading = "lazy";
    media.appendChild(img);
    media.addEventListener("click", () => openLightbox(item, allowDelete));

    const footer = document.createElement("div");
    footer.className = "art-footer";

    const meta = document.createElement("div");
    meta.className = "art-meta";
    const title = document.createElement("strong");
    title.textContent = item.prompt || "Anime Illustration";
    const sub = document.createElement("small");
    sub.textContent = `${item.model || item.engine} • ${item.width || 512}×${item.height || 512}`;
    meta.append(title, sub);

    const actions = document.createElement("div");
    actions.className = "art-actions";

    const dlBtn = document.createElement("button");
    dlBtn.type = "button";
    dlBtn.className = "art-icon-btn";
    dlBtn.title = t("downloadBtn");
    dlBtn.setAttribute("aria-label", t("downloadBtn"));
    dlBtn.innerHTML = `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`;
    dlBtn.addEventListener("click", () => {
      E.downloadImageFile(item.src, `animai-${item.seed || item.id}.webp`);
    });
    actions.appendChild(dlBtn);

    const reuseBtn = document.createElement("button");
    reuseBtn.type = "button";
    reuseBtn.className = "art-icon-btn";
    reuseBtn.title = t("reuseBtn");
    reuseBtn.setAttribute("aria-label", t("reuseBtn"));
    reuseBtn.innerHTML = `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/></svg>`;
    reuseBtn.addEventListener("click", () => reuseItemSettings(item));
    actions.appendChild(reuseBtn);

    if (allowDelete) {
      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "art-icon-btn danger";
      delBtn.title = t("deleteBtn");
      delBtn.setAttribute("aria-label", t("deleteBtn"));
      delBtn.innerHTML = `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/></svg>`;
      delBtn.addEventListener("click", () => {
        openConfirm(t("confirmDeleteOneTitle"), t("confirmDeleteOneMsg"), async () => {
          await S.deleteImageRecord(item.id);
          await refreshGallery();
        });
      });
      actions.appendChild(delBtn);
    }

    footer.append(meta, actions);
    card.append(media, footer);
    return card;
  }

  function renderSessionResults() {
    const hasResults = state.sessionResults.length > 0;
    $("results-section").classList.toggle("hidden", !hasResults);
    $("empty-hero").classList.toggle("hidden", hasResults);
    const grid = $("results-grid");
    grid.innerHTML = "";
    state.sessionResults.forEach((item) => {
      grid.appendChild(createArtCard(item, { allowDelete: false }));
    });
  }

  async function refreshGallery() {
    state.galleryItems = await S.listImageRecords();
    $("gallery-count").textContent = String(state.galleryItems.length);
    renderGallery();
  }

  function renderGallery() {
    const q = ($("gallery-search").value || "").trim().toLowerCase();
    const filtered = q
      ? state.galleryItems.filter(
          (item) =>
            (item.prompt || "").toLowerCase().includes(q) ||
            (item.model || "").toLowerCase().includes(q) ||
            (item.seed || "").toLowerCase().includes(q)
        )
      : state.galleryItems;

    const grid = $("gallery-grid");
    grid.innerHTML = "";
    $("gallery-empty").classList.toggle("hidden", filtered.length > 0);
    $("btn-clear-gallery").classList.toggle("hidden", state.galleryItems.length === 0);

    filtered.forEach((item) => {
      grid.appendChild(createArtCard(item, { allowDelete: true }));
    });
  }

  /* ---------- Lightbox & Reuse ---------- */

  function openLightbox(item, canDelete = false) {
    state.lightboxItem = item;
    $("lightbox-img").src = item.src;
    $("lightbox-prompt").textContent = item.fullPrompt || item.prompt || "";

    const meta = $("lightbox-meta");
    meta.innerHTML = "";
    [
      item.model || item.engine,
      item.width && item.height ? `${item.width}×${item.height}` : "",
      item.seed ? `seed: ${item.seed}` : "",
    ]
      .filter(Boolean)
      .forEach((text) => {
        const span = document.createElement("span");
        span.className = "meta-tag";
        span.textContent = text;
        meta.appendChild(span);
      });

    if (item.negativePrompt) {
      $("lightbox-negative").textContent = item.negativePrompt;
      $("lightbox-neg-wrap").classList.remove("hidden");
    } else {
      $("lightbox-neg-wrap").classList.add("hidden");
    }

    $("lb-delete").classList.toggle("hidden", !canDelete);
    $("lightbox-modal").classList.remove("hidden");
  }

  function closeLightbox() {
    $("lightbox-modal").classList.add("hidden");
    state.lightboxItem = null;
  }

  function reuseItemSettings(item) {
    $("prompt-input").value = item.prompt || "";
    if (item.styleId && P.ANIME_STYLES.some((s) => s.id === item.styleId)) {
      state.selectedStyleId = item.styleId;
    }
    if (item.seed) $("seed-input").value = item.seed;
    renderStyles();
    onPromptChange();
    renderTagChips();
    closeLightbox();
    setView("txt2img");
    showToast(t("toastReused"));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  /* ---------- Settings Modal ---------- */

  function openSettings() {
    const saved = S.getPref("hordeKey", "");
    $("horde-key-input").value = saved;
    $("settings-modal").classList.remove("hidden");
  }

  function closeSettings() {
    $("settings-modal").classList.add("hidden");
  }

  /* ---------- Event Wiring ---------- */

  function bindEvents() {
    $("btn-theme").addEventListener("click", () => {
      applyTheme(state.theme === "dark" ? "light" : "dark");
    });

    $("btn-lang").addEventListener("click", () => {
      applyLanguage(state.lang === "ar" ? "en" : "ar");
    });

    document.querySelectorAll(".nav-tab").forEach((btn) => {
      btn.addEventListener("click", () => setView(btn.dataset.view));
    });

    $("brand-link").addEventListener("click", (e) => {
      e.preventDefault();
      setView("txt2img");
    });

    $("prompt-input").addEventListener("input", () => {
      onPromptChange();
      renderTagChips();
    });

    $("prompt-input").addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
        e.preventDefault();
        handleGenerate();
      }
    });

    $("btn-random-prompt").addEventListener("click", () => {
      $("prompt-input").value = P.generateRandomAnimePrompt();
      const randStyle =
        P.ANIME_STYLES[Math.floor(Math.random() * P.ANIME_STYLES.length)];
      state.selectedStyleId = randStyle.id;
      renderStyles();
      onPromptChange();
      renderTagChips();
      showToast(t("toastRandom"));
    });

    $("btn-copy-prompt").addEventListener("click", async () => {
      const txt = $("prompt-input").value.trim();
      if (!txt) return;
      try {
        await navigator.clipboard.writeText(txt);
        showToast(t("toastCopied"));
      } catch {
        showToast(t("toastCopied"));
      }
    });

    $("btn-clear-prompt").addEventListener("click", () => {
      $("prompt-input").value = "";
      onPromptChange();
      renderTagChips();
    });

    $("btn-reset-negative").addEventListener("click", () => {
      $("negative-input").value = P.DEFAULT_NEGATIVE_PROMPT;
    });

    document.querySelectorAll(".seg-btn").forEach((btn) => {
      btn.addEventListener("click", () => setEngine(btn.dataset.engine));
    });

    $("btn-refresh-models").addEventListener("click", loadHordeModels);

    document.querySelectorAll("#count-grid .choice-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (btn.disabled) return;
        state.count = Number(btn.dataset.count);
        updateCountButtons();
      });
    });

    $("denoising-slider").addEventListener("input", (e) => {
      $("denoising-value").textContent = e.target.value;
    });

    $("steps-slider").addEventListener("input", (e) => {
      $("steps-value").textContent = e.target.value;
    });

    $("cfg-slider").addEventListener("input", (e) => {
      $("cfg-value").textContent = e.target.value;
    });

    $("btn-random-seed").addEventListener("click", () => {
      $("seed-input").value = String(Math.floor(Math.random() * 999999999));
    });

    $("btn-generate").addEventListener("click", handleGenerate);
    $("btn-cancel").addEventListener("click", () => {
      if (state.abortController) state.abortController.abort();
    });

    $("btn-dismiss-error").addEventListener("click", hideError);
    $("btn-switch-engine").addEventListener("click", () => {
      hideError();
      setEngine(state.engine === "horde" ? "pollinations" : "horde");
    });

    $("btn-open-gallery").addEventListener("click", () => setView("gallery"));
    $("btn-back-to-studio").addEventListener("click", () => setView("txt2img"));

    $("gallery-search").addEventListener("input", renderGallery);
    $("btn-clear-gallery").addEventListener("click", () => {
      openConfirm(
        t("confirmClearGalleryTitle"),
        t("confirmClearGalleryMsg"),
        async () => {
          await S.clearGalleryRecords();
          await refreshGallery();
        }
      );
    });

    // Source image upload (click, drop, paste)
    const zone = $("upload-zone");
    const fileInput = $("source-file-input");
    zone.addEventListener("click", () => fileInput.click());
    zone.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        fileInput.click();
      }
    });
    fileInput.addEventListener("change", (e) => {
      handleSourceFile(e.target.files?.[0]);
    });
    ["dragenter", "dragover"].forEach((evName) => {
      zone.addEventListener(evName, (e) => {
        e.preventDefault();
        zone.classList.add("is-dragover");
      });
    });
    ["dragleave", "drop"].forEach((evName) => {
      zone.addEventListener(evName, (e) => {
        e.preventDefault();
        zone.classList.remove("is-dragover");
      });
    });
    zone.addEventListener("drop", (e) => {
      const file = e.dataTransfer?.files?.[0];
      if (file) handleSourceFile(file);
    });
    $("btn-clear-source").addEventListener("click", clearSourceImage);

    document.addEventListener("paste", (e) => {
      if (state.view !== "img2img") return;
      const item = Array.from(e.clipboardData?.items || []).find((it) =>
        it.type.startsWith("image/")
      );
      if (item) {
        const file = item.getAsFile();
        if (file) handleSourceFile(file);
      }
    });

    // Lightbox events
    $("lightbox-close").addEventListener("click", closeLightbox);
    $("lightbox-modal").addEventListener("click", (e) => {
      if (e.target === $("lightbox-modal")) closeLightbox();
    });
    $("lb-download").addEventListener("click", () => {
      if (!state.lightboxItem) return;
      E.downloadImageFile(
        state.lightboxItem.src,
        `animai-${state.lightboxItem.seed || state.lightboxItem.id}.webp`
      );
    });
    $("lb-remix").addEventListener("click", () => {
      if (state.lightboxItem) reuseItemSettings(state.lightboxItem);
    });
    $("lb-copy").addEventListener("click", async () => {
      const txt = state.lightboxItem?.fullPrompt || state.lightboxItem?.prompt || "";
      if (!txt) return;
      try {
        await navigator.clipboard.writeText(txt);
      } catch {
        // ignore
      }
      showToast(t("toastCopied"));
    });
    $("lb-delete").addEventListener("click", () => {
      const item = state.lightboxItem;
      if (!item) return;
      openConfirm(t("confirmDeleteOneTitle"), t("confirmDeleteOneMsg"), async () => {
        await S.deleteImageRecord(item.id);
        closeLightbox();
        await refreshGallery();
      });
    });

    // Settings modal
    $("btn-settings").addEventListener("click", openSettings);
    $("btn-footer-settings").addEventListener("click", openSettings);
    $("settings-close").addEventListener("click", closeSettings);
    $("settings-modal").addEventListener("click", (e) => {
      if (e.target === $("settings-modal")) closeSettings();
    });
    $("btn-save-settings").addEventListener("click", () => {
      const val = $("horde-key-input").value.trim();
      if (val) {
        S.setPref("hordeKey", val);
      } else {
        S.removePref("hordeKey");
      }
      closeSettings();
      renderRatios();
      showToast(t("toastSettingsSaved"));
    });
    $("btn-clear-key").addEventListener("click", () => {
      S.removePref("hordeKey");
      $("horde-key-input").value = "";
      closeSettings();
      renderRatios();
      showToast(t("toastAnonRestored"));
    });

    // Confirm dialog
    $("confirm-cancel").addEventListener("click", closeConfirm);
    $("confirm-modal").addEventListener("click", (e) => {
      if (e.target === $("confirm-modal")) closeConfirm();
    });
    $("confirm-ok").addEventListener("click", async () => {
      const fn = state.confirmCallback;
      closeConfirm();
      if (typeof fn === "function") await fn();
    });

    // Global keyboard escape
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      if (!$("confirm-modal").classList.contains("hidden")) return closeConfirm();
      if (!$("lightbox-modal").classList.contains("hidden")) return closeLightbox();
      if (!$("settings-modal").classList.contains("hidden")) return closeSettings();
    });
  }

  /* ---------- Init ---------- */

  function init() {
    applyTheme(state.theme);
    $("negative-input").value = P.DEFAULT_NEGATIVE_PROMPT;
    applyLanguage(state.lang);
    bindEvents();
    onPromptChange();
    refreshGallery();
    loadHordeModels();

    // Update Pollinations cooldown note live every second when selected
    state.cooldownTimer = setInterval(() => {
      if (state.engine === "pollinations") {
        updatePollinationsNote();
      }
    }, 1000);
  }

  init();
})();
