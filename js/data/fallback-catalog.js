// Respaldo local estructurado (espejo del seed verificado en Supabase).
// CERO precios públicos: toda cotización se dirige a WhatsApp.

const CATEGORIES = [
  { slug: "polarizados", name: "Polarizados", description: "Películas americanas Blackfilm y Spectra nanocerámico / ultracerámico con tarjeta certificada.", sort_order: 1, is_active: true },
  { slug: "rines", name: "Rines", description: "Pared de rines deportivos y 4x4 en stock físico.", sort_order: 2, is_active: true },
  { slug: "llantas", name: "Llantas", description: "Neumáticos HT, AT y MT de marcas líderes.", sort_order: 3, is_active: true },
  { slug: "luces-led", name: "Luces LED", description: "Kits Aozoom, GX Pro y T6 Turbo con tecnología CANBUS.", sort_order: 4, is_active: true },
  { slug: "timones-gr", name: "Timones Toyota GR", description: "Timones deportivos en fibra de carbono, carbono forjado y edición LC250.", sort_order: 5, is_active: true },
  { slug: "pantallas-android", name: "Pantallas Android", description: "Conectividad Apple CarPlay y Android Auto con bisel original.", sort_order: 6, is_active: true },
  { slug: "tapetes", name: "Tapetes Termoformados", description: "Diseño 3D a la medida contra polvo, agua y barro.", sort_order: 7, is_active: true },
  { slug: "alarmas", name: "Alarmas y Bloqueos", description: "Seguridad vehicular, módulos elevavidrios y bloqueos centrales.", sort_order: 8, is_active: true },
  { slug: "plumillas", name: "Plumillas", description: "Barrido silencioso de alta resistencia térmica.", sort_order: 9, is_active: true },
];

