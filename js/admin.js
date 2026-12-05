import {
  isSupabaseConfigured,
  getAdminSession,
  signInAdmin,
  signOutAdmin,
  checkIsAdmin,
  fetchAdminBundle,
  upsertProduct,
  deleteProduct,
  upsertVehicle,
  deleteVehicle,
  upsertBeforeAfterCase,
  deleteBeforeAfterCase,
  uploadCatalogImage,
  ensureVehiclesRegistered,
} from "./services/supabaseClient.js";
import {
  createVehicleDirectory,
  normalizeBodyType,
  normalizeText,
} from "./services/vehicleCatalogApi.js";
import { mountVehicleLookupPicker } from "./modules/vehicleLookupPicker.js";

const statusEl = document.getElementById("admin-conn-status");
const loginView = document.getElementById("admin-login-view");
const dashView = document.getElementById("admin-dashboard-view");
const logoutBtn = document.getElementById("admin-logout-btn");
const loginForm = document.getElementById("admin-login-form");
const loginError = document.getElementById("login-error");
const modal = document.getElementById("admin-modal");
const modalTitle = document.getElementById("admin-modal-title");
const modalBody = document.getElementById("admin-modal-body");

let adminBundle = null;
let vehicleDirectory = null;
let activePickerCtrl = null;

function esc(v) {
  const d = document.createElement("div");
  d.textContent = v == null ? "" : String(v);
  return d.innerHTML;
}

function showLoginError(msg) {
  if (!loginError) return;
  loginError.textContent = msg;
  loginError.hidden = !msg;
}

function cleanupModalPicker() {
  if (activePickerCtrl && typeof activePickerCtrl.destroy === "function") {
    activePickerCtrl.destroy();
  }
  activePickerCtrl = null;
}

modal?.addEventListener("close", cleanupModalPicker);
document.getElementById("admin-modal-close")?.addEventListener("click", () => modal?.close());

async function initAdmin() {
  if (!isSupabaseConfigured()) {
    if (statusEl) statusEl.textContent = "Sin credenciales Supabase en js/config.js";
    showLoginError("Configura supabaseUrl y supabasePublishableKey en js/config.js.");
    return;
  }

  if (statusEl) statusEl.textContent = "Supabase conectado";

  const session = await getAdminSession();
  if (session) {
    const allowed = await checkIsAdmin();
    if (allowed) {
      await enterDashboard();
    } else {
      await signOutAdmin();
      showLoginError("Tu usuario no está registrado en public.admin_users.");
    }
  }
}

loginForm?.addEventListener("submit", async (e) => {
  e.preventDefault();
  showLoginError("");
  const email = document.getElementById("login-email").value.trim();
  const password = document.getElementById("login-password").value;

  try {
    await signInAdmin(email, password);
    const allowed = await checkIsAdmin();
    if (!allowed) {
      await signOutAdmin();
      showLoginError("Usuario sin permisos de administrador en public.admin_users.");
      return;
    }
    await enterDashboard();
  } catch (err) {
    showLoginError(err?.message || "No se pudo iniciar sesión.");
  }
});

logoutBtn?.addEventListener("click", async () => {
  await signOutAdmin();
  dashView.hidden = true;
  logoutBtn.hidden = true;
  loginView.hidden = false;
});

// Tabs
document.querySelectorAll("[data-admin-tab]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const tab = btn.dataset.adminTab;
    document.querySelectorAll("[data-admin-tab]").forEach((b) =>
      b.setAttribute("aria-selected", b === btn ? "true" : "false")
    );
    document.getElementById("panel-products").hidden = tab !== "products";
    document.getElementById("panel-vehicles").hidden = tab !== "vehicles";
    document.getElementById("panel-before-after").hidden = tab !== "before-after";
  });
});

async function enterDashboard() {
  loginView.hidden = true;
  dashView.hidden = false;
  logoutBtn.hidden = false;
  await reloadBundle();
}

async function reloadBundle() {
  adminBundle = await fetchAdminBundle();
  vehicleDirectory = createVehicleDirectory({
    catalogVehicles: adminBundle.vehicles,
  });

  document.getElementById("count-products").textContent = String(adminBundle.products.length);
  document.getElementById("count-vehicles").textContent = String(adminBundle.vehicles.length);
  document.getElementById("count-ba").textContent = String(adminBundle.beforeAfterCases.length);

  const catSel = document.getElementById("admin-prod-cat");
  if (catSel && catSel.options.length <= 1) {
    adminBundle.categories.forEach((c) => {
      const opt = document.createElement("option");
      opt.value = c.slug;
      opt.textContent = c.name;
      catSel.appendChild(opt);
    });
  }

  renderProductsList();
  renderVehiclesList();
  renderBaList();
}

