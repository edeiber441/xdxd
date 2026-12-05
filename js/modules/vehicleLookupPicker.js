import { normalizeText } from "../services/vehicleCatalogApi.js";

function esc(v) {
  const d = document.createElement("div");
  d.textContent = v == null ? "" : String(v);
  return d.innerHTML;
}

let uidCounter = 0;

export function mountVehicleLookupPicker(container, options = {}) {
  if (!container) return { destroy: () => {} };

  const {
    directory,
    mode = "multi", // "multi" | "single"
    yearMode = "range", // "range" | "single"
    initialMake = "",
    initialModel = "",
    initialYearFrom = 2018,
    initialYearTo = 2027,
    initialYear = 2024,
    onSelect = null,
    onAdd = null,
  } = options;

  const uid = `vlp-${++uidCounter}`;
  const isMulti = mode === "multi";
  const isSingleYear = yearMode === "single";

  let selectedEntry = initialMake && initialModel ? directory.findExact(initialMake, initialModel) : null;
  let activeDropdown = null; // "make" | "model" | null
  let highlightedIndex = -1;
  let currentOptions = [];
  let nhtsaFetchingMake = "";
  let destroyed = false;

  container.innerHTML = `
    <div class="vlp-wrap" id="${uid}">
      <div class="admin-grid-2">
        <div class="field-group">
          <label class="field-label" for="${uid}-make">Marca *</label>
          <input
            id="${uid}-make"
            class="field-input"
            type="text"
            autocomplete="off"
            role="combobox"
            aria-expanded="false"
            aria-autocomplete="list"
            aria-controls="${uid}-make-listbox"
            placeholder="Ej. Toyota, Hyundai..."
            value="${esc(initialMake)}"
          >
        </div>

        <div class="field-group">
          <label class="field-label" for="${uid}-model">Modelo *</label>
          <input
            id="${uid}-model"
            class="field-input"
            type="text"
            autocomplete="off"
            role="combobox"
            aria-expanded="false"
            aria-autocomplete="list"
            aria-controls="${uid}-model-listbox"
            placeholder="Ej. Tucson, Prado, CX-5..."
            value="${esc(initialModel)}"
          >
        </div>

        ${
          isSingleYear
            ? `
          <div class="field-group">
            <label class="field-label" for="${uid}-year">Año</label>
            <input id="${uid}-year" class="field-input" type="number" min="1980" max="2030" value="${esc(initialYear)}">
          </div>
        `
            : `
          <div class="field-group">
            <label class="field-label" for="${uid}-yfrom">Año desde *</label>
            <input id="${uid}-yfrom" class="field-input" type="number" min="1980" max="2030" value="${esc(initialYearFrom)}">
          </div>
          <div class="field-group">
            <label class="field-label" for="${uid}-yto">Año hasta *</label>
            <input id="${uid}-yto" class="field-input" type="number" min="1980" max="2030" value="${esc(initialYearTo)}">
          </div>
        `
        }
      </div>

      ${
        isMulti
          ? `
        <div class="vlp-add-row">
          <span id="${uid}-hint" class="vlp-hint"></span>
          <button type="button" id="${uid}-add-btn" class="btn btn-outline btn-sm">+ Agregar vehículo</button>
        </div>
      `
          : `<span id="${uid}-hint" class="vlp-hint"></span>`
      }
    </div>
  `;

  const makeInput = document.getElementById(`${uid}-make`);
  const modelInput = document.getElementById(`${uid}-model`);
  const yearFromInput = document.getElementById(`${uid}-yfrom`);
  const yearToInput = document.getElementById(`${uid}-yto`);
  const singleYearInput = document.getElementById(`${uid}-year`);
  const addBtn = document.getElementById(`${uid}-add-btn`);
  const hintEl = document.getElementById(`${uid}-hint`);

  const portalHost = container.closest("dialog") || document.body;
  const makeDropdown = document.createElement("div");
  makeDropdown.id = `${uid}-make-listbox`;
  makeDropdown.className = "vlp-dropdown";
  makeDropdown.setAttribute("role", "listbox");
  makeDropdown.hidden = true;

  const modelDropdown = document.createElement("div");
  modelDropdown.id = `${uid}-model-listbox`;
  modelDropdown.className = "vlp-dropdown";
  modelDropdown.setAttribute("role", "listbox");
  modelDropdown.hidden = true;

  portalHost.appendChild(makeDropdown);
  portalHost.appendChild(modelDropdown);

  function setHint(text) {
    if (!hintEl) return;
    hintEl.textContent = text || "";
  }

  function flashAutofill(el) {
    if (!el) return;
    el.classList.remove("is-autofilled");
    void el.offsetWidth;
    el.classList.add("is-autofilled");
    setTimeout(() => el.classList.remove("is-autofilled"), 700);
  }

  function positionDropdown(type) {
    const input = type === "make" ? makeInput : modelInput;
    const dropdown = type === "make" ? makeDropdown : modelDropdown;
    if (!input || !dropdown || dropdown.hidden) return;

    const rect = input.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom;
    const spaceAbove = rect.top;
    const preferTop = spaceBelow < 200 && spaceAbove > spaceBelow;
    const maxHeight = Math.max(140, Math.min(250, (preferTop ? spaceAbove : spaceBelow) - 12));

    dropdown.style.left = `${Math.max(8, rect.left)}px`;
    dropdown.style.width = `${Math.max(220, Math.min(rect.width + 24, window.innerWidth - 16))}px`;
    dropdown.style.maxHeight = `${maxHeight}px`;

    if (preferTop) {
      dropdown.style.top = "auto";
      dropdown.style.bottom = `${window.innerHeight - rect.top + 4}px`;
    } else {
      dropdown.style.bottom = "auto";
      dropdown.style.top = `${rect.bottom + 4}px`;
    }
  }

  function closeDropdowns() {
    activeDropdown = null;
    highlightedIndex = -1;
    makeDropdown.hidden = true;
    modelDropdown.hidden = true;
    makeInput?.setAttribute("aria-expanded", "false");
    modelInput?.setAttribute("aria-expanded", "false");
  }

  function renderMakeDropdown() {
    const q = makeInput.value.trim();
    const makes = directory.searchMakes(q, 24);
    currentOptions = makes.map((m) => ({ type: "make", value: m.make, count: m.count }));

    if (q && !makes.some((m) => normalizeText(m.make) === normalizeText(q))) {
      currentOptions.push({ type: "custom-make", value: q });
    }

    if (!currentOptions.length) {
      makeDropdown.innerHTML = `<div class="vlp-empty">Sin marcas coincidentes</div>`;
    } else {
      makeDropdown.innerHTML = currentOptions
        .map((opt, idx) => {
          const isActive = idx === highlightedIndex ? " is-active" : "";
          if (opt.type === "custom-make") {
            return `<button type="button" class="vlp-option${isActive}" role="option" data-vlp-idx="${idx}"><span>+ Usar "${esc(opt.value)}"</span><span class="vlp-opt-meta">Nueva</span></button>`;
          }
          return `<button type="button" class="vlp-option${isActive}" role="option" data-vlp-idx="${idx}"><span>${esc(opt.value)}</span><span class="vlp-opt-meta">${opt.count} modelos</span></button>`;
        })
        .join("");
    }

    makeDropdown.querySelectorAll("[data-vlp-idx]").forEach((btn) => {
      btn.addEventListener("mousedown", (e) => {
        e.preventDefault();
        selectOption(Number(btn.dataset.vlpIdx));
      });
    });

    makeDropdown.hidden = false;
    modelDropdown.hidden = true;
    activeDropdown = "make";
    makeInput.setAttribute("aria-expanded", "true");
    modelInput.setAttribute("aria-expanded", "false");
    positionDropdown("make");
  }

  function renderModelDropdown() {
    const q = modelInput.value.trim();
    const makeFilter = makeInput.value.trim();
    const models = directory.searchModels({ query: q, make: makeFilter, limit: 36 });

    currentOptions = models.map((entry) => ({ type: "model", entry }));

    if (q && !models.some((m) => normalizeText(m.model) === normalizeText(q))) {
      currentOptions.push({ type: "custom-model", make: makeFilter, model: q });
    }

    const loadingRow =
      nhtsaFetchingMake && normalizeText(nhtsaFetchingMake) === normalizeText(makeFilter)
        ? `<div class="vlp-empty">Consultando modelos en línea...</div>`
        : "";

    if (!currentOptions.length) {
      modelDropdown.innerHTML = loadingRow || `<div class="vlp-empty">Escribe el modelo (ej. Prado, Tucson, CX-5...)</div>`;
    } else {
      modelDropdown.innerHTML =
        loadingRow +
        currentOptions
          .map((opt, idx) => {
            const isActive = idx === highlightedIndex ? " is-active" : "";
            if (opt.type === "custom-model") {
              return `<button type="button" class="vlp-option${isActive}" role="option" data-vlp-idx="${idx}"><span>+ Usar "${esc(opt.model)}"${opt.make ? ` (${esc(opt.make)})` : ""}</span><span class="vlp-opt-meta">Nuevo</span></button>`;
            }
            const e = opt.entry;
            return `
              <button type="button" class="vlp-option${isActive}" role="option" data-vlp-idx="${idx}">
                <span><strong>${esc(e.make)}</strong> ${esc(e.model)}</span>
                <span class="vlp-opt-meta">${e.year_from}–${e.year_to} · ${esc(e.body_type)}</span>
              </button>
            `;
          })
          .join("");
    }

    modelDropdown.querySelectorAll("[data-vlp-idx]").forEach((btn) => {
      btn.addEventListener("mousedown", (e) => {
        e.preventDefault();
        selectOption(Number(btn.dataset.vlpIdx));
      });
    });

    modelDropdown.hidden = false;
    makeDropdown.hidden = true;
    activeDropdown = "model";
    modelInput.setAttribute("aria-expanded", "true");
    makeInput.setAttribute("aria-expanded", "false");
    positionDropdown("model");
  }

  async function triggerNhtsaLookup(makeName) {
    const clean = String(makeName || "").trim();
    if (!clean) return;
    nhtsaFetchingMake = clean;
    if (activeDropdown === "model") renderModelDropdown();

    const res = await directory.fetchNhtsaModelsForMake(clean);
    if (destroyed) return;
    nhtsaFetchingMake = "";

    if (res?.added > 0) {
      setHint(`+${res.added} modelos adicionales cargados para ${clean}.`);
    }
    if (activeDropdown === "model") renderModelDropdown();
  }

  function applySelectedEntry(entry, { fromModel = true } = {}) {
    selectedEntry = entry;
    const prevMake = makeInput.value.trim();
    makeInput.value = entry.make;
    modelInput.value = entry.model;

    if (fromModel && normalizeText(prevMake) !== normalizeText(entry.make)) {
      flashAutofill(makeInput);
      setHint(`Marca autocompletada: ${entry.make}`);
    } else {
      setHint("");
    }

    if (isSingleYear) {
      if (singleYearInput) {
        singleYearInput.value = String(Math.min(entry.year_to, new Date().getFullYear()));
        flashAutofill(singleYearInput);
      }
    } else {
      if (yearFromInput) {
        yearFromInput.value = String(entry.year_from);
        flashAutofill(yearFromInput);
      }
      if (yearToInput) {
        yearToInput.value = String(entry.year_to);
        flashAutofill(yearToInput);
      }
    }

    if (typeof onSelect === "function") onSelect(entry);
  }

  function selectOption(idx) {
    const opt = currentOptions[idx];
    if (!opt) return;

    if (opt.type === "make" || opt.type === "custom-make") {
      const nextMake = opt.value;
      const makeChanged = normalizeText(makeInput.value) !== normalizeText(nextMake);
      makeInput.value = nextMake;
      if (makeChanged && selectedEntry && normalizeText(selectedEntry.make) !== normalizeText(nextMake)) {
        selectedEntry = null;
        modelInput.value = "";
      }
      closeDropdowns();
      modelInput.focus();
      highlightedIndex = -1;
      renderModelDropdown();
      triggerNhtsaLookup(nextMake);
      return;
    }

    if (opt.type === "model") {
      applySelectedEntry(opt.entry, { fromModel: true });
      closeDropdowns();
      return;
    }

    if (opt.type === "custom-model") {
      const makeVal = opt.make || makeInput.value.trim();
      if (!makeVal) {
        setHint("Escribe también la marca para este modelo.");
        closeDropdowns();
        makeInput.focus();
        return;
      }
      const custom = directory.buildCustomVehicle({
        make: makeVal,
        model: opt.model,
        year_from: isSingleYear ? singleYearInput?.value : yearFromInput?.value,
        year_to: isSingleYear ? singleYearInput?.value : yearToInput?.value,
      });
      applySelectedEntry(custom, { fromModel: true });
      closeDropdowns();
    }
  }

  function handleKeydown(e, type) {
    if (e.key === "Escape") {
      closeDropdowns();
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (activeDropdown !== type) {
        highlightedIndex = 0;
        if (type === "make") renderMakeDropdown();
        else renderModelDropdown();
        return;
      }
      if (currentOptions.length) {
        highlightedIndex = (highlightedIndex + 1) % currentOptions.length;
        if (type === "make") renderMakeDropdown();
        else renderModelDropdown();
      }
      return;
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (activeDropdown === type && currentOptions.length) {
        highlightedIndex = (highlightedIndex - 1 + currentOptions.length) % currentOptions.length;
        if (type === "make") renderMakeDropdown();
        else renderModelDropdown();
      }
      return;
    }
    if (e.key === "Enter" && activeDropdown === type && highlightedIndex >= 0) {
      e.preventDefault();
      selectOption(highlightedIndex);
    }
  }

  makeInput?.addEventListener("focus", () => {
    highlightedIndex = -1;
    renderMakeDropdown();
  });
  makeInput?.addEventListener("input", () => {
    highlightedIndex = -1;
    selectedEntry = null;
    renderMakeDropdown();
  });
  makeInput?.addEventListener("keydown", (e) => handleKeydown(e, "make"));

  modelInput?.addEventListener("focus", () => {
    highlightedIndex = -1;
    renderModelDropdown();
  });
  modelInput?.addEventListener("input", () => {
    highlightedIndex = -1;
    selectedEntry = null;
    renderModelDropdown();
  });
  modelInput?.addEventListener("keydown", (e) => handleKeydown(e, "model"));

  addBtn?.addEventListener("click", () => {
    const makeVal = makeInput.value.trim();
    const modelVal = modelInput.value.trim();
    if (!makeVal || !modelVal) {
      setHint("Selecciona marca y modelo.");
      if (!modelVal) modelInput.focus();
      else makeInput.focus();
      return;
    }

    const yf = Number(yearFromInput?.value || 2018);
    const yt = Number(yearToInput?.value || 2027);
    if (yf > yt) {
      setHint("El año desde no puede ser mayor al año hasta.");
      return;
    }

    let entry =
      selectedEntry &&
      normalizeText(selectedEntry.make) === normalizeText(makeVal) &&
      normalizeText(selectedEntry.model) === normalizeText(modelVal)
        ? selectedEntry
        : directory.findExact(makeVal, modelVal);

    if (!entry) {
      entry = directory.buildCustomVehicle({
        make: makeVal,
        model: modelVal,
        year_from: yf,
        year_to: yt,
      });
    }

    if (typeof onAdd === "function") {
      onAdd({
        ...entry,
        year_from: yf,
        year_to: yt,
        fitment_notes: "Compatible verificado en taller",
      });
    }

    selectedEntry = null;
    modelInput.value = "";
    modelInput.focus();
    setHint(`Agregado: ${entry.make} ${entry.model} (${yf}–${yt})`);
  });

  const handleReposition = () => {
    if (activeDropdown) positionDropdown(activeDropdown);
  };
  const handleOutsideClick = (e) => {
    if (
      !container.contains(e.target) &&
      !makeDropdown.contains(e.target) &&
      !modelDropdown.contains(e.target)
    ) {
      closeDropdowns();
    }
  };

  const modalBody = container.closest(".admin-modal-body");
  modalBody?.addEventListener("scroll", handleReposition, { passive: true });
  window.addEventListener("scroll", handleReposition, { passive: true });
  window.addEventListener("resize", handleReposition, { passive: true });
  document.addEventListener("mousedown", handleOutsideClick);

  return {
    getValues() {
      return {
        make: makeInput?.value.trim() || "",
        model: modelInput?.value.trim() || "",
        yearFrom: yearFromInput ? Number(yearFromInput.value) : null,
        yearTo: yearToInput ? Number(yearToInput.value) : null,
        year: singleYearInput ? Number(singleYearInput.value) : null,
        entry: selectedEntry,
      };
    },
    destroy() {
      destroyed = true;
      modalBody?.removeEventListener("scroll", handleReposition);
      window.removeEventListener("scroll", handleReposition);
      window.removeEventListener("resize", handleReposition);
      document.removeEventListener("mousedown", handleOutsideClick);
      makeDropdown.remove();
      modelDropdown.remove();
    },
  };
}
