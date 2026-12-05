import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";
import { APP_CONFIG } from "../config.js";
import { FALLBACK_CATALOG } from "../data/fallback-catalog.js";

let clientInstance = null;

export function isSupabaseConfigured() {
  return Boolean(APP_CONFIG.supabaseUrl && APP_CONFIG.supabasePublishableKey);
}

export function getSupabaseClient() {
  if (!isSupabaseConfigured()) return null;
  if (!clientInstance) {
    clientInstance = createClient(APP_CONFIG.supabaseUrl, APP_CONFIG.supabasePublishableKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    });
  }
  return clientInstance;
}

export async function fetchCatalogBundle() {
  const client = getSupabaseClient();
  if (!client) {
    return { ...FALLBACK_CATALOG, source: "fallback" };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 6500);

  try {
    const [catRes, prodRes, vehRes, compRes, baRes] = await Promise.all([
      client.from("categories").select("slug,name,description,sort_order").eq("is_active", true).order("sort_order", { ascending: true }).abortSignal(controller.signal),
      client.from("products").select("id,sku,category_slug,name,brand,subcategory,short_description,specs,badge,image_url,gallery_urls,is_universal,compatible_body_types,is_featured,sort_order").eq("is_active", true).order("sort_order", { ascending: true }).abortSignal(controller.signal),
      client.from("vehicles").select("id,slug,make,model,body_type,year_from,year_to,led_socket_type,bolt_pattern,default_tire_size,is_priority").eq("is_active", true).order("make", { ascending: true }).order("model", { ascending: true }).abortSignal(controller.signal),
      client.from("product_vehicle_compatibility").select("product_id,vehicle_id,year_from,year_to,fitment_notes").abortSignal(controller.signal),
      client.from("before_after_cases").select("id,slug,title,vehicle_make,vehicle_model,vehicle_year,service_category,before_label,after_label,before_image_url,after_image_url,video_url,before_time_sec,after_time_sec,summary,is_featured,sort_order").eq("is_active", true).order("sort_order", { ascending: true }).abortSignal(controller.signal),
    ]);

    if (catRes.error || prodRes.error || vehRes.error || compRes.error || baRes.error) {
      throw catRes.error || prodRes.error || vehRes.error || compRes.error || baRes.error;
    }

    if (!prodRes.data?.length) {
      return { ...FALLBACK_CATALOG, source: "fallback" };
    }

    return {
      categories: catRes.data || FALLBACK_CATALOG.categories,
      products: prodRes.data || FALLBACK_CATALOG.products,
      vehicles: vehRes.data || FALLBACK_CATALOG.vehicles,
      compatibility: compRes.data || FALLBACK_CATALOG.compatibility,
      beforeAfterCases: baRes.data?.length ? baRes.data : FALLBACK_CATALOG.beforeAfterCases,
      source: "supabase",
    };
  } catch (err) {
    console.warn("[Autolujos] Usando catálogo local de respaldo:", err?.message || err);
    return { ...FALLBACK_CATALOG, source: "fallback" };
  } finally {
    clearTimeout(timer);
  }
}

// ============================================================================
// HELPERS DE ADMINISTRACIÓN (/admin)
// ============================================================================

export async function getAdminSession() {
  const client = getSupabaseClient();
  if (!client) return null;
  const { data } = await client.auth.getSession();
  return data?.session || null;
}

export async function signInAdmin(email, password) {
  const client = getSupabaseClient();
  if (!client) throw new Error("Supabase no está configurado en js/config.js.");
  const { data, error } = await client.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data.session;
}

export async function signOutAdmin() {
  const client = getSupabaseClient();
  if (!client) return;
  await client.auth.signOut();
}

export async function checkIsAdmin() {
  const client = getSupabaseClient();
  if (!client) return false;
  const { data: userData } = await client.auth.getUser();
  if (!userData?.user) return false;
  const { data, error } = await client
    .from("admin_users")
    .select("user_id,email,role")
    .eq("user_id", userData.user.id)
    .maybeSingle();
  if (error) return false;
  return Boolean(data);
}