const VEHICLES = [
  { id: "v-toyota-prado-lc150", slug: "toyota-prado-lc150", make: "Toyota", model: "Prado", body_type: "Camioneta SUV", year_from: 2010, year_to: 2023, led_socket_type: "1f", bolt_pattern: "6x139.7", default_tire_size: "265/65 R17", is_priority: true, is_active: true },
  { id: "v-toyota-prado-lc250", slug: "toyota-prado-lc250", make: "Toyota", model: "Prado LC250", body_type: "Camioneta SUV", year_from: 2024, year_to: 2026, led_socket_type: "1f", bolt_pattern: "6x139.7", default_tire_size: "265/65 R18", is_priority: true, is_active: true },
  { id: "v-toyota-hilux", slug: "toyota-hilux", make: "Toyota", model: "Hilux", body_type: "Pick-up", year_from: 2016, year_to: 2026, led_socket_type: "2f", bolt_pattern: "6x139.7", default_tire_size: "265/65 R17", is_priority: true, is_active: true },
  { id: "v-toyota-fortuner", slug: "toyota-fortuner", make: "Toyota", model: "Fortuner", body_type: "Camioneta SUV", year_from: 2016, year_to: 2026, led_socket_type: "1f", bolt_pattern: "6x139.7", default_tire_size: "265/60 R18", is_priority: true, is_active: true },
  { id: "v-toyota-corolla-cross", slug: "toyota-corolla-cross", make: "Toyota", model: "Corolla Cross", body_type: "Camioneta SUV", year_from: 2021, year_to: 2026, led_socket_type: "1f", bolt_pattern: "5x114.3", default_tire_size: "225/50 R18", is_priority: true, is_active: true },
  { id: "v-toyota-corolla", slug: "toyota-corolla", make: "Toyota", model: "Corolla", body_type: "Automóvil", year_from: 2015, year_to: 2026, led_socket_type: "1f", bolt_pattern: "5x100", default_tire_size: "205/55 R16", is_priority: true, is_active: true },
  { id: "v-toyota-rav4", slug: "toyota-rav4", make: "Toyota", model: "RAV4", body_type: "Camioneta SUV", year_from: 2016, year_to: 2026, led_socket_type: "1f", bolt_pattern: "5x114.3", default_tire_size: "225/65 R17", is_priority: true, is_active: true },
  { id: "v-toyota-4runner", slug: "toyota-4runner", make: "Toyota", model: "4Runner", body_type: "Camioneta SUV", year_from: 2014, year_to: 2026, led_socket_type: "1f", bolt_pattern: "6x139.7", default_tire_size: "265/70 R17", is_priority: true, is_active: true },

  { id: "v-chevrolet-captiva", slug: "chevrolet-captiva", make: "Chevrolet", model: "Captiva", body_type: "Camioneta SUV", year_from: 2019, year_to: 2026, led_socket_type: "1f", bolt_pattern: "5x105", default_tire_size: "215/60 R17", is_priority: true, is_active: true },
  { id: "v-chevrolet-tahoe", slug: "chevrolet-tahoe", make: "Chevrolet", model: "Tahoe", body_type: "Camioneta SUV", year_from: 2015, year_to: 2026, led_socket_type: "1f", bolt_pattern: "6x139.7", default_tire_size: "275/55 R20", is_priority: true, is_active: true },
  { id: "v-chevrolet-tracker", slug: "chevrolet-tracker", make: "Chevrolet", model: "Tracker", body_type: "Camioneta SUV", year_from: 2020, year_to: 2026, led_socket_type: "1f", bolt_pattern: "5x105", default_tire_size: "215/55 R17", is_priority: true, is_active: true },
  { id: "v-chevrolet-onix", slug: "chevrolet-onix", make: "Chevrolet", model: "Onix", body_type: "Automóvil", year_from: 2018, year_to: 2026, led_socket_type: "2f", bolt_pattern: "4x100", default_tire_size: "195/55 R16", is_priority: true, is_active: true },
  { id: "v-chevrolet-trailblazer", slug: "chevrolet-trailblazer", make: "Chevrolet", model: "Trailblazer", body_type: "Camioneta SUV", year_from: 2015, year_to: 2026, led_socket_type: "1f", bolt_pattern: "6x139.7", default_tire_size: "265/60 R18", is_priority: true, is_active: true },
  { id: "v-chevrolet-colorado", slug: "chevrolet-colorado", make: "Chevrolet", model: "Colorado", body_type: "Pick-up", year_from: 2016, year_to: 2026, led_socket_type: "1f", bolt_pattern: "6x139.7", default_tire_size: "265/65 R17", is_priority: true, is_active: true },
  { id: "v-chevrolet-spark-gt", slug: "chevrolet-spark-gt", make: "Chevrolet", model: "Spark GT", body_type: "Automóvil", year_from: 2014, year_to: 2023, led_socket_type: "2f", bolt_pattern: "4x100", default_tire_size: "155/70 R14", is_priority: true, is_active: true },

  { id: "v-mazda-cx5", slug: "mazda-cx-5", make: "Mazda", model: "CX-5", body_type: "Camioneta SUV", year_from: 2014, year_to: 2026, led_socket_type: "1f", bolt_pattern: "5x114.3", default_tire_size: "225/55 R19", is_priority: true, is_active: true },
  { id: "v-mazda-cx30", slug: "mazda-cx-30", make: "Mazda", model: "CX-30", body_type: "Camioneta SUV", year_from: 2020, year_to: 2026, led_socket_type: "1f", bolt_pattern: "5x114.3", default_tire_size: "215/55 R18", is_priority: true, is_active: true },
  { id: "v-mazda-3", slug: "mazda-3", make: "Mazda", model: "Mazda 3", body_type: "Automóvil", year_from: 2014, year_to: 2026, led_socket_type: "1f", bolt_pattern: "5x114.3", default_tire_size: "215/45 R18", is_priority: true, is_active: true },
  { id: "v-mazda-2", slug: "mazda-2", make: "Mazda", model: "Mazda 2", body_type: "Automóvil", year_from: 2015, year_to: 2026, led_socket_type: "2f", bolt_pattern: "4x100", default_tire_size: "185/60 R16", is_priority: true, is_active: true },
  { id: "v-mazda-bt50", slug: "mazda-bt-50", make: "Mazda", model: "BT-50", body_type: "Pick-up", year_from: 2016, year_to: 2026, led_socket_type: "2f", bolt_pattern: "6x139.7", default_tire_size: "265/65 R17", is_priority: true, is_active: true },

  { id: "v-kia-sportage", slug: "kia-sportage", make: "Kia", model: "Sportage", body_type: "Camioneta SUV", year_from: 2016, year_to: 2026, led_socket_type: "1f", bolt_pattern: "5x114.3", default_tire_size: "225/60 R17", is_priority: true, is_active: true },
  { id: "v-kia-seltos", slug: "kia-seltos", make: "Kia", model: "Seltos", body_type: "Camioneta SUV", year_from: 2020, year_to: 2026, led_socket_type: "1f", bolt_pattern: "5x114.3", default_tire_size: "215/60 R17", is_priority: true, is_active: true },
  { id: "v-kia-picanto", slug: "kia-picanto", make: "Kia", model: "Picanto", body_type: "Automóvil", year_from: 2015, year_to: 2026, led_socket_type: "2f", bolt_pattern: "4x100", default_tire_size: "175/65 R14", is_priority: true, is_active: true },
  { id: "v-kia-soluto", slug: "kia-soluto", make: "Kia", model: "Soluto", body_type: "Automóvil", year_from: 2019, year_to: 2026, led_socket_type: "2f", bolt_pattern: "4x100", default_tire_size: "175/70 R14", is_priority: true, is_active: true },
  { id: "v-kia-sonet", slug: "kia-sonet", make: "Kia", model: "Sonet", body_type: "Camioneta SUV", year_from: 2021, year_to: 2026, led_socket_type: "1f", bolt_pattern: "5x114.3", default_tire_size: "215/60 R16", is_priority: true, is_active: true },
  { id: "v-kia-rio", slug: "kia-rio", make: "Kia", model: "Rio", body_type: "Automóvil", year_from: 2016, year_to: 2024, led_socket_type: "2f", bolt_pattern: "4x100", default_tire_size: "185/65 R15", is_priority: true, is_active: true },

  { id: "v-renault-duster", slug: "renault-duster", make: "Renault", model: "Duster", body_type: "Camioneta SUV", year_from: 2015, year_to: 2026, led_socket_type: "1f", bolt_pattern: "5x114.3", default_tire_size: "215/65 R16", is_priority: true, is_active: true },
  { id: "v-renault-kwid", slug: "renault-kwid", make: "Renault", model: "Kwid", body_type: "Automóvil", year_from: 2019, year_to: 2026, led_socket_type: "2f", bolt_pattern: "3x100", default_tire_size: "165/70 R14", is_priority: true, is_active: true },
  { id: "v-renault-logan", slug: "renault-logan", make: "Renault", model: "Logan", body_type: "Automóvil", year_from: 2015, year_to: 2026, led_socket_type: "2f", bolt_pattern: "4x100", default_tire_size: "185/65 R15", is_priority: true, is_active: true },
  { id: "v-renault-stepway", slug: "renault-stepway", make: "Renault", model: "Stepway", body_type: "Automóvil", year_from: 2015, year_to: 2026, led_socket_type: "2f", bolt_pattern: "4x100", default_tire_size: "205/55 R16", is_priority: true, is_active: true },
  { id: "v-renault-koleos", slug: "renault-koleos", make: "Renault", model: "Koleos", body_type: "Camioneta SUV", year_from: 2017, year_to: 2026, led_socket_type: "1f", bolt_pattern: "5x114.3", default_tire_size: "225/60 R18", is_priority: true, is_active: true },
  { id: "v-renault-oroch", slug: "renault-oroch", make: "Renault", model: "Oroch", body_type: "Pick-up", year_from: 2017, year_to: 2026, led_socket_type: "1f", bolt_pattern: "5x114.3", default_tire_size: "215/65 R16", is_priority: true, is_active: true },

  { id: "v-ford-escape", slug: "ford-escape", make: "Ford", model: "Escape", body_type: "Camioneta SUV", year_from: 2016, year_to: 2026, led_socket_type: "1f", bolt_pattern: "5x108", default_tire_size: "225/65 R17", is_priority: true, is_active: true },
  { id: "v-ford-ranger", slug: "ford-ranger", make: "Ford", model: "Ranger", body_type: "Pick-up", year_from: 2016, year_to: 2026, led_socket_type: "1f", bolt_pattern: "6x139.7", default_tire_size: "265/65 R17", is_priority: true, is_active: true },
  { id: "v-ford-explorer", slug: "ford-explorer", make: "Ford", model: "Explorer", body_type: "Camioneta SUV", year_from: 2016, year_to: 2026, led_socket_type: "1f", bolt_pattern: "5x114.3", default_tire_size: "255/55 R20", is_priority: true, is_active: true },
  { id: "v-ford-bronco-sport", slug: "ford-bronco-sport", make: "Ford", model: "Bronco Sport", body_type: "Camioneta SUV", year_from: 2021, year_to: 2026, led_socket_type: "1f", bolt_pattern: "5x108", default_tire_size: "225/65 R17", is_priority: true, is_active: true },
  { id: "v-ford-f150", slug: "ford-f150", make: "Ford", model: "F-150", body_type: "Pick-up", year_from: 2016, year_to: 2026, led_socket_type: "1f", bolt_pattern: "6x135", default_tire_size: "275/65 R18", is_priority: true, is_active: true },
];