document.getElementById("admin-prod-search")?.addEventListener("input", renderProductsList);
document.getElementById("admin-prod-cat")?.addEventListener("change", renderProductsList);
document.getElementById("admin-veh-search")?.addEventListener("input", renderVehiclesList);

function renderProductsList() {
  const wrap = document.getElementById("admin-products-list");
  if (!wrap || !adminBundle) return;
  const q = (document.getElementById("admin-prod-search")?.value || "").trim().toLowerCase();
  const cat = document.getElementById("admin-prod-cat")?.value || "all";

  const metaMap = new Map((adminBundle.internalMeta || []).map((m) => [m.product_id, m]));
  const filtered = adminBundle.products.filter((p) => {
    if (cat !== "all" && p.category_slug !== cat) return false;
    if (q && !`${p.name} ${p.sku} ${p.brand}`.toLowerCase().includes(q)) return false;
    return true;
  });

  wrap.innerHTML = filtered
    .map((p) => {
      const meta = metaMap.get(p.id);
      const priceHint = meta?.reference_price_cop
        ? `Ref. interna: $${Number(meta.reference_price_cop).toLocaleString("es-CO")}`
        : "Sin ref. interna";
      return `
        <article class="admin-item-card">
          <img class="admin-item-thumb" src="${esc(p.image_url)}" alt="${esc(p.name)}">
          <div class="admin-item-info">
            <h3>${esc(p.name)}</h3>
            <div class="admin-item-meta">${esc(p.sku)} · ${esc(p.category_slug)} · ${p.is_active ? "Activo" : "Oculto"} · ${esc(priceHint)}</div>
            <div class="admin-item-actions">
              <button type="button" class="btn btn-outline btn-sm" data-edit-prod="${esc(p.id)}">Editar</button>
              <button type="button" class="btn btn-ghost-accent btn-sm" data-del-prod="${esc(p.id)}">Eliminar</button>
            </div>
          </div>
        </article>
      `;
    })
    .join("");

  wrap.querySelectorAll("[data-edit-prod]").forEach((b) =>
    b.addEventListener("click", () => openProductModal(b.dataset.editProd))
  );
  wrap.querySelectorAll("[data-del-prod]").forEach((b) =>
    b.addEventListener("click", async () => {
      if (!confirm("¿Eliminar este producto del catálogo?")) return;
      await deleteProduct(b.dataset.delProd);
      await reloadBundle();
    })
  );
}

function renderVehiclesList() {
  const wrap = document.getElementById("admin-vehicles-list");
  if (!wrap || !adminBundle) return;
  const q = (document.getElementById("admin-veh-search")?.value || "").trim().toLowerCase();
  const filtered = adminBundle.vehicles.filter((v) =>
    !q || `${v.make} ${v.model}`.toLowerCase().includes(q)
  );

  wrap.innerHTML = filtered
    .map(
      (v) => `
      <article class="admin-item-card">
        <div class="admin-item-info">
          <h3>${esc(v.make)} ${esc(v.model)} (${v.year_from}–${v.year_to})</h3>
          <div class="admin-item-meta">${esc(v.body_type)} · LED ${esc(v.led_socket_type || "N/A")} · PCD ${esc(v.bolt_pattern || "N/A")}</div>
          <div class="admin-item-actions">
            <button type="button" class="btn btn-outline btn-sm" data-edit-veh="${esc(v.id)}">Editar</button>
            <button type="button" class="btn btn-ghost-accent btn-sm" data-del-veh="${esc(v.id)}">Eliminar</button>
          </div>
        </div>
      </article>
    `
    )
    .join("");

  wrap.querySelectorAll("[data-edit-veh]").forEach((b) =>
    b.addEventListener("click", () => openVehicleModal(b.dataset.editVeh))
  );
  wrap.querySelectorAll("[data-del-veh]").forEach((b) =>
    b.addEventListener("click", async () => {
      if (!confirm("¿Eliminar este vehículo?")) return;
      await deleteVehicle(b.dataset.delVeh);
      await reloadBundle();
    })
  );
}