export async function fetchAdminBundle() {
  const client = getSupabaseClient();
  if (!client) throw new Error("Supabase no configurado");

  const [catRes, prodRes, metaRes, vehRes, compRes, baRes] = await Promise.all([
    client.from("categories").select("*").order("sort_order", { ascending: true }),
    client.from("products").select("*").order("sort_order", { ascending: true }),
    client.from("product_internal_meta").select("*"),
    client.from("vehicles").select("*").order("make", { ascending: true }).order("model", { ascending: true }),
    client.from("product_vehicle_compatibility").select("*"),
    client.from("before_after_cases").select("*").order("sort_order", { ascending: true }),
  ]);

  const err = catRes.error || prodRes.error || metaRes.error || vehRes.error || compRes.error || baRes.error;
  if (err) throw err;

  return {
    categories: catRes.data || [],
    products: prodRes.data || [],
    internalMeta: metaRes.data || [],
    vehicles: vehRes.data || [],
    compatibility: compRes.data || [],
    beforeAfterCases: baRes.data || [],
  };
}

export async function upsertProduct(productPayload, internalMetaPayload, compatibilityRows) {
  const client = getSupabaseClient();
  const { data: savedProd, error: prodErr } = await client
    .from("products")
    .upsert(productPayload, { onConflict: productPayload.id ? "id" : "sku" })
    .select()
    .single();
  if (prodErr) throw prodErr;

  if (internalMetaPayload) {
    const metaRow = {
      product_id: savedProd.id,
      reference_price_cop: internalMetaPayload.reference_price_cop ?? null,
      reference_price_alt_cop: internalMetaPayload.reference_price_alt_cop ?? null,
      stock_qty: internalMetaPayload.stock_qty ?? null,
      internal_notes: internalMetaPayload.internal_notes || "",
    };
    const { error: metaErr } = await client
      .from("product_internal_meta")
      .upsert(metaRow, { onConflict: "product_id" });
    if (metaErr) throw metaErr;
  }

  if (Array.isArray(compatibilityRows)) {
    const { error: delErr } = await client
      .from("product_vehicle_compatibility")
      .delete()
      .eq("product_id", savedProd.id);
    if (delErr) throw delErr;

    if (compatibilityRows.length) {
      const seen = new Set();
      const rows = [];
      compatibilityRows.forEach((r) => {
        if (!r.vehicle_id) return;
        const yf = r.year_from != null && r.year_from !== "" ? Number(r.year_from) : null;
        const yt = r.year_to != null && r.year_to !== "" ? Number(r.year_to) : null;
        const dedupKey = `${r.vehicle_id}|${yf ?? ""}|${yt ?? ""}`;
        if (seen.has(dedupKey)) return;
        seen.add(dedupKey);
        rows.push({
          product_id: savedProd.id,
          vehicle_id: r.vehicle_id,
          year_from: yf,
          year_to: yt,
          fitment_notes: r.fitment_notes || "",
        });
      });

      if (rows.length) {
        const { error: insErr } = await client
          .from("product_vehicle_compatibility")
          .insert(rows);
        if (insErr) throw insErr;
      }
    }
  }

  return savedProd;
}

