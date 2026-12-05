// ==========================================================================
// Componente Interactivo Antes / Después (Fotos y Videos Reales del Taller)
// ==========================================================================

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text == null ? "" : String(text);
  return div.innerHTML;
}

export function initBeforeAfter({ cases = [], buildWaUrl, getSelectedVehicleLabel }) {
  const filtersWrap = document.getElementById("ba-service-filters");
  const thumbsWrap = document.getElementById("ba-thumbs");
  const stage = document.getElementById("ba-stage");
  const beforeImg = document.getElementById("ba-before-img");
  const afterImg = document.getElementById("ba-after-img");
  const beforeLabelEl = document.getElementById("ba-before-label");
  const afterLabelEl = document.getElementById("ba-after-label");
  const rangeInput = document.getElementById("ba-range");
  const handleEl = document.getElementById("ba-handle");
  const titleEl = document.getElementById("ba-case-title");
  const summaryEl = document.getElementById("ba-case-summary");
  const ctaEl = document.getElementById("ba-case-cta");
  const modePhotoBtn = document.getElementById("ba-mode-photo");
  const modeVideoBtn = document.getElementById("ba-mode-video");
  const photoView = document.getElementById("ba-photo-view");
  const videoView = document.getElementById("ba-video-view");
  const videoEl = document.getElementById("ba-video-player");
  const jumpBeforeBtn = document.getElementById("ba-jump-before");
  const jumpAfterBtn = document.getElementById("ba-jump-after");
  const quickBtns = document.querySelectorAll("[data-ba-pos]");

  if (!stage || !cases.length) return;

  let activeCategory = "all";
  let activeCase = cases[0];
  let currentMode = "photo";

  const categories = ["all", ...Array.from(new Set(cases.map((c) => c.service_category)))];

  function setSliderPercent(pct) {
    const clamped = Math.max(0, Math.min(100, Number(pct)));
    stage.style.setProperty("--ba-pos", `${clamped}%`);
    if (rangeInput) rangeInput.value = String(Math.round(clamped));
    if (handleEl) handleEl.setAttribute("aria-valuenow", String(Math.round(clamped)));
  }

  function setMode(mode) {
    currentMode = mode === "video" && activeCase?.video_url ? "video" : "photo";
    const isVideo = currentMode === "video";

    if (modePhotoBtn) modePhotoBtn.setAttribute("aria-pressed", String(!isVideo));
    if (modeVideoBtn) {
      modeVideoBtn.setAttribute("aria-pressed", String(isVideo));
      modeVideoBtn.disabled = !activeCase?.video_url;
    }
    if (photoView) photoView.hidden = isVideo;
    if (videoView) videoView.hidden = !isVideo;

    if (!isVideo && videoEl) {
      videoEl.pause();
    } else if (isVideo && videoEl && activeCase?.video_url) {
      if (videoEl.getAttribute("src") !== activeCase.video_url) {
        videoEl.setAttribute("src", activeCase.video_url);
      }
      videoEl.play().catch(() => {});
    }
  }

  function renderCase(item) {
    if (!item) return;
    activeCase = item;

    if (beforeImg) {
      beforeImg.src = item.before_image_url;
      beforeImg.alt = `${item.title} — ${item.before_label}`;
    }
    if (afterImg) {
      afterImg.src = item.after_image_url;
      afterImg.alt = `${item.title} — ${item.after_label}`;
    }
    if (beforeLabelEl) beforeLabelEl.textContent = item.before_label || "Antes";
    if (afterLabelEl) afterLabelEl.textContent = item.after_label || "Después";
    if (titleEl) titleEl.textContent = item.title;
    if (summaryEl) summaryEl.textContent = item.summary || "";

    if (videoEl) {
      videoEl.pause();
      if (item.video_url) {
        videoEl.setAttribute("src", item.video_url);
      } else {
        videoEl.removeAttribute("src");
      }
    }

    if (ctaEl) {
      const vehLabel =
        typeof getSelectedVehicleLabel === "function" ? getSelectedVehicleLabel() : "";
      const waMsg = vehLabel
        ? `Hola Autolujos Valledupar, vi el Antes/Después de "${item.title}" y quiero ese resultado en mi ${vehLabel}.`
        : `Hola Autolujos Valledupar, vi el Antes/Después de "${item.title}" y quiero cotizarlo para mi vehículo.`;
      ctaEl.href = buildWaUrl(waMsg);
    }

    setMode("photo");
    setSliderPercent(50);
    renderThumbs();
  }

  function renderFilters() {
    if (!filtersWrap) return;
    filtersWrap.innerHTML = categories
      .map((cat) => {
        const label = cat === "all" ? "Todos" : cat;
        return `<button type="button" class="vf-cat-chip" data-ba-cat="${escapeHtml(cat)}" aria-pressed="${
          activeCategory === cat ? "true" : "false"
        }">${escapeHtml(label)}</button>`;
      })
      .join("");

    filtersWrap.querySelectorAll("[data-ba-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeCategory = btn.dataset.baCat || "all";
        const filtered = getFilteredCases();
        if (!filtered.some((c) => c.id === activeCase.id)) {
          activeCase = filtered[0] || cases[0];
        }
        renderFilters();
        renderCase(activeCase);
      });
    });
  }

  function getFilteredCases() {
    return activeCategory === "all"
      ? cases
      : cases.filter((c) => c.service_category === activeCategory);
  }

  function renderThumbs() {
    if (!thumbsWrap) return;
    const filtered = getFilteredCases();
    thumbsWrap.innerHTML = filtered
      .map((item) => {
        const isCurrent = item.id === activeCase.id;
        return `
          <button
            type="button"
            class="ba-thumb-btn${isCurrent ? " is-active" : ""}"
            data-ba-id="${escapeHtml(item.id)}"
            aria-pressed="${isCurrent ? "true" : "false"}"
          >
            <img src="${escapeHtml(item.after_image_url)}" alt="${escapeHtml(item.title)}" loading="lazy">
            <span>
              <strong>${escapeHtml(item.vehicle_make)} ${escapeHtml(item.vehicle_model)}</strong>
              <small>${escapeHtml(item.service_category)}</small>
            </span>
          </button>
        `;
      })
      .join("");

    thumbsWrap.querySelectorAll("[data-ba-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const chosen = cases.find((c) => c.id === btn.dataset.baId);
        if (chosen) renderCase(chosen);
      });
    });
  }

  // Pointer drag en escenario
  let dragging = false;

  const updateFromClientX = (clientX) => {
    const rect = stage.getBoundingClientRect();
    if (!rect.width) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSliderPercent(pct);
  };

  stage.addEventListener("pointerdown", (e) => {
    if (e.target.closest("button") && e.target !== handleEl) return;
    dragging = true;
    stage.setPointerCapture?.(e.pointerId);
    updateFromClientX(e.clientX);
  });

  stage.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    updateFromClientX(e.clientX);
  });

  const stopDrag = (e) => {
    if (!dragging) return;
    dragging = false;
    try {
      stage.releasePointerCapture?.(e.pointerId);
    } catch {
      // Ignorar
    }
  };
  stage.addEventListener("pointerup", stopDrag);
  stage.addEventListener("pointercancel", stopDrag);

  rangeInput?.addEventListener("input", () => {
    setSliderPercent(rangeInput.value);
  });

  quickBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      setSliderPercent(btn.dataset.baPos || "50");
    });
  });

  modePhotoBtn?.addEventListener("click", () => setMode("photo"));
  modeVideoBtn?.addEventListener("click", () => setMode("video"));

  jumpBeforeBtn?.addEventListener("click", () => {
    if (!videoEl || !activeCase) return;
    videoEl.currentTime = activeCase.before_time_sec || 0;
    videoEl.play().catch(() => {});
  });

  jumpAfterBtn?.addEventListener("click", () => {
    if (!videoEl || !activeCase) return;
    videoEl.currentTime = activeCase.after_time_sec || 5;
    videoEl.play().catch(() => {});
  });

  renderFilters();
  renderCase(activeCase);

  return {
    refreshCta: () => renderCase(activeCase),
  };
}