function renderBaList() {
  const wrap = document.getElementById("admin-ba-list");
  if (!wrap || !adminBundle) return;

  wrap.innerHTML = adminBundle.beforeAfterCases
    .map(
      (c) => `
      <article class="admin-item-card">
        <img class="admin-item-thumb" src="${esc(c.after_image_url)}" alt="${esc(c.title)}">
        <div class="admin-item-info">
          <h3>${esc(c.title)}</h3>
          <div class="admin-item-meta">${esc(c.service_category)} · Orden ${c.sort_order} · ${c.is_active ? "Activo" : "Oculto"}</div>
          <div class="admin-item-actions">
            <button type="button" class="btn btn-outline btn-sm" data-edit-ba="${esc(c.id)}">Editar</button>
            <button type="button" class="btn btn-ghost-accent btn-sm" data-del-ba="${esc(c.id)}">Eliminar</button>
          </div>
        </div>
      </article>
    `
    )
    .join("");

  wrap.querySelectorAll("[data-edit-ba]").forEach((b) =>
    b.addEventListener("click", () => openBaModal(b.dataset.editBa))
  );
  wrap.querySelectorAll("[data-del-ba]").forEach((b) =>
    b.addEventListener("click", async () => {
      if (!confirm("¿Eliminar este caso Antes / Después?")) return;
      await deleteBeforeAfterCase(b.dataset.delBa);
      await reloadBundle();
    })
  );
}

document.getElementById("btn-new-product")?.addEventListener("click", () => openProductModal(null));
document.getElementById("btn-new-vehicle")?.addEventListener("click", () => openVehicleModal(null));
document.getElementById("btn-new-ba")?.addEventListener("click", () => openBaModal(null));