export async function toggleProductActive(productId, isActive) {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from("products")
    .update({ is_active: Boolean(isActive) })
    .eq("id", productId)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function ensureVehiclesRegistered(vehicleItems, existingVehicles = []) {
  const client = getSupabaseClient();
  if (!client) throw new Error("Supabase no configurado");

  const validBodyTypes = new Set(["Automóvil", "Camioneta SUV", "Pick-up"]);
  const bySlug = new Map();
  const byMakeModel = new Map();

  existingVehicles.forEach((v) => {
    if (v.slug) bySlug.set(v.slug.toLowerCase(), v);
    const key = `${String(v.make || "").trim().toLowerCase()}|${String(v.model || "").trim().toLowerCase()}`;
    byMakeModel.set(key, v);
  });

  const vehicleMap = new Map();
  let newlyRegisteredCount = 0;

  for (const item of vehicleItems) {
    const make = String(item.make || "").trim();
    const model = String(item.model || "").trim();
    if (!make || !model) continue;

    const slug = (item.slug || `${make}-${model}`)
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

    const mmKey = `${make.toLowerCase()}|${model.toLowerCase()}`;
    const existing =
      (item.vehicle_id && existingVehicles.find((v) => v.id === item.vehicle_id)) ||
      bySlug.get(slug) ||
      byMakeModel.get(mmKey) ||
      null;

    const reqFrom = Number(item.year_from || 2016);
    const reqTo = Number(item.year_to || 2027);
    const safeFrom = Math.min(reqFrom, reqTo);
    const safeTo = Math.max(reqFrom, reqTo);

    if (existing) {
      const needExpand = safeFrom < existing.year_from || safeTo > existing.year_to;
      if (needExpand) {
        const nextFrom = Math.min(existing.year_from, safeFrom);
        const nextTo = Math.max(existing.year_to, safeTo);
        const { data: updated, error: updErr } = await client
          .from("vehicles")
          .update({ year_from: nextFrom, year_to: nextTo })
          .eq("id", existing.id)
          .select()
          .single();
        if (updErr) throw updErr;
        vehicleMap.set(slug, updated);
        bySlug.set(slug, updated);
      } else {
        vehicleMap.set(slug, existing);
      }
      continue;
    }

    const bodyType = validBodyTypes.has(item.body_type) ? item.body_type : "Automóvil";
    const ledSocket = item.led_socket_type === "1f" || item.led_socket_type === "2f" ? item.led_socket_type : null;

    const payload = {
      slug,
      make,
      model,
      body_type: bodyType,
      year_from: safeFrom,
      year_to: safeTo,
      led_socket_type: ledSocket,
      bolt_pattern: item.bolt_pattern || null,
      default_tire_size: item.default_tire_size || null,
      is_priority: false,
      is_active: true,
    };

    const { data: created, error: insErr } = await client
      .from("vehicles")
      .upsert(payload, { onConflict: "slug" })
      .select()
      .single();
    if (insErr) throw insErr;

    newlyRegisteredCount += 1;
    vehicleMap.set(slug, created);
    bySlug.set(slug, created);
    byMakeModel.set(mmKey, created);
  }

  return { vehicleMap, newlyRegisteredCount };
}

export async function deleteProduct(productId) {
  const client = getSupabaseClient();
  const { error } = await client.from("products").delete().eq("id", productId);
  if (error) throw error;
}

export async function upsertVehicle(vehiclePayload) {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from("vehicles")
    .upsert(vehiclePayload, { onConflict: vehiclePayload.id ? "id" : "slug" })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteVehicle(vehicleId) {
  const client = getSupabaseClient();
  const { error } = await client.from("vehicles").delete().eq("id", vehicleId);
  if (error) throw error;
}

export async function upsertBeforeAfterCase(casePayload) {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from("before_after_cases")
    .upsert(casePayload, { onConflict: casePayload.id ? "id" : "slug" })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteBeforeAfterCase(caseId) {
  const client = getSupabaseClient();
  const { error } = await client.from("before_after_cases").delete().eq("id", caseId);
  if (error) throw error;
}

export async function uploadCatalogImage(file, folder = "products") {
  const client = getSupabaseClient();
  if (!client) throw new Error("Supabase no configurado");

  const webpBlob = await compressImageToWebP(file, 1200, 0.84);
  const safeBase = (file.name || "imagen")
    .replace(/\.[^.]+$/, "")
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, "-")
    .slice(0, 48);
  const path = `${folder}/${Date.now()}-${safeBase}.webp`;

  const { error: upErr } = await client.storage
    .from(APP_CONFIG.storageBucket)
    .upload(path, webpBlob, {
      contentType: "image/webp",
      upsert: true,
    });
  if (upErr) throw upErr;

  const { data } = client.storage.from(APP_CONFIG.storageBucket).getPublicUrl(path);
  return data.publicUrl;
}

async function compressImageToWebP(file, maxWidth = 1200, quality = 0.84) {
  const bitmap = await createImageBitmap(file);
  const ratio = bitmap.width > maxWidth ? maxWidth / bitmap.width : 1;
  const width = Math.round(bitmap.width * ratio);
  const height = Math.round(bitmap.height * ratio);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close?.();

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("No se pudo comprimir la imagen a WebP."))),
      "image/webp",
      quality
    );
  });
}