const PRODUCTS = [
  { id: "p-gr-carb-rojo", sku: "GR-CARB-ROJO", category_slug: "timones-gr", name: "Timón GR Carbono + Franja Roja", brand: "Toyota GR", subcategory: "Carbono GR", short_description: "Fibra de carbono brillo, cuero perforado negro y costura roja.", specs: { material: "Fibra de carbono", cat: "carbono" }, badge: "Carbono GR", image_url: "assets/media/gr/timon-gr-carbono-franja-roja.webp", is_universal: false, compatible_body_types: ["Camioneta SUV", "Pick-up"], is_featured: true, is_active: true, sort_order: 10 },
  { id: "p-gr-carb-forj", sku: "GR-CARB-FORJ", category_slug: "timones-gr", name: "Timón GR Carbono Forjado", brand: "Toyota GR", subcategory: "Carbono GR", short_description: "Acabado Forged Carbon deportivo y agarre anatómico.", specs: { material: "Carbono forjado", cat: "carbono" }, badge: "Carbono GR", image_url: "assets/media/gr/timon-gr-carbono-forjado.webp", is_universal: false, compatible_body_types: ["Camioneta SUV", "Pick-up"], is_featured: true, is_active: true, sort_order: 11 },
  { id: "p-gr-carb-clas", sku: "GR-CARB-CLAS", category_slug: "timones-gr", name: "Timón GR Fibra de Carbono", brand: "Toyota GR", subcategory: "Carbono GR", short_description: "Tejido carbono clásico con cuero perforado negro.", specs: { material: "Fibra de carbono", cat: "carbono" }, badge: "Carbono GR", image_url: "assets/media/gr/timon-gr-carbono-clasico.webp", is_universal: false, compatible_body_types: ["Camioneta SUV", "Pick-up"], is_featured: false, is_active: true, sort_order: 12 },
  { id: "p-gr-cuer-neg", sku: "GR-CUER-NEG", category_slug: "timones-gr", name: "Timón GR Cuero Negro Perforado", brand: "Toyota GR", subcategory: "Cuero GR", short_description: "Base plana deportiva all-black con emblema GR.", specs: { material: "Cuero perforado", cat: "cuero" }, badge: "Cuero GR", image_url: "assets/media/gr/timon-gr-cuero-negro.webp", is_universal: false, compatible_body_types: ["Camioneta SUV", "Pick-up"], is_featured: false, is_active: true, sort_order: 13 },
  { id: "p-gr-cuer-roj", sku: "GR-CUER-ROJ", category_slug: "timones-gr", name: "Timón GR Cuero + Costura Roja", brand: "Toyota GR", subcategory: "Cuero GR", short_description: "Cuero perforado negro con línea superior y pespunte rojo.", specs: { material: "Cuero perforado", cat: "cuero" }, badge: "Cuero GR", image_url: "assets/media/gr/timon-gr-cuero-costura-roja.webp", is_universal: false, compatible_body_types: ["Camioneta SUV", "Pick-up"], is_featured: false, is_active: true, sort_order: 14 },
  { id: "p-gr-pian-roj", sku: "GR-PIAN-ROJ", category_slug: "timones-gr", name: "Timón GR Rojo + Piano Black", brand: "Toyota GR", subcategory: "Piano Black", short_description: "Cuero rojo deportivo perforado y negro brillante.", specs: { material: "Cuero y Piano Black", cat: "cuero" }, badge: "Piano Black", image_url: "assets/media/gr/timon-gr-rojo-piano.webp", is_universal: false, compatible_body_types: ["Camioneta SUV", "Pick-up"], is_featured: false, is_active: true, sort_order: 15 },
  { id: "p-gr-pian-bei", sku: "GR-PIAN-BEI", category_slug: "timones-gr", name: "Timón GR Beige + Piano Black", brand: "Toyota GR", subcategory: "Piano Black", short_description: "Cuero beige perforado para tapicería clara y negro piano.", specs: { material: "Cuero y Piano Black", cat: "cuero" }, badge: "Piano Black", image_url: "assets/media/gr/timon-gr-beige-piano.webp", is_universal: false, compatible_body_types: ["Camioneta SUV", "Pick-up"], is_featured: false, is_active: true, sort_order: 16 },
  { id: "p-gr-pian-gri", sku: "GR-PIAN-GRI", category_slug: "timones-gr", name: "Timón GR Gris Humo + Piano Black", brand: "Toyota GR", subcategory: "Piano Black", short_description: "Cuero gris perforado con apliques metálicos.", specs: { material: "Cuero y Piano Black", cat: "cuero" }, badge: "Piano Black", image_url: "assets/media/gr/timon-gr-gris-piano.webp", is_universal: false, compatible_body_types: ["Camioneta SUV", "Pick-up"], is_featured: false, is_active: true, sort_order: 17 },
  { id: "p-lc250-carb-roj", sku: "LC250-CARB-ROJ", category_slug: "timones-gr", name: "Timón Toyota LC250 Carbono + Franja", brand: "Toyota LC250", subcategory: "Prado LC250", short_description: "Emblema retro TOYOTA, carbono brillo y mandos plateados.", specs: { material: "Fibra de carbono", cat: "lc250" }, badge: "Prado LC250", image_url: "assets/media/gr/timon-toyota-lc250-carbono-rojo.webp", is_universal: false, compatible_body_types: ["Camioneta SUV"], is_featured: true, is_active: true, sort_order: 18 },
  { id: "p-lc250-carb-cla", sku: "LC250-CARB-CLA", category_slug: "timones-gr", name: "Timón Toyota LC250 Fibra de Carbono", brand: "Toyota LC250", subcategory: "Prado LC250", short_description: "Diseño LC250 en fibra de carbono y cuero perforado.", specs: { material: "Fibra de carbono", cat: "lc250" }, badge: "Prado LC250", image_url: "assets/media/gr/timon-toyota-lc250-carbono.webp", is_universal: false, compatible_body_types: ["Camioneta SUV"], is_featured: false, is_active: true, sort_order: 19 },
  { id: "p-lc250-cuer-neg", sku: "LC250-CUER-NEG", category_slug: "timones-gr", name: "Timón Toyota LC250 Cuero Negro", brand: "Toyota LC250", subcategory: "Prado LC250", short_description: "Acabado OEM negro mate con mandos multifunción.", specs: { material: "Cuero OEM", cat: "lc250" }, badge: "Prado LC250", image_url: "assets/media/gr/timon-toyota-lc250-cuero.webp", is_universal: false, compatible_body_types: ["Camioneta SUV"], is_featured: false, is_active: true, sort_order: 20 },

  { id: "p-led-s2", sku: "LED-S2-PLUS", category_slug: "luces-led", name: "Kit LED S2 + Plus", brand: "S2", subcategory: "Estándar", short_description: "Iluminación LED de entrada con 10.000 lúmenes y haz definido.", specs: { lumens: 10000, canbus: false, tech: "Estándar", filaments: ["1f", "2f"], note: "" }, badge: "10.000 lm", image_url: "assets/media/led-a4.webp", is_universal: true, compatible_body_types: ["Automóvil", "Camioneta SUV", "Pick-up"], is_featured: false, is_active: true, sort_order: 30 },
  { id: "p-led-t6", sku: "LED-T6-TURBO", category_slug: "luces-led", name: "Kit LED T6 Turbo CANBUS", brand: "T6", subcategory: "CANBUS", short_description: "12.000 lúmenes con sistema CANBUS libre de error en tablero.", specs: { lumens: 12000, canbus: true, tech: "CANBUS", filaments: ["1f", "2f"], note: "" }, badge: "12.000 lm · CANBUS", image_url: "assets/media/led-a4.webp", is_universal: true, compatible_body_types: ["Automóvil", "Camioneta SUV", "Pick-up"], is_featured: false, is_active: true, sort_order: 31 },
  { id: "p-led-gx", sku: "LED-GX-PRO", category_slug: "luces-led", name: "Kit LED GX Pro CANBUS", brand: "GX Pro", subcategory: "CANBUS", short_description: "16.000 lúmenes con estabilidad electrónica CANBUS.", specs: { lumens: 16000, canbus: true, tech: "CANBUS", filaments: ["1f", "2f"], note: "" }, badge: "16.000 lm · CANBUS", image_url: "assets/media/led-a4.webp", is_universal: true, compatible_body_types: ["Automóvil", "Camioneta SUV", "Pick-up"], is_featured: false, is_active: true, sort_order: 32 },
  { id: "p-led-a4", sku: "LED-AOZOOM-A4", category_slug: "luces-led", name: "Kit LED Aozoom A4", brand: "Aozoom", subcategory: "CANBUS · 2 años garantía", short_description: "16.000 lúmenes reales con corte óptico limpio y 2 años de garantía.", specs: { lumens: 16000, canbus: true, tech: "CANBUS · 2 años garantía", filaments: ["1f", "2f"], note: "" }, badge: "Aozoom · 16.000 lm", image_url: "assets/media/led-a4.webp", is_universal: true, compatible_body_types: ["Automóvil", "Camioneta SUV", "Pick-up"], is_featured: false, is_active: true, sort_order: 33 },
  { id: "p-led-a7", sku: "LED-AOZOOM-A7", category_slug: "luces-led", name: "Kit LED Aozoom A7", brand: "Aozoom", subcategory: "CANBUS · 2 años garantía", short_description: "20.000 lúmenes de alto alcance para carretera y ciudad.", specs: { lumens: 20000, canbus: true, tech: "CANBUS · 2 años garantía", filaments: ["1f", "2f"], note: "" }, badge: "Aozoom · 20.000 lm", image_url: "assets/media/led-a7.webp", is_universal: true, compatible_body_types: ["Automóvil", "Camioneta SUV", "Pick-up"], is_featured: false, is_active: true, sort_order: 34 },
  { id: "p-led-a15", sku: "LED-AOZOOM-A15", category_slug: "luces-led", name: "Kit LED Aozoom A15 Light King", brand: "Aozoom", subcategory: "CANBUS · 2 años garantía", short_description: "30.000 lúmenes Light King: máxima visibilidad nocturna sin encandilar.", specs: { lumens: 30000, canbus: true, tech: "CANBUS · 2 años garantía", filaments: ["1f", "2f"], note: "Destacada", highlight: true }, badge: "MÁS VENDIDO · 30.000 lm", image_url: "assets/media/led-a15.webp", is_universal: true, compatible_body_types: ["Automóvil", "Camioneta SUV", "Pick-up"], is_featured: true, is_active: true, sort_order: 35 },
  { id: "p-led-a20", sku: "LED-AOZOOM-A20", category_slug: "luces-led", name: "Kit LED Aozoom A20", brand: "Aozoom", subcategory: "CANBUS · 2 años garantía", short_description: "50.000 lúmenes de máxima potencia en conectores de 1 filamento.", specs: { lumens: 50000, canbus: true, tech: "CANBUS · 2 años garantía", filaments: ["1f"], note: "Máxima potencia", highlight: true }, badge: "50.000 lm · 1 Filamento", image_url: "assets/media/led-a15.webp", is_universal: true, compatible_body_types: ["Automóvil", "Camioneta SUV", "Pick-up"], is_featured: true, is_active: true, sort_order: 36 },

  { id: "p-pol-eco", sku: "POL-ECONOMICA", category_slug: "polarizados", name: "Polarizado Gama Económica (Limosina / Spectra HC)", brand: "Blackfilm & Spectra", subcategory: "Gama Económica", short_description: "Privacidad exterior limpia y protección solar esencial para uso diario en ciudad.", specs: { uv: "99% UV", warranty: "Tarjeta certificada" }, badge: "Entrada", image_url: "assets/media/polarizado-split.webp", is_universal: true, compatible_body_types: ["Automóvil", "Camioneta SUV", "Pick-up"], is_featured: false, is_active: true, sort_order: 40 },
  { id: "p-pol-med", sku: "POL-MEDIA", category_slug: "polarizados", name: "Polarizado Gama Media (HD Blackfilm / Nanocerámico)", brand: "Blackfilm & Spectra", subcategory: "Gama Media", short_description: "Mayor rechazo de calor en cabina con visibilidad clara de día y de noche.", specs: { uv: "99% UV", tech: "Nanocerámico" }, badge: "Equilibrio", image_url: "assets/media/polarizado-split.webp", is_universal: true, compatible_body_types: ["Automóvil", "Camioneta SUV", "Pick-up"], is_featured: false, is_active: true, sort_order: 41 },
  { id: "p-pol-med-alta", sku: "POL-MEDIA-ALTA", category_slug: "polarizados", name: "Polarizado Gama Media Alta (Ultracerámico)", brand: "Blackfilm & Spectra", subcategory: "Gama Media Alta", short_description: "Barrera térmica avanzada pensada para el clima cálido de Valledupar.", specs: { uv: "99% UV", tech: "Ultracerámico" }, badge: "Destacada", image_url: "assets/media/blackfilm-kit.webp", is_universal: true, compatible_body_types: ["Automóvil", "Camioneta SUV", "Pick-up"], is_featured: true, is_active: true, sort_order: 42 },
  { id: "p-pol-prem", sku: "POL-PREMIUM", category_slug: "polarizados", name: "Polarizado Gama Premium (Ultraceramic HD Pro / Spectra)", brand: "Blackfilm & Spectra", subcategory: "Gama Premium", short_description: "Máximo rechazo infrarrojo, nitidez óptica HD nocturna y garantía certificada.", specs: { uv: "99% UV", warranty: "Hasta 10 años / de por vida" }, badge: "MÁS PEDIDO", image_url: "assets/media/blackfilm-kit.webp", is_universal: true, compatible_body_types: ["Automóvil", "Camioneta SUV", "Pick-up"], is_featured: true, is_active: true, sort_order: 43 },

  { id: "p-rin-6x139", sku: "RIN-4X4-6X139", category_slug: "rines", name: "Rines 4x4 / Off-Road 6x139.7", brand: "Autolujos Valledupar", subcategory: "Todoterreno 4x4", short_description: "Rines de alta resistencia para Toyota Prado, Hilux, Fortuner, Tahoe, Ranger y BT-50.", specs: { pcd: "6x139.7", sizes: '17" · 18" · 20"' }, badge: "4x4 · 6x139.7", image_url: "assets/media/rines-wall-1.webp", is_universal: false, compatible_body_types: ["Camioneta SUV", "Pick-up"], is_featured: true, is_active: true, sort_order: 50 },
  { id: "p-rin-5x114", sku: "RIN-SUV-5X114", category_slug: "rines", name: "Rines Deportivos SUV 5x114.3", brand: "Autolujos Valledupar", subcategory: "Deportivos", short_description: "Diseños bitono y negro satinado para Mazda CX-5, CX-30, Corolla Cross, Sportage y Duster.", specs: { pcd: "5x114.3", sizes: '17" · 18" · 19"' }, badge: "SUV · 5x114.3", image_url: "assets/media/rines-wall-2.webp", is_universal: false, compatible_body_types: ["Automóvil", "Camioneta SUV", "Pick-up"], is_featured: true, is_active: true, sort_order: 51 },
  { id: "p-rin-4x100", sku: "RIN-CITY-4X100", category_slug: "rines", name: "Rines Diamantados Automóvil 4x100", brand: "Autolujos Valledupar", subcategory: "Urbanos", short_description: "Rines livianos en acabado diamantado negro para Onix, Picanto, Logan, Stepway y Mazda 2.", specs: { pcd: "4x100", sizes: '14" · 15" · 16"' }, badge: "Auto · 4x100", image_url: "assets/media/rines-wall-4.webp", is_universal: false, compatible_body_types: ["Automóvil"], is_featured: false, is_active: true, sort_order: 52 },
  { id: "p-rin-5x108", sku: "RIN-FORD-5X108", category_slug: "rines", name: "Rines Deportivos 5x108 / 5x105", brand: "Autolujos Valledupar", subcategory: "SUV Compacta", short_description: "Opciones en stock físico para Ford Escape, Bronco Sport, Chevrolet Captiva y Tracker.", specs: { pcd: "5x108 / 5x105", sizes: '17" · 18"' }, badge: "Stock en tienda", image_url: "assets/media/rines-wall-3.webp", is_universal: false, compatible_body_types: ["Camioneta SUV"], is_featured: false, is_active: true, sort_order: 53 },

  { id: "p-lla-ht", sku: "LLA-HT-CIUDAD", category_slug: "llantas", name: "Llantas HT Carretera y Ciudad", brand: "Bridgestone / Michelin / Kumho / Yokohama", subcategory: "HT", short_description: "Conducción silenciosa, agarre en mojado y alto kilometraje para uso urbano y viaje.", specs: { type: "HT" }, badge: "HT · Carretera", image_url: "assets/media/interior-rines.webp", is_universal: true, compatible_body_types: ["Automóvil", "Camioneta SUV", "Pick-up"], is_featured: false, is_active: true, sort_order: 60 },
  { id: "p-lla-at", sku: "LLA-AT-TERRENO", category_slug: "llantas", name: "Llantas AT Todo Terreno", brand: "Bridgestone / Yokohama / Kumho", subcategory: "AT", short_description: "Balance ideal entre asfalto y trocha para SUV y pick-ups del Cesar.", specs: { type: "AT" }, badge: "AT · Todo Terreno", image_url: "assets/media/interior-rines.webp", is_universal: true, compatible_body_types: ["Camioneta SUV", "Pick-up"], is_featured: true, is_active: true, sort_order: 61 },
  { id: "p-lla-mt", sku: "LLA-MT-OFFROAD", category_slug: "llantas", name: "Llantas MT Off-Road Extremo", brand: "Kumho / Yokohama", subcategory: "MT", short_description: "Tacos profundos de tracción agresiva para barro, piedra y trabajo pesado 4x4.", specs: { type: "MT" }, badge: "MT · 4x4", image_url: "assets/media/interior-rines.webp", is_universal: false, compatible_body_types: ["Camioneta SUV", "Pick-up"], is_featured: false, is_active: true, sort_order: 62 },

  { id: "p-pant-android", sku: "PANT-ANDROID-CARPLAY", category_slug: "pantallas-android", name: "Pantalla Android con Apple CarPlay y Android Auto", brand: "Autolujos Valledupar", subcategory: "Multimedia", short_description: "Integración con bisel original, cámara de reversa y mandos al volante.", specs: { connectivity: "CarPlay + Android Auto" }, badge: "Instalación original", image_url: "assets/media/svc-pantallas.webp", is_universal: true, compatible_body_types: ["Automóvil", "Camioneta SUV", "Pick-up"], is_featured: true, is_active: true, sort_order: 70 },
  { id: "p-tap-3d", sku: "TAP-TERMO-3D", category_slug: "tapetes", name: "Tapetes Termoformados 3D a la Medida", brand: "Autolujos Valledupar", subcategory: "Interior", short_description: "Protección exacta contra polvo, agua y barro con bordes elevados.", specs: { fit: "A la medida 3D" }, badge: "A la medida", image_url: "assets/media/svc-tapetes.webp", is_universal: true, compatible_body_types: ["Automóvil", "Camioneta SUV", "Pick-up"], is_featured: false, is_active: true, sort_order: 71 },
  { id: "p-alm-bloq", sku: "ALM-BLOQ-CENTRAL", category_slug: "alarmas", name: "Alarma Vehicular y Bloqueo Central", brand: "Autolujos Valledupar", subcategory: "Seguridad", short_description: "Protección perimetral, módulo elevavidrios y control remoto inteligente.", specs: { security: "Bloqueo + Sensores" }, badge: "Seguridad", image_url: "assets/media/svc-alarmas.webp", is_universal: true, compatible_body_types: ["Automóvil", "Camioneta SUV", "Pick-up"], is_featured: false, is_active: true, sort_order: 72 },
  { id: "p-plum-hd", sku: "PLUM-SILICONA-HD", category_slug: "plumillas", name: "Plumillas Limpiaparabrisas Alta Resistencia", brand: "Autolujos Valledupar", subcategory: "Visibilidad", short_description: "Barrido silencioso diseñado para resistir el sol intenso de Valledupar.", specs: { material: "Caucho alta resistencia" }, badge: "Repuesto rápido", image_url: "assets/media/svc-plumillas.webp", is_universal: true, compatible_body_types: ["Automóvil", "Camioneta SUV", "Pick-up"], is_featured: false, is_active: true, sort_order: 73 },
];