function openProductModal(productId) {
  cleanupModalPicker();
  const prod = productId ? adminBundle.products.find((p) => p.id === productId) : null;
  const meta = productId ? adminBundle.internalMeta.find((m) => m.product_id === productId) : null;
  const vehMap = new Map(adminBundle.vehicles.map((v) => [v.id, v]));

  const selectedVehicles = [];
  if (productId) {
    adminBundle.compatibility
      .filter((c) => c.product_id === productId)
      .forEach((c) => {
        const v = vehMap.get(c.vehicle_id);
        if (!v) return;
        selectedVehicles.push({
          key: `${normalizeText(v.make)}|${normalizeText(v.model)}`,
          slug: v.slug,
          vehicle_id: v.id,
          make: v.make,
          model: v.model,
          body_type: v.body_type,
          year_from: c.year_from ?? v.year_from,
          year_to: c.year_to ?? v.year_to,
          led_socket_type: v.led_socket_type,
          bolt_pattern: v.bolt_pattern,
          default_tire_size: v.default_tire_size,
          fitment_notes: c.fitment_notes || "Compatible verificado en taller",
        });
      });
  }

  modalTitle.textContent = prod ? `Editar: ${prod.name}` : "Nuevo producto";
  modalBody.innerHTML = `
    <form id="prod-form" class="admin-form">
      <div class="admin-grid-2">
        <div class="field-group">
          <label class="field-label">Nombre *</label>
          <input name="name" class="field-input" required value="${esc(prod?.name || "")}">
        </div>
        <div class="field-group">
          <label class="field-label">SKU único *</label>
          <input name="sku" class="field-input" required value="${esc(prod?.sku || "")}">
        </div>
        <div class="field-group">
          <label class="field-label">Categoría *</label>
          <select name="category_slug" class="field-input vf-select">
            ${adminBundle.categories
              .map(
                (c) =>
                  `<option value="${esc(c.slug)}"${prod?.category_slug === c.slug ? " selected" : ""}>${esc(c.name)}</option>`
              )
              .join("")}
          </select>
        </div>
        <div class="field-group">
          <label class="field-label">Marca</label>
          <input name="brand" class="field-input" value="${esc(prod?.brand || "Autolujos Valledupar")}">
        </div>
      </div>

      <div class="field-group">
        <label class="field-label">Descripción corta</label>
        <input name="short_description" class="field-input" value="${esc(prod?.short_description || "")}">
      </div>

      <div class="admin-grid-2">
        <div class="field-group">
          <label class="field-label">Badge (opcional)</label>
          <input name="badge" class="field-input" value="${esc(prod?.badge || "")}">
        </div>
        <div class="field-group">
          <label class="field-label">URL Imagen o subir foto nueva</label>
          <input name="image_url" id="prod-img-url" class="field-input" required value="${esc(prod?.image_url || "assets/media/led-a15.webp")}">
          <input type="file" id="prod-img-file" accept="image/*" style="font-size:0.8rem;">
        </div>
      </div>

      <div class="admin-grid-2">
        <label class="admin-compat-item"><input type="checkbox" name="is_universal"${prod?.is_universal ? " checked" : ""}> Compatible universal (todos los carros)</label>
        <label class="admin-compat-item"><input type="checkbox" name="is_active"${prod?.is_active !== false ? " checked" : ""}> Producto activo en web</label>
      </div>

      <div class="field-group">
        <label class="field-label">Vehículos compatibles exactos (BD actualizada + NHTSA)</label>
        <div id="prod-picker-mount"></div>
        <div id="prod-compat-selected-list" class="vlp-selected-list"></div>
      </div>

      <div class="admin-private-box">
        <strong style="display:block; margin-bottom:8px; color: var(--accent);">Referencia Interna (Solo Admin · Nunca pública)</strong>
        <div class="admin-grid-2">
          <div class="field-group">
            <label class="field-label">Precio ref. COP</label>
            <input name="ref_price" type="number" class="field-input" value="${esc(meta?.reference_price_cop ?? "")}">
          </div>
          <div class="field-group">
            <label class="field-label">Stock actual</label>
            <input name="stock_qty" type="number" class="field-input" value="${esc(meta?.stock_qty ?? "")}">
          </div>
        </div>
      </div>

      <div id="prod-form-error" class="admin-alert is-error" hidden></div>
      <button type="submit" id="prod-submit-btn" class="btn btn-primary btn-block">Guardar producto</button>
    </form>
  `;

  const selectedListEl = document.getElementById("prod-compat-selected-list");

  function renderSelectedVehicles() {
    if (!selectedVehicles.length) {
      selectedListEl.innerHTML = `<div class="vlp-selected-empty">Sin vehículos específicos seleccionados.</div>`;
      return;
    }

    selectedListEl.innerHTML = selectedVehicles
      .map(
        (item, idx) => `
        <div class="vlp-selected-row">
          <span>${esc(item.make)} ${esc(item.model)}</span>
          <input type="number" class="field-input" data-row-yfrom="${idx}" min="1980" max="2030" value="${esc(item.year_from)}" aria-label="Año desde">
          <input type="number" class="field-input" data-row-yto="${idx}" min="1980" max="2030" value="${esc(item.year_to)}" aria-label="Año hasta">
          <button type="button" class="btn btn-outline btn-sm" data-row-del="${idx}" aria-label="Quitar">✕</button>
        </div>
      `
      )
      .join("");

    selectedListEl.querySelectorAll("[data-row-yfrom]").forEach((inp) => {
      inp.addEventListener("change", () => {
        selectedVehicles[Number(inp.dataset.rowYfrom)].year_from = Number(inp.value);
      });
    });
    selectedListEl.querySelectorAll("[data-row-yto]").forEach((inp) => {
      inp.addEventListener("change", () => {
        selectedVehicles[Number(inp.dataset.rowYto)].year_to = Number(inp.value);
      });
    });
    selectedListEl.querySelectorAll("[data-row-del]").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectedVehicles.splice(Number(btn.dataset.rowDel), 1);
        renderSelectedVehicles();
      });
    });
  }

  activePickerCtrl = mountVehicleLookupPicker(document.getElementById("prod-picker-mount"), {
    directory: vehicleDirectory,
    mode: "multi",
    onAdd: (entry) => {
      const key = `${normalizeText(entry.make)}|${normalizeText(entry.model)}`;
      const existingIdx = selectedVehicles.findIndex((x) => x.key === key);
      if (existingIdx !== -1) {
        selectedVehicles[existingIdx].year_from = Math.min(selectedVehicles[existingIdx].year_from, entry.year_from);
        selectedVehicles[existingIdx].year_to = Math.max(selectedVehicles[existingIdx].year_to, entry.year_to);
      } else {
        selectedVehicles.unshift({
          key,
          slug: entry.slug,
          vehicle_id: entry.vehicle_id || null,
          make: entry.make,
          model: entry.model,
          body_type: normalizeBodyType(entry.body_type, entry.model),
          year_from: Number(entry.year_from || 2018),
          year_to: Number(entry.year_to || 2027),
          led_socket_type: entry.led_socket_type || null,
          bolt_pattern: entry.bolt_pattern || null,
          default_tire_size: entry.default_tire_size || null,
          fitment_notes: entry.fitment_notes || "Compatible verificado en taller",
        });
      }
      renderSelectedVehicles();
    },
  });

  renderSelectedVehicles();

  document.getElementById("prod-img-file")?.addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await uploadCatalogImage(file, "products");
    document.getElementById("prod-img-url").value = url;
  });

  document.getElementById("prod-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const errBox = document.getElementById("prod-form-error");
    const submitBtn = document.getElementById("prod-submit-btn");
    errBox.hidden = true;

    const fd = new FormData(e.target);
    const payload = {
      ...(prod ? { id: prod.id } : {}),
      name: fd.get("name"),
      sku: fd.get("sku"),
      category_slug: fd.get("category_slug"),
      brand: fd.get("brand") || "Autolujos Valledupar",
      short_description: fd.get("short_description") || "",
      badge: fd.get("badge") || null,
      image_url: fd.get("image_url"),
      is_universal: fd.get("is_universal") === "on",
      is_active: fd.get("is_active") === "on",
      ...(prod
        ? {
            specs: prod.specs,
            subcategory: prod.subcategory,
            compatible_body_types: prod.compatible_body_types,
            is_featured: prod.is_featured,
            sort_order: prod.sort_order,
          }
        : {}),
    };
    const metaPayload = {
      reference_price_cop: fd.get("ref_price") ? Number(fd.get("ref_price")) : null,
      stock_qty: fd.get("stock_qty") ? Number(fd.get("stock_qty")) : null,
      internal_notes: meta?.internal_notes || "",
    };

    submitBtn.disabled = true;
    submitBtn.textContent = "Guardando...";

    try {
      let compatRows = [];
      if (selectedVehicles.length) {
        const reg = await ensureVehiclesRegistered(selectedVehicles, adminBundle.vehicles);
        compatRows = selectedVehicles
          .map((item) => {
            const savedVeh = reg.vehicleMap.get(item.slug);
            if (!savedVeh?.id) return null;
            return {
              vehicle_id: savedVeh.id,
              year_from: Number(item.year_from),
              year_to: Number(item.year_to),
              fitment_notes: item.fitment_notes || "Compatible verificado en taller",
            };
          })
          .filter(Boolean);
      }

      await upsertProduct(payload, metaPayload, compatRows);
      modal.close();
      await reloadBundle();
    } catch (err) {
      errBox.textContent = err?.message || "No se pudo guardar el producto.";
      errBox.hidden = false;
      submitBtn.disabled = false;
      submitBtn.textContent = "Guardar producto";
    }
  });

  modal.showModal();
}

