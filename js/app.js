/* ==========================================================================
   AUTOLUJOS VALLEDUPAR — Interactividad de Landing Page (Fase 2 Modular)
   ========================================================================== */

import { APP_CONFIG } from "./config.js";
import { fetchCatalogBundle } from "./services/supabaseClient.js";
import { initVehicleFilter } from "./modules/vehicleFilter.js";
import { initBeforeAfter } from "./modules/beforeAfter.js";

const WA_BASE = `https://wa.me/${APP_CONFIG.whatsappPhone}?text=`;

function buildWaUrl(message) {
  return `${WA_BASE}${encodeURIComponent(message)}`;
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text == null ? "" : String(text);
  return div.innerHTML;
}

const CATEGORY_TO_QUOTER = {
  polarizados: "Polarizado",
  "luces-led": "Luces LED",
  rines: "Llantas y Rines",
  llantas: "Llantas y Rines",
  "pantallas-android": "Pantalla Android",
  tapetes: "Tapetes Termoformados",
  alarmas: "Alarmas / Bloqueos",
  "timones-gr": "Timón Toyota GR",
  plumillas: "Plumillas",
};

async function initApp() {
  // 1. Navbar scroll state & Mobile Drawer
  const header = document.getElementById("site-header");
  const menuToggle = document.getElementById("menu-toggle");
  const mobileDrawer = document.getElementById("mobile-drawer");

  const updateHeaderOnScroll = () => {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 18);
  };
  window.addEventListener("scroll", updateHeaderOnScroll, { passive: true });
  updateHeaderOnScroll();

  const closeDrawer = () => {
    if (!menuToggle || !mobileDrawer) return;
    menuToggle.setAttribute("aria-expanded", "false");
    mobileDrawer.setAttribute("aria-hidden", "true");
    mobileDrawer.classList.remove("is-open");
    document.body.style.overflow = "";
  };

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener("click", () => {
      const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
      if (isOpen) {
        closeDrawer();
      } else {
        menuToggle.setAttribute("aria-expanded", "true");
        mobileDrawer.setAttribute("aria-hidden", "false");
        mobileDrawer.classList.add("is-open");
        document.body.style.overflow = "hidden";
      }
    });

    mobileDrawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeDrawer);
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeDrawer();
    });
  }

  // 2. Cotizador Rápido en 3 Pasos -> WhatsApp
  const vehicleBtns = document.querySelectorAll("[data-vehicle-type]");
  const modelInput = document.getElementById("vehicle-model-input");
  const serviceChips = document.querySelectorAll("[data-service-chip]");
  const summaryBox = document.getElementById("quoter-summary");
  const quoterWaBtn = document.getElementById("quoter-wa-btn");

  const quoterState = {
    vehicleType: "Camioneta SUV",
    model: "",
    services: new Set(["Polarizado"]),
  };

  const renderQuoter = () => {
    if (!summaryBox || !quoterWaBtn) return;

    const servicesList = quoterState.services.size
      ? Array.from(quoterState.services).join(", ")
      : "Asesoría general";

    const vehicleDesc = quoterState.model.trim()
      ? `${quoterState.vehicleType} (${quoterState.model.trim()})`
      : quoterState.vehicleType;

    summaryBox.innerHTML = `Vehículo: <strong>${escapeHtml(vehicleDesc)}</strong><br>Servicios: <strong>${escapeHtml(servicesList)}</strong>`;

    const waText = `Hola Autolujos Valledupar, quiero cotizar para mi ${vehicleDesc}: ${servicesList}.`;
    quoterWaBtn.href = buildWaUrl(waText);
  };

  const setQuoterVehicleType = (type) => {
    if (!type) return;
    vehicleBtns.forEach((b) => {
      const match = b.dataset.vehicleType === type;
      b.setAttribute("aria-pressed", match ? "true" : "false");
    });
    quoterState.vehicleType = type;
    renderQuoter();
  };

  const addServiceToQuoter = (serviceName) => {
    if (!serviceName) return;
    const matchingChip = Array.from(serviceChips).find(
      (c) => c.dataset.serviceChip === serviceName
    );
    if (matchingChip) {
      matchingChip.setAttribute("aria-pressed", "true");
    }
    quoterState.services.add(serviceName);
    renderQuoter();
  };

  vehicleBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      setQuoterVehicleType(btn.dataset.vehicleType || "Camioneta SUV");
    });
  });

  if (modelInput) {
    modelInput.addEventListener("input", () => {
      quoterState.model = modelInput.value;
      renderQuoter();
    });
  }

  serviceChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      const name = chip.dataset.serviceChip;
      if (!name) return;
      const pressed = chip.getAttribute("aria-pressed") === "true";
      if (pressed) {
        chip.setAttribute("aria-pressed", "false");
        quoterState.services.delete(name);
      } else {
        chip.setAttribute("aria-pressed", "true");
        quoterState.services.add(name);
      }
      renderQuoter();
    });
  });

  document.querySelectorAll("[data-pick-service]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const serviceName = btn.dataset.pickService;
      if (!serviceName) return;
      addServiceToQuoter(serviceName);
      document.getElementById("cotizador")?.scrollIntoView({ behavior: "smooth" });
      if (modelInput && window.matchMedia("(pointer: fine)").matches) {
        setTimeout(() => modelInput.focus({ preventScroll: true }), 450);
      }
    });
  });

  renderQuoter();

  // 3. Cargar catálogo desde Supabase (con respaldo automático local)
  const bundle = await fetchCatalogBundle();

  // 4. Tabla Comparativa de Luces LED Aozoom (Sin precios públicos, hidratada desde bundle)
  const ledTabs = document.querySelectorAll(".led-tab");
  const ledTableBody = document.getElementById("led-table-body");
  const ledPanel = document.getElementById("led-panel");

  const ledProducts = (bundle.products || []).filter((p) => p.category_slug === "luces-led");

  const renderLedTable = (key = "1f") => {
    if (!ledTableBody) return;
    const label =
      key === "2f"
        ? "2 Filamentos (H4, H13)"
        : "1 Filamento (H1, H7, H11, 9005, 9006, H3, 880)";

    const items = ledProducts.filter((p) => {
      const filaments = p.specs?.filaments || ["1f", "2f"];
      return filaments.includes(key);
    });

    ledTableBody.innerHTML = items
      .map((item) => {
        const lumens = Number(item.specs?.lumens || 10000);
        const pct = Math.min(100, Math.round((lumens / 50000) * 100));
        const lumensFormatted = lumens.toLocaleString("es-CO");
        const canbus = Boolean(item.specs?.canbus);
        const tech = item.specs?.tech || (canbus ? "CANBUS" : "Estándar");
        const note = item.specs?.note || "";
        const highlight = Boolean(item.specs?.highlight);
        const cleanName = item.name.replace(/^Kit LED\s+/i, "");
        const waMsg = `Hola Autolujos Valledupar, quiero cotizar el kit LED ${cleanName} (${label}) para mi vehículo.`;

        return `
          <tr class="${highlight ? "is-highlight" : ""}">
            <td>
              <span class="led-ref-name">${escapeHtml(cleanName)}</span>
              ${note ? `<span class="led-ref-note">${escapeHtml(note)}</span>` : ""}
            </td>
            <td class="lumen-cell">
              <div class="lumen-value">${lumensFormatted} lúmenes</div>
              <div class="lumen-bar-track" aria-hidden="true">
                <div class="lumen-bar-fill" style="width: ${pct}%;"></div>
              </div>
            </td>
            <td>
              <span class="tech-badge ${canbus ? "" : "is-std"}">
                ${canbus ? "✓ " : ""}${escapeHtml(tech)}
              </span>
            </td>
            <td>
              <a
                class="btn ${highlight ? "btn-primary" : "btn-ghost-accent"} btn-sm"
                href="${buildWaUrl(waMsg)}"
                target="_blank"
                rel="noopener noreferrer"
              >
                Cotizar
              </a>
            </td>
          </tr>
        `;
      })
      .join("");
  };

  ledTabs.forEach((tab, idx) => {
    tab.addEventListener("click", () => {
      ledTabs.forEach((t) => t.setAttribute("aria-selected", "false"));
      tab.setAttribute("aria-selected", "true");
      if (ledPanel) ledPanel.setAttribute("aria-labelledby", tab.id);
      renderLedTable(tab.dataset.filament);
    });

    tab.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        const nextIdx =
          e.key === "ArrowRight"
            ? (idx + 1) % ledTabs.length
            : (idx - 1 + ledTabs.length) % ledTabs.length;
        ledTabs[nextIdx].click();
        ledTabs[nextIdx].focus();
      }
    });
  });

  renderLedTable("1f");

  // 5. Widget Educativo: "¿Cómo leer la medida de tu llanta?"
  const TIRE_PARTS = {
    width: {
      tag: "245 · Ancho del neumático",
      title: "245 milímetros de ancho",
      desc: "Indica el ancho de la banda de rodamiento de lado a lado en milímetros. Es clave para la estabilidad y el agarre en pavimento o trocha.",
    },
    profile: {
      tag: "40 · Perfil / Relación de aspecto",
      title: "40% de altura respecto al ancho",
      desc: "Representa el porcentaje de altura del flanco lateral frente al ancho. Perfiles más bajos dan estética deportiva; más altos absorben mejor los huecos.",
    },
    radial: {
      tag: "R · Tipo de construcción",
      title: "Construcción Radial",
      desc: "La letra R significa estructura radial (la más común y segura), con capas de refuerzo que mejoran la durabilidad y el confort.",
    },
    rim: {
      tag: "18 · Diámetro del rin",
      title: "Rin de 18 pulgadas",
      desc: "Señala el diámetro exacto del rin en pulgadas sobre el cual debe montarse esta llanta (ej. R15, R17, R18, R20).",
    },
    load: {
      tag: "97 · Índice de carga máximo",
      title: "Capacidad de carga por llanta",
      desc: "Código numérico que certifica el peso máximo que soporta cada neumático a la presión recomendada (97 equivale a 730 kg por llanta).",
    },
    speed: {
      tag: "Y · Código de velocidad",
      title: "Velocidad máxima certificada",
      desc: "Letra que indica la velocidad máxima sostenida para la que está diseñado el neumático bajo carga nominal.",
    },
  };

  const tireSegs = document.querySelectorAll(".tire-seg");
  const tireTag = document.getElementById("tire-part-tag");
  const tireTitle = document.getElementById("tire-part-title");
  const tireDesc = document.getElementById("tire-part-desc");

  tireSegs.forEach((seg) => {
    seg.addEventListener("click", () => {
      const partKey = seg.dataset.tirePart;
      const info = TIRE_PARTS[partKey];
      if (!info) return;

      tireSegs.forEach((s) => s.setAttribute("aria-pressed", "false"));
      seg.setAttribute("aria-pressed", "true");

      if (tireTag) tireTag.textContent = info.tag;
      if (tireTitle) tireTitle.textContent = info.title;
      if (tireDesc) tireDesc.textContent = info.desc;
    });
  });

  // 6. Catálogo Interactivo Toyota GR (Hidratado desde bundle unificado)
  const grGrid = document.getElementById("gr-catalog-grid");
  const grFilterBtns = document.querySelectorAll("[data-gr-filter]");
  const grProducts = (bundle.products || []).filter((p) => p.category_slug === "timones-gr");

  const renderGrCatalog = (filter = "all") => {
    if (!grGrid) return;
    const filtered =
      filter === "all"
        ? grProducts
        : grProducts.filter((item) => item.specs?.cat === filter);

    grGrid.innerHTML = filtered
      .map((item) => {
        const waMsg = `Hola Autolujos Valledupar, quiero cotizar el ${item.name} para mi Toyota.`;
        return `
          <article class="gr-product-card">
            <div class="gr-stage">
              <span class="gr-badge">${escapeHtml(item.badge || item.subcategory)}</span>
              <img src="${escapeHtml(item.image_url)}" alt="${escapeHtml(item.name)}" loading="lazy">
            </div>
            <div class="gr-meta">
              <div>
                <h3 class="gr-product-title">${escapeHtml(item.name)}</h3>
                <p class="gr-product-sub">${escapeHtml(item.short_description)}</p>
              </div>
              <a
                class="btn btn-ghost-accent btn-sm btn-block"
                href="${buildWaUrl(waMsg)}"
                target="_blank"
                rel="noopener noreferrer"
              >
                Cotizar este modelo
              </a>
            </div>
          </article>
        `;
      })
      .join("");
  };

  grFilterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      grFilterBtns.forEach((b) => b.setAttribute("aria-pressed", "false"));
      btn.setAttribute("aria-pressed", "true");
      renderGrCatalog(btn.dataset.grFilter || "all");
      if (window.innerWidth < 768) {
        btn.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
      }
    });
  });

  renderGrCatalog("all");

  // 7. Inicializar Filtro Vehicular + Antes/Después
  let currentVehicleLabel = "";
  let beforeAfterCtrl = null;

  initVehicleFilter({
    bundle,
    buildWaUrl,
    onVehicleChange: (vehicle, make, year) => {
      if (vehicle) {
        currentVehicleLabel = `${vehicle.make} ${vehicle.model}${year ? ` ${year}` : ""}`;
        setQuoterVehicleType(vehicle.body_type);
        if (modelInput) {
          modelInput.value = currentVehicleLabel;
          quoterState.model = currentVehicleLabel;
          renderQuoter();
        }
        if (vehicle.led_socket_type) {
          const targetTab = document.querySelector(`.led-tab[data-filament="${vehicle.led_socket_type}"]`);
          if (targetTab) {
            ledTabs.forEach((t) => t.setAttribute("aria-selected", "false"));
            targetTab.setAttribute("aria-selected", "true");
            if (ledPanel) ledPanel.setAttribute("aria-labelledby", targetTab.id);
            renderLedTable(vehicle.led_socket_type);
          }
        }
      } else if (make) {
        currentVehicleLabel = make;
        if (modelInput) {
          modelInput.value = make;
          quoterState.model = make;
          renderQuoter();
        }
      } else {
        currentVehicleLabel = "";
      }
      beforeAfterCtrl?.refreshCta();
    },
    onAddServiceToQuoter: (categorySlug) => {
      const quoterService = CATEGORY_TO_QUOTER[categorySlug] || "Polarizado";
      addServiceToQuoter(quoterService);
      document.getElementById("cotizador")?.scrollIntoView({ behavior: "smooth" });
    },
  });

  beforeAfterCtrl = initBeforeAfter({
    cases: bundle.beforeAfterCases || [],
    buildWaUrl,
    getSelectedVehicleLabel: () => currentVehicleLabel,
  });

  // 8. Galería Reels de Trabajos Reales
  const reelCards = document.querySelectorAll(".reel-card");
  const PLAY_ICON = '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"/></svg>';
  const PAUSE_ICON = '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>';

  const pauseAllReels = (exceptVideo = null) => {
    reelCards.forEach((card) => {
      const video = card.querySelector("video");
      const btn = card.querySelector(".reel-play-btn");
      if (video && video !== exceptVideo) {
        video.pause();
        card.classList.remove("is-playing");
        if (btn) btn.innerHTML = PLAY_ICON;
      }
    });
  };

  reelCards.forEach((card) => {
    const video = card.querySelector("video");
    const btn = card.querySelector(".reel-play-btn");
    if (!video || !btn) return;

    const toggleVideo = () => {
      if (video.paused) {
        pauseAllReels(video);
        video.play().catch(() => {});
        card.classList.add("is-playing");
        btn.innerHTML = PAUSE_ICON;
      } else {
        video.pause();
        card.classList.remove("is-playing");
        btn.innerHTML = PLAY_ICON;
      }
    };

    btn.addEventListener("click", toggleVideo);
    video.addEventListener("click", toggleVideo);
  });

  // 9. Active Nav Link Indicator on Scroll
  const navLinks = document.querySelectorAll(".nav-links a");
  const sections = Array.from(navLinks)
    .map((a) => document.querySelector(a.getAttribute("href")))
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = `#${entry.target.id}`;
            navLinks.forEach((link) => {
              link.classList.toggle("is-active", link.getAttribute("href") === id);
            });
          }
        });
      },
      { rootMargin: "-35% 0px -55% 0px" }
    );
    sections.forEach((sec) => observer.observe(sec));
  }

  // 10. Controles de Carruseles Horizontales en Móvil
  const carouselBars = document.querySelectorAll(".mobile-carousel-bar[data-carousel-for]");
  carouselBars.forEach((bar) => {
    const track = document.getElementById(bar.dataset.carouselFor);
    if (!track) return;

    const prevBtn = bar.querySelector('[data-carousel-dir="prev"]');
    const nextBtn = bar.querySelector('[data-carousel-dir="next"]');
    const counterEl = bar.querySelector(".carousel-counter");
    const items = Array.from(track.children);
    if (!items.length) return;

    const getStep = () => {
      if (items.length > 1) {
        return Math.max(1, items[1].offsetLeft - items[0].offsetLeft);
      }
      return Math.max(1, items[0].offsetWidth + 12);
    };

    const syncCarouselState = () => {
      const step = getStep();
      const idx = Math.min(items.length, Math.max(1, Math.round(track.scrollLeft / step) + 1));
      if (counterEl) {
        counterEl.textContent = `${idx} / ${items.length}`;
      }
      if (prevBtn) {
        prevBtn.disabled = track.scrollLeft <= 4;
      }
      if (nextBtn) {
        nextBtn.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
      }
    };

    prevBtn?.addEventListener("click", () => {
      track.scrollBy({ left: -getStep(), behavior: "smooth" });
    });

    nextBtn?.addEventListener("click", () => {
      track.scrollBy({ left: getStep(), behavior: "smooth" });
    });

    let rafPending = false;
    track.addEventListener(
      "scroll",
      () => {
        if (rafPending) return;
        rafPending = true;
        requestAnimationFrame(() => {
          syncCarouselState();
          rafPending = false;
        });
      },
      { passive: true }
    );

    window.addEventListener("resize", syncCarouselState, { passive: true });
    syncCarouselState();
  });
}

initApp();