const COMPATIBILITY = [];
const grIds = ["p-gr-carb-rojo","p-gr-carb-forj","p-gr-carb-clas","p-gr-cuer-neg","p-gr-cuer-roj","p-gr-pian-roj","p-gr-pian-bei","p-gr-pian-gri"];
const grVehicles = ["v-toyota-prado-lc150","v-toyota-hilux","v-toyota-fortuner","v-toyota-4runner"];
grIds.forEach((pid) => {
  grVehicles.forEach((vid) => {
    const v = VEHICLES.find((x) => x.id === vid);
    COMPATIBILITY.push({ product_id: pid, vehicle_id: vid, year_from: v.year_from, year_to: v.year_to, fitment_notes: "Ajuste plug & play · Conserva mandos originales y airbag" });
  });
});
["p-lc250-carb-roj","p-lc250-carb-cla","p-lc250-cuer-neg"].forEach((pid) => {
  COMPATIBILITY.push({ product_id: pid, vehicle_id: "v-toyota-prado-lc250", year_from: 2024, year_to: 2026, fitment_notes: "Edición exclusiva Prado LC250 · Conserva mandos multifunción" });
});
VEHICLES.forEach((v) => {
  if (v.bolt_pattern === "6x139.7") {
    COMPATIBILITY.push({ product_id: "p-rin-6x139", vehicle_id: v.id, year_from: v.year_from, year_to: v.year_to, fitment_notes: "Apernadura exacta 6x139.7 · Instalación y balanceo en taller" });
  } else if (v.bolt_pattern === "5x114.3") {
    COMPATIBILITY.push({ product_id: "p-rin-5x114", vehicle_id: v.id, year_from: v.year_from, year_to: v.year_to, fitment_notes: "Apernadura exacta 5x114.3 · Variedad de diseños en pared de rines" });
  } else if (v.bolt_pattern === "4x100") {
    COMPATIBILITY.push({ product_id: "p-rin-4x100", vehicle_id: v.id, year_from: v.year_from, year_to: v.year_to, fitment_notes: 'Apernadura exacta 4x100 · Medida 14", 15" o 16"' });
  } else if (v.bolt_pattern === "5x108" || v.bolt_pattern === "5x105") {
    COMPATIBILITY.push({ product_id: "p-rin-5x108", vehicle_id: v.id, year_from: v.year_from, year_to: v.year_to, fitment_notes: "Apernadura compatible en stock físico" });
  }
});
["v-toyota-prado-lc150","v-toyota-prado-lc250","v-toyota-hilux","v-toyota-fortuner","v-toyota-4runner","v-ford-ranger","v-ford-f150","v-chevrolet-tahoe","v-chevrolet-colorado","v-chevrolet-trailblazer","v-mazda-bt50"].forEach((vid) => {
  const v = VEHICLES.find((x) => x.id === vid);
  COMPATIBILITY.push({ product_id: "p-lla-mt", vehicle_id: vid, year_from: v.year_from, year_to: v.year_to, fitment_notes: "Recomendada para configuración 4x4 / Pick-up" });
});