function openVehicleModal(vehicleId) {
  cleanupModalPicker();
  const veh = vehicleId ? adminBundle.vehicles.find((v) => v.id === vehicleId) : null;
  modalTitle.textContent = veh ? `Editar: ${veh.make} ${veh.model}` : "Nuevo vehículo";
  modalBody.innerHTML = `
    <form id="veh-form" class="admin-form">
      <div id="veh-picker-mount"></div>
      <div class="admin-grid-2">
        <div class="field-group">
          <label class="field-label">Tipo</label>
          <select id="veh-body-type" name="body_type" class="field-input vf-select">
            ${["Automóvil", "Camioneta SUV", "Pick-up"]
              .map((t) => `<option value="${t}"${veh?.body_type === t ? " selected" : ""}>${t}</option>`)
              .join("")}
          </select>
        </div>
        <div class="field-group"><label class="field-label">Apernadura (PCD)</label><input id="veh-pcd" name="bolt_pattern" class="field-input" value="${esc(veh?.bolt_pattern || "")}" placeholder="6x139.7"></div>
      </div>
      <button type="submit" class="btn btn-primary btn-block">Guardar vehículo</button>
    </form>
  `;

  activePickerCtrl = mountVehicleLookupPicker(document.getElementById("veh-picker-mount"), {
    directory: vehicleDirectory,
    mode: "single",
    initialMake: veh?.make || "",
    initialModel: veh?.model || "",
    initialYearFrom: veh?.year_from || 2018,
    initialYearTo: veh?.year_to || 2026,
    onSelect: (entry) => {
      const bodySel = document.getElementById("veh-body-type");
      const pcdInp = document.getElementById("veh-pcd");
      if (bodySel && entry.body_type) bodySel.value = entry.body_type;
      if (pcdInp && entry.bolt_pattern) pcdInp.value = entry.bolt_pattern;
    },
  });

  document.getElementById("veh-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const vals = activePickerCtrl.getValues();
    if (!vals.make || !vals.model) return;
    const fd = new FormData(e.target);
    const slug = veh?.slug || `${vals.make}-${vals.model}`.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    await upsertVehicle({
      ...(veh ? { id: veh.id } : {}),
      slug,
      make: vals.make,
      model: vals.model,
      body_type: fd.get("body_type"),
      bolt_pattern: fd.get("bolt_pattern") || null,
      year_from: Number(vals.yearFrom),
      year_to: Number(vals.yearTo),
      is_active: true,
    });
    modal.close();
    await reloadBundle();
  });

  modal.showModal();
}

