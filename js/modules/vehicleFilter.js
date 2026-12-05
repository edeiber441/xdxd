// ==========================================================================
// Filtro Avanzado por Marca, Modelo y Año + Catálogo Dinámico (Sin precios)
// ==========================================================================

const PRIORITY_MAKES = ["Toyota", "Chevrolet", "Mazda", "Kia", "Renault", "Ford"];
const STORAGE_KEY = "autolujos_vehicle_v1";

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text == null ? "" : String(text);
  return div.innerHTML;
}

export function initVehicleFilter({
  bundle,
  buildWaUrl,
  onVehicleChange,
  onAddServiceToQuoter,
}) {
  const priorityBar = document.getElementById("vf-priority-makes");
  const makeSelect = document.getElementById("vf-make");
  const modelSelect = document.getElementById("vf-model");
  const yearSelect = document.getElementById("vf-year");
  const resetBtn = document.getElementById("vf-reset");
  const activeBanner = document.getElementById("vf-active-banner");
  const catChipsWrap = document.getElementById("vf-category-chips");
  const searchInput = document.getElementById("vf-search");
  const resultsCount = document.getElementById("vf-results-count");
  const grid = document.getElementById("dynamic-catalog-grid");

  if (!grid || !makeSelect || !modelSelect || !yearSelect) {
    return { setState: () => {}, getSelectedVehicle: () => null };
  }

  const vehicles = bundle.vehicles || [];
  const products = bundle.products || [];
  const categories = bundle.categories || [];
  const compatibility = bundle.compatibility || [];

  // Indexar compatibilidad por product_id
  const compatByProduct = new Map();
  compatibility.forEach((row) => {
    if (!compatByProduct.has(row.product_id)) {
      compatByProduct.set(row.product_id, []);
    }
    compatByProduct.get(row.product_id).push(row);
  });

  const state = {
    make: "",
    modelId: "",
    year: "",
    category: "all",
    search: "",
  };

  // Cargar estado inicial desde URL o localStorage
  const params = new URLSearchParams(window.location.search);
  const urlMarca = params.get("marca") || "";
  const urlModelo = params.get("modelo") || "";
  const urlAnio = params.get("anio") || "";
  const urlCat = params.get("cat") || "";

  if (urlMarca || urlModelo || urlCat) {
    state.make = urlMarca;
    if (urlModelo) {
      const matched = vehicles.find(
        (v) =>
          v.make.toLowerCase() === urlMarca.toLowerCase() &&
          v.model.toLowerCase() === urlModelo.toLowerCase()
      );
      if (matched) state.modelId = matched.id;
    }
    state.year = urlAnio;
    if (urlCat) state.category = urlCat;
  } else {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
      if (saved && typeof saved === "object") {
        state.make = saved.make || "";
        state.modelId = saved.modelId || "";
        state.year = saved.year || "";
      }
    } catch {
      // Ignorar storage bloqueado
    }
  }

  const allMakes = Array.from(new Set(vehicles.map((v) => v.make))).sort((a, b) => {
    const ia = PRIORITY_MAKES.indexOf(a);
    const ib = PRIORITY_MAKES.indexOf(b);
    if (ia !== -1 && ib !== -1) return ia - ib;
    if (ia !== -1) return -1;
    if (ib !== -1) return 1;
    return a.localeCompare(b, "es");
  });

  function getSelectedVehicle() {
    if (!state.modelId) return null;
    return vehicles.find((v) => v.id === state.modelId) || null;
  }

  function persistState() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ make: state.make, modelId: state.modelId, year: state.year })
      );
    } catch {
      // Ignorar
    }

    const v = getSelectedVehicle();
    const nextParams = new URLSearchParams(window.location.search);
    if (state.make) nextParams.set("marca", state.make);
    else nextParams.delete("marca");
    if (v) nextParams.set("modelo", v.model);
    else nextParams.delete("modelo");
    if (state.year) nextParams.set("anio", state.year);
    else nextParams.delete("anio");
    if (state.category && state.category !== "all") nextParams.set("cat", state.category);
    else nextParams.delete("cat");

    const qs = nextParams.toString();
    const newUrl = `${window.location.pathname}${qs ? `?${qs}` : ""}${window.location.hash}`;
    window.history.replaceState({}, "", newUrl);
  }

  function renderPriorityMakes() {
    if (!priorityBar) return;
    priorityBar.innerHTML = [
      `<button type="button" class="vf-make-pill" data-make-pill="" aria-pressed="${!state.make ? "true" : "false"}">Todas las marcas</button>`,
      ...PRIORITY_MAKES.map(
        (m) =>
          `<button type="button" class="vf-make-pill" data-make-pill="${escapeHtml(m)}" aria-pressed="${
            state.make === m ? "true" : "false"
          }">${escapeHtml(m)}</button>`
      ),
    ].join("");

    priorityBar.querySelectorAll("[data-make-pill]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextMake = btn.dataset.makePill || "";
        state.make = nextMake;
        state.modelId = "";
        state.year = "";
        syncControlsAndRender();
      });
    });
  }

  function renderMakeOptions() {
    makeSelect.innerHTML =
      `<option value="">Todas las marcas</option>` +
      allMakes
        .map(
          (m) =>
            `<option value="${escapeHtml(m)}"${state.make === m ? " selected" : ""}>${escapeHtml(m)}</option>`
        )
        .join("");
  }

  function renderModelOptions() {
    const models = state.make
      ? vehicles.filter((v) => v.make === state.make)
      : [];

    if (!state.make) {
      modelSelect.innerHTML = `<option value="">Primero elige marca</option>`;
      modelSelect.disabled = true;
      state.modelId = "";
      return;
    }

    modelSelect.disabled = false;
    modelSelect.innerHTML =
      `<option value="">Todos los modelos ${escapeHtml(state.make)}</option>` +
      models
        .map((v) => {
          const yearTag = `${v.year_from}–${v.year_to}`;
          return `<option value="${escapeHtml(v.id)}"${state.modelId === v.id ? " selected" : ""}>${escapeHtml(
            v.model
          )} (${yearTag})</option>`;
        })
        .join("");
  }

  function renderYearOptions() {
    const v = getSelectedVehicle();
    if (!v) {
      yearSelect.innerHTML = `<option value="">Cualquier año</option>`;
      yearSelect.disabled = true;
      state.year = "";
      return;
    }

    yearSelect.disabled = false;
    const years = [];
    for (let y = v.year_to; y >= v.year_from; y -= 1) {
      years.push(y);
    }

    if (state.year && (Number(state.year) < v.year_from || Number(state.year) > v.year_to)) {
      state.year = "";
    }

    yearSelect.innerHTML =
      `<option value="">Cualquier año (${v.year_from}–${v.year_to})</option>` +
      years
        .map(
          (y) =>
            `<option value="${y}"${String(state.year) === String(y) ? " selected" : ""}>${y}</option>`
        )
        .join("");
  }

  function renderCategoryChips() {
    if (!catChipsWrap) return;
    catChipsWrap.innerHTML = [
      `<button type="button" class="vf-cat-chip" data-vf-cat="all" aria-pressed="${state.category === "all" ? "true" : "false"}">Todos</button>`,
      ...categories.map(
        (c) =>
          `<button type="button" class="vf-cat-chip" data-vf-cat="${escapeHtml(c.slug)}" aria-pressed="${
            state.category === c.slug ? "true" : "false"
          }">${escapeHtml(c.name)}</button>`
      ),
    ].join("");

    catChipsWrap.querySelectorAll("[data-vf-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.category = btn.dataset.vfCat || "all";
        renderCategoryChips();
        renderProducts();
        persistState();
      });
    });
  }

  function evaluateCompatibility(product, selectedVehicle, selectedYearNum) {
    if (!selectedVehicle && !state.make) {
      return { compatible: true, tier: "all", note: "" };
    }

    const links = compatByProduct.get(product.id) || [];

    // Si eligió modelo específico
    if (selectedVehicle) {
      const exactLink = links.find((link) => {
        if (link.vehicle_id !== selectedVehicle.id) return false;
        if (!selectedYearNum) return true;
        const from = link.year_from ?? selectedVehicle.year_from;
        const to = link.year_to ?? selectedVehicle.year_to;
        return selectedYearNum >= from && selectedYearNum <= to;
      });

      if (exactLink) {
        return {
          compatible: true,
          tier: "exact",
          note: exactLink.fitment_notes || `Compatible con ${selectedVehicle.make} ${selectedVehicle.model}`,
        };
      }

      // LED filtrado por conector del vehículo si aplica
      if (product.category_slug === "luces-led" && selectedVehicle.led_socket_type) {
        const filaments = product.specs?.filaments || ["1f", "2f"];
        if (filaments.includes(selectedVehicle.led_socket_type)) {
          return {
            compatible: true,
            tier: "exact",
            note: `Conector ${selectedVehicle.led_socket_type === "2f" ? "2 Filamentos (H4/H13)" : "1 Filamento"} compatible`,
          };
        }
        return { compatible: false, tier: "none", note: "" };
      }

      // Universal por carrocería
      if (product.is_universal) {
        const bodyTypes = product.compatible_body_types || [];
        if (!bodyTypes.length || bodyTypes.includes(selectedVehicle.body_type)) {
          return {
            compatible: true,
            tier: "universal",
            note: `Disponible a medida para ${selectedVehicle.body_type}`,
          };
        }
      }

      return { compatible: false, tier: "none", note: "" };
    }

    // Solo eligió marca (sin modelo)
    const makeVehicleIds = new Set(vehicles.filter((v) => v.make === state.make).map((v) => v.id));
    const brandExact = links.find((l) => makeVehicleIds.has(l.vehicle_id));
    if (brandExact) {
      return {
        compatible: true,
        tier: "exact",
        note: brandExact.fitment_notes || `Línea compatible con ${state.make}`,
      };
    }

    if (product.is_universal) {
      return {
        compatible: true,
        tier: "universal",
        note: `Compatible con vehículos ${state.make}`,
      };
    }

    return { compatible: false, tier: "none", note: "" };
  }

  function formatSpecsChips(product) {
    const specs = product.specs || {};
    const chips = [];
    if (specs.lumens) chips.push(`${Number(specs.lumens).toLocaleString("es-CO")} lm`);
    if (specs.canbus) chips.push("CANBUS ✓");
    if (specs.pcd) chips.push(`PCD ${specs.pcd}`);
    if (specs.sizes) chips.push(specs.sizes);
    if (specs.material) chips.push(specs.material);
    if (specs.tech && !specs.canbus) chips.push(specs.tech);
    if (specs.warranty) chips.push(specs.warranty);
    if (specs.connectivity) chips.push(specs.connectivity);
    return chips.slice(0, 3);
  }

  function renderActiveBanner(selectedVehicle, exactCount, totalCount) {
    if (!activeBanner) return;
    if (!state.make && !selectedVehicle) {
      activeBanner.hidden = true;
      activeBanner.innerHTML = "";
      return;
    }

    const vehicleLabel = selectedVehicle
      ? `${selectedVehicle.make} ${selectedVehicle.model}${state.year ? ` ${state.year}` : ""}`
      : state.make;

    const metaParts = [];
    if (selectedVehicle?.body_type) metaParts.push(selectedVehicle.body_type);
    if (selectedVehicle?.bolt_pattern) metaParts.push(`Apernadura ${selectedVehicle.bolt_pattern}`);
    if (selectedVehicle?.default_tire_size) metaParts.push(`Llanta ref. ${selectedVehicle.default_tire_size}`);

    activeBanner.hidden = false;
    activeBanner.innerHTML = `
      <div class="vf-banner-main">
        <span class="vf-banner-dot" aria-hidden="true"></span>
        <div>
          <strong>Mostrando ${totalCount} opciones para ${escapeHtml(vehicleLabel)}</strong>
          ${
            metaParts.length
              ? `<span class="vf-banner-meta">${escapeHtml(metaParts.join(" · "))} · ${exactCount} ajuste exacto</span>`
              : `<span class="vf-banner-meta">${exactCount} con ajuste específico de marca</span>`
          }
        </div>
      </div>
      <a class="btn btn-ghost-accent btn-sm" href="#cotizador">Ir al cotizador</a>
    `;
  }

  function renderProducts() {
    const selectedVehicle = getSelectedVehicle();
    const selectedYearNum = state.year ? Number(state.year) : null;
    const query = state.search.trim().toLowerCase();

    const evaluated = [];
    products.forEach((product) => {
      if (state.category !== "all" && product.category_slug !== state.category) return;

      if (query) {
        const hay = `${product.name} ${product.brand} ${product.subcategory} ${product.short_description} ${product.sku}`.toLowerCase();
        if (!hay.includes(query)) return;
      }

      const match = evaluateCompatibility(product, selectedVehicle, selectedYearNum);
      if (!match.compatible) return;

      evaluated.push({ product, ...match });
    });

    evaluated.sort((a, b) => {
      const rank = { exact: 0, universal: 1, all: 2 };
      const ra = rank[a.tier] ?? 2;
      const rb = rank[b.tier] ?? 2;
      if (ra !== rb) return ra - rb;
      if (a.product.is_featured !== b.product.is_featured) {
        return a.product.is_featured ? -1 : 1;
      }
      return (a.product.sort_order ?? 0) - (b.product.sort_order ?? 0);
    });

    const exactCount = evaluated.filter((x) => x.tier === "exact").length;
    renderActiveBanner(selectedVehicle, exactCount, evaluated.length);

    if (resultsCount) {
      resultsCount.textContent = `${evaluated.length} ${evaluated.length === 1 ? "producto" : "productos"}`;
    }

    if (!evaluated.length) {
      const vehicleDesc = selectedVehicle
        ? `${selectedVehicle.make} ${selectedVehicle.model}${state.year ? ` ${state.year}` : ""}`
        : state.make || "tu vehículo";
      const waEmpty = buildWaUrl(
        `Hola Autolujos Valledupar, busco opciones para ${vehicleDesc}${state.search ? ` (${state.search})` : ""}. ¿Qué tienen disponible?`
      );
      grid.innerHTML = `
        <div class="vf-empty-state">
          <h3>No encontramos coincidencias exactas con este filtro</h3>
          <p>Escríbenos directamente por WhatsApp y te confirmamos disponibilidad inmediata en taller para <strong>${escapeHtml(vehicleDesc)}</strong>.</p>
          <div class="vf-empty-actions">
            <a class="btn btn-primary btn-sm" href="${waEmpty}" target="_blank" rel="noopener noreferrer">Consultar por WhatsApp</a>
            <button type="button" class="btn btn-outline btn-sm" id="vf-empty-reset">Ver todo el catálogo</button>
          </div>
        </div>
      `;
      document.getElementById("vf-empty-reset")?.addEventListener("click", resetAll);
      return;
    }

    const vehicleLabelForWa = selectedVehicle
      ? `${selectedVehicle.make} ${selectedVehicle.model}${state.year ? ` ${state.year}` : ""}`
      : state.make || "mi vehículo";

    const catMap = new Map(categories.map((c) => [c.slug, c.name]));

    grid.innerHTML = evaluated
      .map(({ product, tier, note }) => {
        const waMsg = `Hola Autolujos Valledupar, quiero cotizar "${product.name}" para ${vehicleLabelForWa}.`;
        const specsChips = formatSpecsChips(product);
        const catName = catMap.get(product.category_slug) || product.category_slug;
        const isLightStage = product.category_slug === "timones-gr";

        return `
          <article class="catalog-card">
            <div class="catalog-media ${isLightStage ? "is-studio-light" : ""}">
              ${
                tier === "exact"
                  ? `<span class="compat-badge is-exact">✓ Ajuste exacto</span>`
                  : tier === "universal"
                    ? `<span class="compat-badge is-universal">✓ A medida</span>`
                    : product.badge
                      ? `<span class="compat-badge">${escapeHtml(product.badge)}</span>`
                      : ""
              }
              <img src="${escapeHtml(product.image_url)}" alt="${escapeHtml(product.name)}" loading="lazy">
            </div>
            <div class="catalog-body">
              <div class="catalog-kicker">${escapeHtml(catName)} · ${escapeHtml(product.brand)}</div>
              <h3 class="catalog-title">${escapeHtml(product.name)}</h3>
              <p class="catalog-desc">${escapeHtml(product.short_description)}</p>
              ${note ? `<div class="catalog-fitment-note">${escapeHtml(note)}</div>` : ""}
              ${
                specsChips.length
                  ? `<div class="catalog-specs">${specsChips
                      .map((s) => `<span class="catalog-spec-chip">${escapeHtml(s)}</span>`)
                      .join("")}</div>`
                  : ""
              }
              <div class="catalog-actions">
                <a
                  class="btn btn-primary btn-sm"
                  href="${buildWaUrl(waMsg)}"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Cotizar
                </a>
                <button
                  type="button"
                  class="btn btn-outline btn-sm"
                  data-add-quoter-cat="${escapeHtml(product.category_slug)}"
                >
                  + Al cotizador
                </button>
              </div>
            </div>
          </article>
        `;
      })
      .join("");

    grid.querySelectorAll("[data-add-quoter-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const slug = btn.dataset.addQuoterCat;
        if (typeof onAddServiceToQuoter === "function") {
          onAddServiceToQuoter(slug, selectedVehicle, state.year);
        }
      });
    });
  }

  function resetAll() {
    state.make = "";
    state.modelId = "";
    state.year = "";
    state.category = "all";
    state.search = "";
    if (searchInput) searchInput.value = "";
    syncControlsAndRender();
  }

  function syncControlsAndRender() {
    renderPriorityMakes();
    renderMakeOptions();
    renderModelOptions();
    renderYearOptions();
    renderCategoryChips();
    renderProducts();
    persistState();

    const selectedVehicle = getSelectedVehicle();
    if (typeof onVehicleChange === "function") {
      onVehicleChange(selectedVehicle, state.make, state.year);
    }
  }

  makeSelect.addEventListener("change", () => {
    state.make = makeSelect.value;
    state.modelId = "";
    state.year = "";
    syncControlsAndRender();
  });

  modelSelect.addEventListener("change", () => {
    state.modelId = modelSelect.value;
    state.year = "";
    syncControlsAndRender();
  });

  yearSelect.addEventListener("change", () => {
    state.year = yearSelect.value;
    syncControlsAndRender();
  });

  searchInput?.addEventListener("input", () => {
    state.search = searchInput.value;
    renderProducts();
  });

  resetBtn?.addEventListener("click", resetAll);

  syncControlsAndRender();

  return {
    getSelectedVehicle,
    resetAll,
  };
}