const BEFORE_AFTER_CASES = [
  {
    id: "ba-tahoe",
    slug: "tahoe-led-exploradoras",
    title: "Chevrolet Tahoe — Luces LED Aozoom + Exploradoras",
    vehicle_make: "Chevrolet",
    vehicle_model: "Tahoe",
    vehicle_year: 2020,
    service_category: "Luces LED",
    before_label: "Antes · Ópticas apagadas",
    after_label: "Después · Full LED + Exploradoras",
    before_image_url: "assets/media/before-after/tahoe-before.webp",
    after_image_url: "assets/media/before-after/tahoe-after.webp",
    video_url: "assets/media/videos/chevrolet-tahoe-led.mp4",
    before_time_sec: 1,
    after_time_sec: 7,
    summary: "Cambio completo a iluminación LED blanca de alto alcance con exploradoras integradas sin testigo en tablero.",
    is_featured: true,
    sort_order: 1,
    is_active: true,
  },
  {
    id: "ba-captiva",
    slug: "captiva-a15-light-king",
    title: "Chevrolet Captiva — Kit Doble LED Aozoom A15",
    vehicle_make: "Chevrolet",
    vehicle_model: "Captiva",
    vehicle_year: 2022,
    service_category: "Luces LED",
    before_label: "Antes · Frente original",
    after_label: "Después · Aozoom A15 (30.000 lm)",
    before_image_url: "assets/media/before-after/captiva-before.webp",
    after_image_url: "assets/media/before-after/captiva-after.webp",
    video_url: "assets/media/videos/chevrolet-captiva-a15-completo.mp4",
    before_time_sec: 11,
    after_time_sec: 19,
    summary: "Reemplazo de bombillos halógenos por kit doble LED Aozoom A15 Light King con proyector definido.",
    is_featured: true,
    sort_order: 2,
    is_active: true,
  },
  {
    id: "ba-escape",
    slug: "escape-polarizado-hd",
    title: "Ford Escape — Polarizado HD Exterior vs. Interior",
    vehicle_make: "Ford",
    vehicle_model: "Escape",
    vehicle_year: 2023,
    service_category: "Polarizados",
    before_label: "Exterior · Privacidad total",
    after_label: "Interior · Claridad óptica HD",
    before_image_url: "assets/media/before-after/escape-before.webp",
    after_image_url: "assets/media/before-after/escape-after.webp",
    video_url: "assets/media/videos/ford-escape-polarizado.mp4",
    before_time_sec: 19,
    after_time_sec: 11,
    summary: "Privacidad oscura desde afuera sin sacrificar nitidez visual hacia la calle desde la cabina.",
    is_featured: true,
    sort_order: 3,
    is_active: true,
  },
  {
    id: "ba-kwid",
    slug: "kwid-polarizado-blackfilm",
    title: "Renault Kwid — Polarizado Blackfilm",
    vehicle_make: "Renault",
    vehicle_model: "Kwid",
    vehicle_year: 2023,
    service_category: "Polarizados",
    before_label: "Exterior · Tono profundo",
    after_label: "Interior · Visión limpia",
    before_image_url: "assets/media/before-after/kwid-before.webp",
    after_image_url: "assets/media/before-after/kwid-after.webp",
    video_url: "assets/media/videos/renault-kwid-polarizado.mp4",
    before_time_sec: 1,
    after_time_sec: 25,
    summary: "Instalación limpia con protección solar 99% UV y visibilidad clara hacia el exterior en Valledupar.",
    is_featured: true,
    sort_order: 4,
    is_active: true,
  },
  {
    id: "ba-corolla",
    slug: "corolla-cross-nanoceramico",
    title: "Toyota Corolla Cross — Polarizado Nanocerámico",
    vehicle_make: "Toyota",
    vehicle_model: "Corolla Cross",
    vehicle_year: 2024,
    service_category: "Polarizados",
    before_label: "Proceso · Termoformado en taller",
    after_label: "Resultado · Acabado sin burbujas",
    before_image_url: "assets/media/before-after/corolla-before.webp",
    after_image_url: "assets/media/before-after/corolla-after.webp",
    video_url: "assets/media/videos/toyota-corolla-cross-polarizado.mp4",
    before_time_sec: 36,
    after_time_sec: 54,
    summary: "Moldeado térmico de precisión y acabado certificado libre de burbujas en vidrio panorámico y laterales.",
    is_featured: true,
    sort_order: 5,
    is_active: true,
  },
];

export const FALLBACK_CATALOG = {
  categories: CATEGORIES,
  vehicles: VEHICLES,
  products: PRODUCTS,
  compatibility: COMPATIBILITY,
  beforeAfterCases: BEFORE_AFTER_CASES,
};
