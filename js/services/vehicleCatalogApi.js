import { VEHICLE_REFERENCE_DB } from "../data/vehicle-reference.js";

export const PRIORITY_MAKES = [
  "Toyota",
  "Chevrolet",
  "Mazda",
  "Kia",
  "Renault",
  "Ford",
  "Nissan",
  "Hyundai",
  "Suzuki",
  "Volkswagen",
  "Mitsubishi",
  "Honda",
  "BYD",
  "Jeep",
];

const NHTSA_CACHE_KEY = "autolujos_nhtsa_models_v1";
const VALID_BODY_TYPES = new Set(["Automóvil", "Camioneta SUV", "Pick-up"]);
const MAX_YEAR = Math.max(2027, new Date().getFullYear() + 1);

export function normalizeText(str) {
  return String(str || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export function buildVehicleSlug(make, model) {
  return `${normalizeText(make)}-${normalizeText(model)}`
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function normalizeBodyType(raw, modelName = "") {
  if (VALID_BODY_TYPES.has(raw)) return raw;
  const hay = normalizeText(`${raw || ""} ${modelName}`);
  if (
    /\b(pickup|pick-up|truck|f-150|f-250|f-350|f150|f250|tacoma|tundra|ranger|hilux|silverado|sierra|colorado|ridgeline|frontier|gladiator|maverick|ram 1500|ram 2500|l200|triton|amarok|bt-50|bt50|oroch|montana|hunter|poer|tunland|musso)\b/.test(
      hay
    )
  ) {
    return "Pick-up";
  }
  if (
    /\b(suv|4runner|rav4|cr-v|crv|hr-v|hrv|zr-v|cx-3|cx-30|cx-5|cx-50|cx-60|cx-9|cx-90|x1|x2|x3|x4|x5|x6|x7|q2|q3|q5|q7|q8|gl|gla|glb|glc|gle|gls|tahoe|suburban|explorer|escape|bronco|wrangler|highlander|pilot|pathfinder|rogue|x-trail|qashqai|kicks|tucson|santa fe|palisade|creta|kona|sportage|sorento|seltos|sonet|telluride|tiguan|taos|t-cross|nivus|atlas|teramont|touareg|cayenne|macan|defender|range rover|evoque|discovery|duster|koleos|kardian|arkana|captiva|tracker|trailblazer|equinox|blazer|traverse|prado|fortuner|land cruiser|montero|outlander|forester|crosstrek|outback|vitara|jimny|s-cross|xc40|xc60|xc90|ex30|tiggo|jolion|haval|tank)\b/.test(
      hay
    )
  ) {
    return "Camioneta SUV";
  }
  return "Automóvil";
}

function formatCleanModelName(raw) {
  return String(raw || "")
    .trim()
    .replace(/\s+/g, " ");
}

function readSessionCache() {
  try {
    const raw = sessionStorage.getItem(NHTSA_CACHE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function writeSessionCache(cacheObj) {
  try {
    sessionStorage.setItem(NHTSA_CACHE_KEY, JSON.stringify(cacheObj));
  } catch {
    // Ignorar si el almacenamiento está lleno o bloqueado
  }
}

export function createVehicleDirectory({ catalogVehicles = [] } = {}) {
  const entriesByKey = new Map();
  const fetchedNhtsaMakes = new Set();
  const nhtsaMemoryCache = readSessionCache();

  function addEntry(raw, origin) {
    const make = String(raw.make || "").trim();
    const model = formatCleanModelName(raw.model);
    if (!make || !model) return null;

    const key = `${normalizeText(make)}|${normalizeText(model)}`;
    const existing = entriesByKey.get(key);
    const slug = raw.slug || buildVehicleSlug(make, model);
    const yearFrom = Number(raw.year_from || 2015);
    const yearTo = Number(raw.year_to || MAX_YEAR);

    if (existing) {
      // Si ya existe en catálogo, mantener su vehicle_id y enriquecer metadatos faltantes
      if (origin === "catalog" && raw.id) {
        existing.vehicle_id = raw.id;
        existing.origin = "catalog";
      }
      if (!existing.aliases.length && Array.isArray(raw.aliases)) {
        existing.aliases = raw.aliases;
      }
      if (!existing.bolt_pattern && raw.bolt_pattern) existing.bolt_pattern = raw.bolt_pattern;
      if (!existing.led_socket_type && raw.led_socket_type) existing.led_socket_type = raw.led_socket_type;
      if (!existing.default_tire_size && raw.default_tire_size) existing.default_tire_size = raw.default_tire_size;
      existing.year_from = Math.min(existing.year_from, yearFrom);
      existing.year_to = Math.max(existing.year_to, yearTo);
      return existing;
    }

    const entry = {
      key,
      slug,
      vehicle_id: origin === "catalog" ? raw.id || null : null,
      make,
      model,
      aliases: Array.isArray(raw.aliases) ? raw.aliases : [],
      body_type: normalizeBodyType(raw.body_type, model),
      year_from: Math.min(yearFrom, yearTo),
      year_to: Math.max(yearFrom, yearTo),
      led_socket_type: raw.led_socket_type || null,
      bolt_pattern: raw.bolt_pattern || null,
      default_tire_size: raw.default_tire_size || null,
      origin, // "catalog" | "reference" | "nhtsa_vpic" | "custom"
      _normMake: normalizeText(make),
      _normModel: normalizeText(model),
      _normAliases: (Array.isArray(raw.aliases) ? raw.aliases : []).map(normalizeText),
    };

    entriesByKey.set(key, entry);
    return entry;
  }

  // 1. Cargar vehículos ya registrados en Supabase `public.vehicles`
  catalogVehicles.forEach((v) => addEntry(v, "catalog"));

  // 2. Cargar base de datos maestra curada (300+ modelos actualizados)
  VEHICLE_REFERENCE_DB.forEach((v) => addEntry(v, "reference"));

  function getAllEntries() {
    return Array.from(entriesByKey.values());
  }

  function getMakesList() {
    const counts = new Map();
    const displayNames = new Map();

    entriesByKey.forEach((entry) => {
      const norm = entry._normMake;
      counts.set(norm, (counts.get(norm) || 0) + 1);
      if (!displayNames.has(norm)) displayNames.set(norm, entry.make);
    });

    const priorityNorm = PRIORITY_MAKES.map(normalizeText);
    return Array.from(counts.keys())
      .map((norm) => ({
        make: displayNames.get(norm),
        norm,
        count: counts.get(norm),
        priorityIndex: priorityNorm.indexOf(norm),
      }))
      .sort((a, b) => {
        if (a.priorityIndex !== -1 && b.priorityIndex !== -1) return a.priorityIndex - b.priorityIndex;
        if (a.priorityIndex !== -1) return -1;
        if (b.priorityIndex !== -1) return 1;
        return a.make.localeCompare(b.make, "es");
      });
  }

  function searchMakes(query = "", limit = 24) {
    const q = normalizeText(query);
    const all = getMakesList();
    if (!q) return all.slice(0, limit);

    return all
      .filter((m) => m.norm.includes(q))
      .sort((a, b) => {
        const aStarts = a.norm.startsWith(q) ? 0 : 1;
        const bStarts = b.norm.startsWith(q) ? 0 : 1;
        if (aStarts !== bStarts) return aStarts - bStarts;
        if (a.priorityIndex !== -1 && b.priorityIndex !== -1) return a.priorityIndex - b.priorityIndex;
        if (a.priorityIndex !== -1) return -1;
        if (b.priorityIndex !== -1) return 1;
        return a.make.localeCompare(b.make, "es");
      })
      .slice(0, limit);
  }

  function scoreModelMatch(entry, q) {
    if (!q) {
      let base = entry.origin === "catalog" ? 30 : entry.origin === "reference" ? 20 : 5;
      const pIdx = PRIORITY_MAKES.map(normalizeText).indexOf(entry._normMake);
      if (pIdx !== -1) base += 15 - pIdx;
      return base;
    }

    const full = `${entry._normMake} ${entry._normModel}`;
    let score = 0;

    if (entry._normModel === q) score = 120;
    else if (entry._normModel.startsWith(q)) score = 100;
    else if (entry._normAliases.some((a) => a === q)) score = 95;
    else if (entry._normAliases.some((a) => a.startsWith(q))) score = 85;
    else if (full.startsWith(q)) score = 80;
    else if (entry._normModel.includes(q)) score = 70;
    else if (entry._normAliases.some((a) => a.includes(q))) score = 60;
    else if (full.includes(q)) score = 50;

    if (!score) return 0;
    if (entry.origin === "catalog") score += 12;
    else if (entry.origin === "reference") score += 6;
    return score;
  }

  function searchModels({ query = "", make = "", limit = 36 } = {}) {
    const q = normalizeText(query);
    const normMake = normalizeText(make);
    const results = [];

    entriesByKey.forEach((entry) => {
      if (normMake && entry._normMake !== normMake) return;
      const score = scoreModelMatch(entry, q);
      if (score > 0) {
        results.push({ entry, score });
      }
    });

    results.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      if (a.entry._normMake !== b.entry._normMake) {
        return a.entry.make.localeCompare(b.entry.make, "es");
      }
      return a.entry.model.localeCompare(b.entry.model, "es");
    });

    return results.slice(0, limit).map((r) => r.entry);
  }

  function getByBoltPattern(pcd) {
    const target = normalizeText(pcd);
    return getAllEntries().filter((e) => normalizeText(e.bolt_pattern) === target);
  }

  function getTopModelsForMake(make, limit = 12) {
    return searchModels({ make, query: "", limit });
  }

  function getStats() {
    let catalogCount = 0;
    let referenceCount = 0;
    let nhtsaCount = 0;
    const makes = new Set();

    entriesByKey.forEach((e) => {
      makes.add(e._normMake);
      if (e.origin === "catalog") catalogCount += 1;
      else if (e.origin === "reference") referenceCount += 1;
      else if (e.origin === "nhtsa_vpic") nhtsaCount += 1;
    });

    return {
      catalogCount,
      referenceCount,
      nhtsaCount,
      totalModels: entriesByKey.size,
      totalMakes: makes.size,
    };
  }

  async function fetchNhtsaModelsForMake(make) {
    const cleanMake = String(make || "").trim();
    if (!cleanMake) return { added: 0, fromCache: true };

    const normMake = normalizeText(cleanMake);
    if (fetchedNhtsaMakes.has(normMake)) {
      return { added: 0, fromCache: true };
    }

    // Revisar caché de sesión primero
    if (Array.isArray(nhtsaMemoryCache[normMake])) {
      let added = 0;
      nhtsaMemoryCache[normMake].forEach((modelName) => {
        const key = `${normMake}|${normalizeText(modelName)}`;
        if (!entriesByKey.has(key)) {
          addEntry(
            {
              make: cleanMake,
              model: modelName,
              body_type: normalizeBodyType("", modelName),
              year_from: 2015,
              year_to: MAX_YEAR,
            },
            "nhtsa_vpic"
          );
          added += 1;
        }
      });
      fetchedNhtsaMakes.add(normMake);
      return { added, fromCache: true };
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4500);

    try {
      const url = `https://vpic.nhtsa.dot.gov/api/vehicles/GetModelsForMake/${encodeURIComponent(
        cleanMake
      )}?format=json`;
      const res = await fetch(url, { signal: controller.signal });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      const rows = Array.isArray(json?.Results) ? json.Results : [];

      const modelNames = [];
      let added = 0;

      rows.forEach((row) => {
        const modelName = formatCleanModelName(row?.Model_Name);
        if (!modelName || modelName.length > 48) return;
        modelNames.push(modelName);

        const key = `${normMake}|${normalizeText(modelName)}`;
        if (!entriesByKey.has(key)) {
          addEntry(
            {
              make: cleanMake,
              model: modelName,
              body_type: normalizeBodyType("", modelName),
              year_from: 2015,
              year_to: MAX_YEAR,
            },
            "nhtsa_vpic"
          );
          added += 1;
        }
      });

      fetchedNhtsaMakes.add(normMake);
      nhtsaMemoryCache[normMake] = modelNames;
      writeSessionCache(nhtsaMemoryCache);

      return { added, fromCache: false };
    } catch {
      fetchedNhtsaMakes.add(normMake);
      return { added: 0, error: true };
    } finally {
      clearTimeout(timer);
    }
  }

  function buildCustomVehicle({ make, model, body_type = "Automóvil", year_from = 2016, year_to = MAX_YEAR }) {
    const cleanMake = String(make || "").trim();
    const cleanModel = formatCleanModelName(model);
    const yf = Math.min(Number(year_from || 2016), Number(year_to || MAX_YEAR));
    const yt = Math.max(Number(year_from || 2016), Number(year_to || MAX_YEAR));
    return addEntry(
      {
        slug: buildVehicleSlug(cleanMake, cleanModel),
        make: cleanMake,
        model: cleanModel,
        body_type: normalizeBodyType(body_type, cleanModel),
        year_from: yf,
        year_to: yt,
      },
      "custom"
    );
  }

  return {
    getStats,
    getMakesList,
    searchMakes,
    searchModels,
    getByBoltPattern,
    getTopModelsForMake,
    fetchNhtsaModelsForMake,
    buildCustomVehicle,
    findExact(make, model) {
      const key = `${normalizeText(make)}|${normalizeText(model)}`;
      return entriesByKey.get(key) || null;
    },
  };
}