function openBaModal(caseId) {
  cleanupModalPicker();
  const item = caseId ? adminBundle.beforeAfterCases.find((c) => c.id === caseId) : null;
  modalTitle.textContent = item ? `Editar: ${item.title}` : "Nuevo Antes / Después";
  modalBody.innerHTML = `
    <form id="ba-form" class="admin-form">
      <div class="field-group"><label class="field-label">Título *</label><input name="title" class="field-input" required value="${esc(item?.title || "")}"></div>
      <div id="ba-picker-mount"></div>
      <div class="admin-grid-2">
        <div class="field-group"><label class="field-label">Servicio *</label><input name="service_category" class="field-input" required value="${esc(item?.service_category || "Polarizados")}"></div>
        <div class="field-group"><label class="field-label">Orden</label><input name="sort_order" type="number" class="field-input" value="${esc(item?.sort_order ?? 10)}"></div>
        <div class="field-group"><label class="field-label">Imagen Antes *</label><input id="ba-before-url" name="before_image_url" class="field-input" required value="${esc(item?.before_image_url || "")}"><input type="file" id="ba-before-file" accept="image/*" style="font-size:0.8rem;"></div>
        <div class="field-group"><label class="field-label">Imagen Después *</label><input id="ba-after-url" name="after_image_url" class="field-input" required value="${esc(item?.after_image_url || "")}"><input type="file" id="ba-after-file" accept="image/*" style="font-size:0.8rem;"></div>
      </div>
      <div class="field-group"><label class="field-label">Resumen</label><input name="summary" class="field-input" value="${esc(item?.summary || "")}"></div>
      <button type="submit" class="btn btn-primary btn-block">Guardar caso</button>
    </form>
  `;

  activePickerCtrl = mountVehicleLookupPicker(document.getElementById("ba-picker-mount"), {
    directory: vehicleDirectory,
    mode: "single",
    yearMode: "single",
    initialMake: item?.vehicle_make || "",
    initialModel: item?.vehicle_model || "",
    initialYear: item?.vehicle_year || 2024,
  });

  document.getElementById("ba-before-file")?.addEventListener("change", async (e) => {
    const f = e.target.files?.[0];
    if (f) document.getElementById("ba-before-url").value = await uploadCatalogImage(f, "before-after");
  });
  document.getElementById("ba-after-file")?.addEventListener("change", async (e) => {
    const f = e.target.files?.[0];
    if (f) document.getElementById("ba-after-url").value = await uploadCatalogImage(f, "before-after");
  });

  document.getElementById("ba-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const vals = activePickerCtrl.getValues();
    if (!vals.make || !vals.model) return;
    const fd = new FormData(e.target);
    const title = String(fd.get("title")).trim();
    const slug = item?.slug || `${title}`.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 48);
    await upsertBeforeAfterCase({
      ...(item ? { id: item.id } : {}),
      slug,
      title,
      vehicle_make: vals.make,
      vehicle_model: vals.model,
      vehicle_year: vals.year || null,
      service_category: fd.get("service_category"),
      before_image_url: fd.get("before_image_url"),
      after_image_url: fd.get("after_image_url"),
      summary: fd.get("summary") || "",
      sort_order: Number(fd.get("sort_order") || 10),
      is_active: true,
    });
    modal.close();
    await reloadBundle();
  });

  modal.showModal();
}

initAdmin();
