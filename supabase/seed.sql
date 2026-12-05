-- ============================================================================
-- AUTOLUJOS VALLEDUPAR — Semilla Inicial Fase 2 (Datos Reales Verificados)
-- ============================================================================

-- 1. Categorías
INSERT INTO public.categories (slug, name, description, sort_order, is_active) VALUES
  ('polarizados', 'Polarizados', 'Películas americanas Blackfilm y Spectra nanocerámico / ultracerámico con tarjeta certificada.', 1, true),
  ('rines', 'Rines', 'Pared de rines deportivos y 4x4 en stock físico.', 2, true),
  ('llantas', 'Llantas', 'Neumáticos HT, AT y MT de marcas líderes.', 3, true),
  ('luces-led', 'Luces LED', 'Kits Aozoom, GX Pro y T6 Turbo con tecnología CANBUS.', 4, true),
  ('timones-gr', 'Timones Toyota GR', 'Timones deportivos en fibra de carbono, carbono forjado y edición LC250.', 5, true),
  ('pantallas-android', 'Pantallas Android', 'Conectividad Apple CarPlay y Android Auto con bisel original.', 6, true),
  ('tapetes', 'Tapetes Termoformados', 'Diseño 3D a la medida contra polvo, agua y barro.', 7, true),
  ('alarmas', 'Alarmas y Bloqueos', 'Seguridad vehicular, módulos elevavidrios y bloqueos centrales.', 8, true),
  ('plumillas', 'Plumillas', 'Barrido silencioso de alta resistencia térmica.', 9, true)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  sort_order = EXCLUDED.sort_order,
  is_active = EXCLUDED.is_active;

-- 2. Vehículos prioritarios en Valledupar (37 modelos)
INSERT INTO public.vehicles (slug, make, model, body_type, year_from, year_to, led_socket_type, bolt_pattern, default_tire_size, is_priority, is_active) VALUES
  -- Toyota
  ('toyota-prado-lc150', 'Toyota', 'Prado', 'Camioneta SUV', 2010, 2023, '1f', '6x139.7', '265/65 R17', true, true),
  ('toyota-prado-lc250', 'Toyota', 'Prado LC250', 'Camioneta SUV', 2024, 2026, '1f', '6x139.7', '265/65 R18', true, true),
  ('toyota-hilux', 'Toyota', 'Hilux', 'Pick-up', 2016, 2026, '2f', '6x139.7', '265/65 R17', true, true),
  ('toyota-fortuner', 'Toyota', 'Fortuner', 'Camioneta SUV', 2016, 2026, '1f', '6x139.7', '265/60 R18', true, true),
  ('toyota-corolla-cross', 'Toyota', 'Corolla Cross', 'Camioneta SUV', 2021, 2026, '1f', '5x114.3', '225/50 R18', true, true),
  ('toyota-corolla', 'Toyota', 'Corolla', 'Automóvil', 2015, 2026, '1f', '5x100', '205/55 R16', true, true),
  ('toyota-rav4', 'Toyota', 'RAV4', 'Camioneta SUV', 2016, 2026, '1f', '5x114.3', '225/65 R17', true, true),
  ('toyota-4runner', 'Toyota', '4Runner', 'Camioneta SUV', 2014, 2026, '1f', '6x139.7', '265/70 R17', true, true),
  -- Chevrolet
  ('chevrolet-captiva', 'Chevrolet', 'Captiva', 'Camioneta SUV', 2019, 2026, '1f', '5x105', '215/60 R17', true, true),
  ('chevrolet-tahoe', 'Chevrolet', 'Tahoe', 'Camioneta SUV', 2015, 2026, '1f', '6x139.7', '275/55 R20', true, true),
  ('chevrolet-tracker', 'Chevrolet', 'Tracker', 'Camioneta SUV', 2020, 2026, '1f', '5x105', '215/55 R17', true, true),
  ('chevrolet-onix', 'Chevrolet', 'Onix', 'Automóvil', 2018, 2026, '2f', '4x100', '195/55 R16', true, true),
  ('chevrolet-trailblazer', 'Chevrolet', 'Trailblazer', 'Camioneta SUV', 2015, 2026, '1f', '6x139.7', '265/60 R18', true, true),
  ('chevrolet-colorado', 'Chevrolet', 'Colorado', 'Pick-up', 2016, 2026, '1f', '6x139.7', '265/65 R17', true, true),
  ('chevrolet-spark-gt', 'Chevrolet', 'Spark GT', 'Automóvil', 2014, 2023, '2f', '4x100', '155/70 R14', true, true),
  -- Mazda
  ('mazda-cx-5', 'Mazda', 'CX-5', 'Camioneta SUV', 2014, 2026, '1f', '5x114.3', '225/55 R19', true, true),
  ('mazda-cx-30', 'Mazda', 'CX-30', 'Camioneta SUV', 2020, 2026, '1f', '5x114.3', '215/55 R18', true, true),
  ('mazda-3', 'Mazda', 'Mazda 3', 'Automóvil', 2014, 2026, '1f', '5x114.3', '215/45 R18', true, true),
  ('mazda-2', 'Mazda', 'Mazda 2', 'Automóvil', 2015, 2026, '2f', '4x100', '185/60 R16', true, true),
  ('mazda-bt-50', 'Mazda', 'BT-50', 'Pick-up', 2016, 2026, '2f', '6x139.7', '265/65 R17', true, true),
  -- Kia
  ('kia-sportage', 'Kia', 'Sportage', 'Camioneta SUV', 2016, 2026, '1f', '5x114.3', '225/60 R17', true, true),
  ('kia-seltos', 'Kia', 'Seltos', 'Camioneta SUV', 2020, 2026, '1f', '5x114.3', '215/60 R17', true, true),
  ('kia-picanto', 'Kia', 'Picanto', 'Automóvil', 2015, 2026, '2f', '4x100', '175/65 R14', true, true),
  ('kia-soluto', 'Kia', 'Soluto', 'Automóvil', 2019, 2026, '2f', '4x100', '175/70 R14', true, true),
  ('kia-sonet', 'Kia', 'Sonet', 'Camioneta SUV', 2021, 2026, '1f', '5x114.3', '215/60 R16', true, true),
  ('kia-rio', 'Kia', 'Rio', 'Automóvil', 2016, 2024, '2f', '4x100', '185/65 R15', true, true),
  -- Renault
  ('renault-duster', 'Renault', 'Duster', 'Camioneta SUV', 2015, 2026, '1f', '5x114.3', '215/65 R16', true, true),
  ('renault-kwid', 'Renault', 'Kwid', 'Automóvil', 2019, 2026, '2f', '3x100', '165/70 R14', true, true),
  ('renault-logan', 'Renault', 'Logan', 'Automóvil', 2015, 2026, '2f', '4x100', '185/65 R15', true, true),
  ('renault-stepway', 'Renault', 'Stepway', 'Automóvil', 2015, 2026, '2f', '4x100', '205/55 R16', true, true),
  ('renault-koleos', 'Renault', 'Koleos', 'Camioneta SUV', 2017, 2026, '1f', '5x114.3', '225/60 R18', true, true),
  ('renault-oroch', 'Renault', 'Oroch', 'Pick-up', 2017, 2026, '1f', '5x114.3', '215/65 R16', true, true),
  -- Ford
  ('ford-escape', 'Ford', 'Escape', 'Camioneta SUV', 2016, 2026, '1f', '5x108', '225/65 R17', true, true),
  ('ford-ranger', 'Ford', 'Ranger', 'Pick-up', 2016, 2026, '1f', '6x139.7', '265/65 R17', true, true),
  ('ford-explorer', 'Ford', 'Explorer', 'Camioneta SUV', 2016, 2026, '1f', '5x114.3', '255/55 R20', true, true),
  ('ford-bronco-sport', 'Ford', 'Bronco Sport', 'Camioneta SUV', 2021, 2026, '1f', '5x108', '225/65 R17', true, true),
  ('ford-f150', 'Ford', 'F-150', 'Pick-up', 2016, 2026, '1f', '6x135', '275/65 R18', true, true)
ON CONFLICT (slug) DO UPDATE SET
  make = EXCLUDED.make,
  model = EXCLUDED.model,
  body_type = EXCLUDED.body_type,
  year_from = EXCLUDED.year_from,
  year_to = EXCLUDED.year_to,
  led_socket_type = EXCLUDED.led_socket_type,
  bolt_pattern = EXCLUDED.bolt_pattern,
  default_tire_size = EXCLUDED.default_tire_size,
  is_priority = EXCLUDED.is_priority,
  is_active = EXCLUDED.is_active;

-- 3. Productos del catálogo (SIN precios públicos)
INSERT INTO public.products (sku, category_slug, name, brand, subcategory, short_description, specs, badge, image_url, is_universal, compatible_body_types, is_featured, sort_order) VALUES
  -- Timones Toyota GR (8 modelos)
  ('GR-CARB-ROJO', 'timones-gr', 'Timón GR Carbono + Franja Roja', 'Toyota GR', 'Carbono GR', 'Fibra de carbono brillo, cuero perforado negro y costura roja.', '{"material":"Fibra de carbono","cat":"carbono"}', 'Carbono GR', 'assets/media/gr/timon-gr-carbono-franja-roja.webp', false, ARRAY['Camioneta SUV','Pick-up'], true, 10),
  ('GR-CARB-FORJ', 'timones-gr', 'Timón GR Carbono Forjado', 'Toyota GR', 'Carbono GR', 'Acabado Forged Carbon deportivo y agarre anatómico.', '{"material":"Carbono forjado","cat":"carbono"}', 'Carbono GR', 'assets/media/gr/timon-gr-carbono-forjado.webp', false, ARRAY['Camioneta SUV','Pick-up'], true, 11),
  ('GR-CARB-CLAS', 'timones-gr', 'Timón GR Fibra de Carbono', 'Toyota GR', 'Carbono GR', 'Tejido carbono clásico con cuero perforado negro.', '{"material":"Fibra de carbono","cat":"carbono"}', 'Carbono GR', 'assets/media/gr/timon-gr-carbono-clasico.webp', false, ARRAY['Camioneta SUV','Pick-up'], false, 12),
  ('GR-CUER-NEG', 'timones-gr', 'Timón GR Cuero Negro Perforado', 'Toyota GR', 'Cuero GR', 'Base plana deportiva all-black con emblema GR.', '{"material":"Cuero perforado","cat":"cuero"}', 'Cuero GR', 'assets/media/gr/timon-gr-cuero-negro.webp', false, ARRAY['Camioneta SUV','Pick-up'], false, 13),
  ('GR-CUER-ROJ', 'timones-gr', 'Timón GR Cuero + Costura Roja', 'Toyota GR', 'Cuero GR', 'Cuero perforado negro con línea superior y pespunte rojo.', '{"material":"Cuero perforado","cat":"cuero"}', 'Cuero GR', 'assets/media/gr/timon-gr-cuero-costura-roja.webp', false, ARRAY['Camioneta SUV','Pick-up'], false, 14),
  ('GR-PIAN-ROJ', 'timones-gr', 'Timón GR Rojo + Piano Black', 'Toyota GR', 'Piano Black', 'Cuero rojo deportivo perforado y negro brillante.', '{"material":"Cuero y Piano Black","cat":"cuero"}', 'Piano Black', 'assets/media/gr/timon-gr-rojo-piano.webp', false, ARRAY['Camioneta SUV','Pick-up'], false, 15),
  ('GR-PIAN-BEI', 'timones-gr', 'Timón GR Beige + Piano Black', 'Toyota GR', 'Piano Black', 'Cuero beige perforado para tapicería clara y negro piano.', '{"material":"Cuero y Piano Black","cat":"cuero"}', 'Piano Black', 'assets/media/gr/timon-gr-beige-piano.webp', false, ARRAY['Camioneta SUV','Pick-up'], false, 16),
  ('GR-PIAN-GRI', 'timones-gr', 'Timón GR Gris Humo + Piano Black', 'Toyota GR', 'Piano Black', 'Cuero gris perforado con apliques metálicos.', '{"material":"Cuero y Piano Black","cat":"cuero"}', 'Piano Black', 'assets/media/gr/timon-gr-gris-piano.webp', false, ARRAY['Camioneta SUV','Pick-up'], false, 17),
  -- Timones Toyota LC250 (3 modelos)
  ('LC250-CARB-ROJ', 'timones-gr', 'Timón Toyota LC250 Carbono + Franja', 'Toyota LC250', 'Prado LC250', 'Emblema retro TOYOTA, carbono brillo y mandos plateados.', '{"material":"Fibra de carbono","cat":"lc250"}', 'Prado LC250', 'assets/media/gr/timon-toyota-lc250-carbono-rojo.webp', false, ARRAY['Camioneta SUV'], true, 18),
  ('LC250-CARB-CLA', 'timones-gr', 'Timón Toyota LC250 Fibra de Carbono', 'Toyota LC250', 'Prado LC250', 'Diseño LC250 en fibra de carbono y cuero perforado.', '{"material":"Fibra de carbono","cat":"lc250"}', 'Prado LC250', 'assets/media/gr/timon-toyota-lc250-carbono.webp', false, ARRAY['Camioneta SUV'], false, 19),
  ('LC250-CUER-NEG', 'timones-gr', 'Timón Toyota LC250 Cuero Negro', 'Toyota LC250', 'Prado LC250', 'Acabado OEM negro mate con mandos multifunción.', '{"material":"Cuero OEM","cat":"lc250"}', 'Prado LC250', 'assets/media/gr/timon-toyota-lc250-cuero.webp', false, ARRAY['Camioneta SUV'], false, 20),

  -- Luces LED (7 referencias reales)
  ('LED-S2-PLUS', 'luces-led', 'Kit LED S2 + Plus', 'S2', 'Estándar', 'Iluminación LED de entrada con 10.000 lúmenes y haz definido.', '{"lumens":10000,"canbus":false,"tech":"Estándar","filaments":["1f","2f"],"note":""}', '10.000 lm', 'assets/media/led-a4.webp', true, ARRAY['Automóvil','Camioneta SUV','Pick-up'], false, 30),
  ('LED-T6-TURBO', 'luces-led', 'Kit LED T6 Turbo CANBUS', 'T6', 'CANBUS', '12.000 lúmenes con sistema CANBUS libre de error en tablero.', '{"lumens":12000,"canbus":true,"tech":"CANBUS","filaments":["1f","2f"],"note":""}', '12.000 lm · CANBUS', 'assets/media/led-a4.webp', true, ARRAY['Automóvil','Camioneta SUV','Pick-up'], false, 31),
  ('LED-GX-PRO', 'luces-led', 'Kit LED GX Pro CANBUS', 'GX Pro', 'CANBUS', '16.000 lúmenes con estabilidad electrónica CANBUS.', '{"lumens":16000,"canbus":true,"tech":"CANBUS","filaments":["1f","2f"],"note":""}', '16.000 lm · CANBUS', 'assets/media/led-a4.webp', true, ARRAY['Automóvil','Camioneta SUV','Pick-up'], false, 32),
  ('LED-AOZOOM-A4', 'luces-led', 'Kit LED Aozoom A4', 'Aozoom', 'CANBUS · 2 años garantía', '16.000 lúmenes reales con corte óptico limpio y 2 años de garantía.', '{"lumens":16000,"canbus":true,"tech":"CANBUS · 2 años garantía","filaments":["1f","2f"],"note":""}', 'Aozoom · 16.000 lm', 'assets/media/led-a4.webp', true, ARRAY['Automóvil','Camioneta SUV','Pick-up'], false, 33),
  ('LED-AOZOOM-A7', 'luces-led', 'Kit LED Aozoom A7', 'Aozoom', 'CANBUS · 2 años garantía', '20.000 lúmenes de alto alcance para carretera y ciudad.', '{"lumens":20000,"canbus":true,"tech":"CANBUS · 2 años garantía","filaments":["1f","2f"],"note":""}', 'Aozoom · 20.000 lm', 'assets/media/led-a7.webp', true, ARRAY['Automóvil','Camioneta SUV','Pick-up'], false, 34),
  ('LED-AOZOOM-A15', 'luces-led', 'Kit LED Aozoom A15 Light King', 'Aozoom', 'CANBUS · 2 años garantía', '30.000 lúmenes Light King: máxima visibilidad nocturna sin encandilar.', '{"lumens":30000,"canbus":true,"tech":"CANBUS · 2 años garantía","filaments":["1f","2f"],"note":"Destacada","highlight":true}', 'MÁS VENDIDO · 30.000 lm', 'assets/media/led-a15.webp', true, ARRAY['Automóvil','Camioneta SUV','Pick-up'], true, 35),
  ('LED-AOZOOM-A20', 'luces-led', 'Kit LED Aozoom A20', 'Aozoom', 'CANBUS · 2 años garantía', '50.000 lúmenes de máxima potencia en conectores de 1 filamento.', '{"lumens":50000,"canbus":true,"tech":"CANBUS · 2 años garantía","filaments":["1f"],"note":"Máxima potencia","highlight":true}', '50.000 lm · 1 Filamento', 'assets/media/led-a15.webp', true, ARRAY['Automóvil','Camioneta SUV','Pick-up'], true, 36),

  -- Polarizados Blackfilm & Spectra (4 gamas)
  ('POL-ECONOMICA', 'polarizados', 'Polarizado Gama Económica (Limosina / Spectra HC)', 'Blackfilm & Spectra', 'Gama Económica', 'Privacidad exterior limpia y protección solar esencial para uso diario en ciudad.', '{"uv":"99% UV","warranty":"Tarjeta certificada"}', 'Entrada', 'assets/media/polarizado-split.webp', true, ARRAY['Automóvil','Camioneta SUV','Pick-up'], false, 40),
  ('POL-MEDIA', 'polarizados', 'Polarizado Gama Media (HD Blackfilm / Nanocerámico)', 'Blackfilm & Spectra', 'Gama Media', 'Mayor rechazo de calor en cabina con visibilidad clara de día y de noche.', '{"uv":"99% UV","tech":"Nanocerámico"}', 'Equilibrio', 'assets/media/polarizado-split.webp', true, ARRAY['Automóvil','Camioneta SUV','Pick-up'], false, 41),
  ('POL-MEDIA-ALTA', 'polarizados', 'Polarizado Gama Media Alta (Ultracerámico)', 'Blackfilm & Spectra', 'Gama Media Alta', 'Barrera térmica avanzada pensada para el clima cálido de Valledupar.', '{"uv":"99% UV","tech":"Ultracerámico"}', 'Destacada', 'assets/media/blackfilm-kit.webp', true, ARRAY['Automóvil','Camioneta SUV','Pick-up'], true, 42),
  ('POL-PREMIUM', 'polarizados', 'Polarizado Gama Premium (Ultraceramic HD Pro / Spectra)', 'Blackfilm & Spectra', 'Gama Premium', 'Máximo rechazo infrarrojo, nitidez óptica HD nocturna y garantía certificada.', '{"uv":"99% UV","warranty":"Hasta 10 años / de por vida"}', 'MÁS PEDIDO', 'assets/media/blackfilm-kit.webp', true, ARRAY['Automóvil','Camioneta SUV','Pick-up'], true, 43),

  -- Rines (4 líneas exhibidas en el local)
  ('RIN-4X4-6X139', 'rines', 'Rines 4x4 / Off-Road 6x139.7', 'Autolujos Valledupar', 'Todoterreno 4x4', 'Rines de alta resistencia para Toyota Prado, Hilux, Fortuner, Tahoe, Ranger y BT-50.', '{"pcd":"6x139.7","sizes":"17\" · 18\" · 20\""}', '4x4 · 6x139.7', 'assets/media/rines-wall-1.webp', false, ARRAY['Camioneta SUV','Pick-up'], true, 50),
  ('RIN-SUV-5X114', 'rines', 'Rines Deportivos SUV 5x114.3', 'Autolujos Valledupar', 'Deportivos', 'Diseños bitono y negro satinado para Mazda CX-5, CX-30, Corolla Cross, Sportage y Duster.', '{"pcd":"5x114.3","sizes":"17\" · 18\" · 19\""}', 'SUV · 5x114.3', 'assets/media/rines-wall-2.webp', false, ARRAY['Automóvil','Camioneta SUV','Pick-up'], true, 51),
  ('RIN-CITY-4X100', 'rines', 'Rines Diamantados Automóvil 4x100', 'Autolujos Valledupar', 'Urbanos', 'Rines livianos en acabado diamantado negro para Onix, Picanto, Logan, Stepway y Mazda 2.', '{"pcd":"4x100","sizes":"14\" · 15\" · 16\""}', 'Auto · 4x100', 'assets/media/rines-wall-4.webp', false, ARRAY['Automóvil'], false, 52),
  ('RIN-FORD-5X108', 'rines', 'Rines Deportivos 5x108 / 5x105', 'Autolujos Valledupar', 'SUV Compacta', 'Opciones en stock físico para Ford Escape, Bronco Sport, Chevrolet Captiva y Tracker.', '{"pcd":"5x108 / 5x105","sizes":"17\" · 18\""}', 'Stock en tienda', 'assets/media/rines-wall-3.webp', false, ARRAY['Camioneta SUV'], false, 53),

  -- Llantas (3 líneas HT / AT / MT)
  ('LLA-HT-CIUDAD', 'llantas', 'Llantas HT Carretera y Ciudad', 'Bridgestone / Michelin / Kumho / Yokohama', 'HT', 'Conducción silenciosa, agarre en mojado y alto kilometraje para uso urbano y viaje.', '{"type":"HT"}', 'HT · Carretera', 'assets/media/interior-rines.webp', true, ARRAY['Automóvil','Camioneta SUV','Pick-up'], false, 60),
  ('LLA-AT-TERRENO', 'llantas', 'Llantas AT Todo Terreno', 'Bridgestone / Yokohama / Kumho', 'AT', 'Balance ideal entre asfalto y trocha para SUV y pick-ups del Cesar.', '{"type":"AT"}', 'AT · Todo Terreno', 'assets/media/interior-rines.webp', true, ARRAY['Camioneta SUV','Pick-up'], true, 61),
  ('LLA-MT-OFFROAD', 'llantas', 'Llantas MT Off-Road Extremo', 'Kumho / Yokohama', 'MT', 'Tacos profundos de tracción agresiva para barro, piedra y trabajo pesado 4x4.', '{"type":"MT"}', 'MT · 4x4', 'assets/media/interior-rines.webp', false, ARRAY['Camioneta SUV','Pick-up'], false, 62),

  -- Pantallas, Tapetes, Alarmas, Plumillas
  ('PANT-ANDROID-CARPLAY', 'pantallas-android', 'Pantalla Android con Apple CarPlay y Android Auto', 'Autolujos Valledupar', 'Multimedia', 'Integración con bisel original, cámara de reversa y mandos al volante.', '{"connectivity":"CarPlay + Android Auto"}', 'Instalación original', 'assets/media/svc-pantallas.webp', true, ARRAY['Automóvil','Camioneta SUV','Pick-up'], true, 70),
  ('TAP-TERMO-3D', 'tapetes', 'Tapetes Termoformados 3D a la Medida', 'Autolujos Valledupar', 'Interior', 'Protección exacta contra polvo, agua y barro con bordes elevados.', '{"fit":"A la medida 3D"}', 'A la medida', 'assets/media/svc-tapetes.webp', true, ARRAY['Automóvil','Camioneta SUV','Pick-up'], false, 71),
  ('ALM-BLOQ-CENTRAL', 'alarmas', 'Alarma Vehicular y Bloqueo Central', 'Autolujos Valledupar', 'Seguridad', 'Protección perimetral, módulo elevavidrios y control remoto inteligente.', '{"security":"Bloqueo + Sensores"}', 'Seguridad', 'assets/media/svc-alarmas.webp', true, ARRAY['Automóvil','Camioneta SUV','Pick-up'], false, 72),
  ('PLUM-SILICONA-HD', 'plumillas', 'Plumillas Limpiaparabrisas Alta Resistencia', 'Autolujos Valledupar', 'Visibilidad', 'Barrido silencioso diseñado para resistir el sol intenso de Valledupar.', '{"material":"Caucho alta resistencia"}', 'Repuesto rápido', 'assets/media/svc-plumillas.webp', true, ARRAY['Automóvil','Camioneta SUV','Pick-up'], false, 73)
ON CONFLICT (sku) DO UPDATE SET
  category_slug = EXCLUDED.category_slug,
  name = EXCLUDED.name,
  brand = EXCLUDED.brand,
  subcategory = EXCLUDED.subcategory,
  short_description = EXCLUDED.short_description,
  specs = EXCLUDED.specs,
  badge = EXCLUDED.badge,
  image_url = EXCLUDED.image_url,
  is_universal = EXCLUDED.is_universal,
  compatible_body_types = EXCLUDED.compatible_body_types,
  is_featured = EXCLUDED.is_featured,
  sort_order = EXCLUDED.sort_order;

-- 4. Matriz de compatibilidad exacta (Timones GR/LC250, Rines por PCD y Llantas 4x4)
-- Limpiar compatibilidad previa de los SKUs semilla para mantener idempotencia limpia
DELETE FROM public.product_vehicle_compatibility pvc
USING public.products p
WHERE pvc.product_id = p.id
  AND p.sku IN (
    'GR-CARB-ROJO','GR-CARB-FORJ','GR-CARB-CLAS','GR-CUER-NEG','GR-CUER-ROJ',
    'GR-PIAN-ROJ','GR-PIAN-BEI','GR-PIAN-GRI',
    'LC250-CARB-ROJ','LC250-CARB-CLA','LC250-CUER-NEG',
    'RIN-4X4-6X139','RIN-SUV-5X114','RIN-CITY-4X100','RIN-FORD-5X108','LLA-MT-OFFROAD'
  );

-- Timones GR -> Prado LC150 (2010-2023), Hilux (2016-2026), Fortuner (2016-2026), 4Runner (2014-2026)
INSERT INTO public.product_vehicle_compatibility (product_id, vehicle_id, year_from, year_to, fitment_notes)
SELECT p.id, v.id, v.year_from, v.year_to, 'Ajuste plug & play · Conserva mandos originales y airbag'
FROM public.products p
CROSS JOIN public.vehicles v
WHERE p.sku IN ('GR-CARB-ROJO','GR-CARB-FORJ','GR-CARB-CLAS','GR-CUER-NEG','GR-CUER-ROJ','GR-PIAN-ROJ','GR-PIAN-BEI','GR-PIAN-GRI')
  AND v.slug IN ('toyota-prado-lc150','toyota-hilux','toyota-fortuner','toyota-4runner');

-- Timones LC250 -> Prado LC250 (2024-2026)
INSERT INTO public.product_vehicle_compatibility (product_id, vehicle_id, year_from, year_to, fitment_notes)
SELECT p.id, v.id, 2024, 2026, 'Edición exclusiva Prado LC250 · Conserva mandos multifunción'
FROM public.products p
CROSS JOIN public.vehicles v
WHERE p.sku IN ('LC250-CARB-ROJ','LC250-CARB-CLA','LC250-CUER-NEG')
  AND v.slug = 'toyota-prado-lc250';

-- Rines 6x139.7
INSERT INTO public.product_vehicle_compatibility (product_id, vehicle_id, year_from, year_to, fitment_notes)
SELECT p.id, v.id, v.year_from, v.year_to, 'Apernadura exacta 6x139.7 · Instalación y balanceo en taller'
FROM public.products p
CROSS JOIN public.vehicles v
WHERE p.sku = 'RIN-4X4-6X139'
  AND v.bolt_pattern = '6x139.7';

-- Rines 5x114.3
INSERT INTO public.product_vehicle_compatibility (product_id, vehicle_id, year_from, year_to, fitment_notes)
SELECT p.id, v.id, v.year_from, v.year_to, 'Apernadura exacta 5x114.3 · Variedad de diseños en pared de rines'
FROM public.products p
CROSS JOIN public.vehicles v
WHERE p.sku = 'RIN-SUV-5X114'
  AND v.bolt_pattern = '5x114.3';

-- Rines 4x100
INSERT INTO public.product_vehicle_compatibility (product_id, vehicle_id, year_from, year_to, fitment_notes)
SELECT p.id, v.id, v.year_from, v.year_to, 'Apernadura exacta 4x100 · Medida 14", 15" o 16"'
FROM public.products p
CROSS JOIN public.vehicles v
WHERE p.sku = 'RIN-CITY-4X100'
  AND v.bolt_pattern = '4x100';

-- Rines 5x108 / 5x105
INSERT INTO public.product_vehicle_compatibility (product_id, vehicle_id, year_from, year_to, fitment_notes)
SELECT p.id, v.id, v.year_from, v.year_to, 'Apernadura compatible en stock físico'
FROM public.products p
CROSS JOIN public.vehicles v
WHERE p.sku = 'RIN-FORD-5X108'
  AND v.bolt_pattern IN ('5x108', '5x105');

-- Llantas MT 4x4
INSERT INTO public.product_vehicle_compatibility (product_id, vehicle_id, year_from, year_to, fitment_notes)
SELECT p.id, v.id, v.year_from, v.year_to, 'Recomendada para configuración 4x4 / Pick-up'
FROM public.products p
CROSS JOIN public.vehicles v
WHERE p.sku = 'LLA-MT-OFFROAD'
  AND v.slug IN ('toyota-prado-lc150','toyota-prado-lc250','toyota-hilux','toyota-fortuner','toyota-4runner','ford-ranger','ford-f150','chevrolet-tahoe','chevrolet-colorado','chevrolet-trailblazer','mazda-bt-50');

-- 5. Metadatos privados (Precios referenciales internos — NUNCA visibles al público)
INSERT INTO public.product_internal_meta (product_id, reference_price_cop, reference_price_alt_cop, internal_notes)
SELECT id,
  CASE sku
    WHEN 'POL-ECONOMICA' THEN 180000
    WHEN 'POL-MEDIA' THEN 280000
    WHEN 'POL-MEDIA-ALTA' THEN 380000
    WHEN 'POL-PREMIUM' THEN 450000
    WHEN 'LED-S2-PLUS' THEN 100000
    WHEN 'LED-GX-PRO' THEN 140000
    WHEN 'LED-T6-TURBO' THEN 170000
    WHEN 'LED-AOZOOM-A4' THEN 180000
    WHEN 'LED-AOZOOM-A7' THEN 250000
    WHEN 'LED-AOZOOM-A15' THEN 300000
    WHEN 'LED-AOZOOM-A20' THEN 400000
    ELSE NULL
  END,
  CASE sku
    WHEN 'POL-ECONOMICA' THEN 250000
    WHEN 'POL-MEDIA' THEN 320000
    WHEN 'POL-MEDIA-ALTA' THEN 400000
    WHEN 'POL-PREMIUM' THEN 500000
    WHEN 'LED-S2-PLUS' THEN 120000
    WHEN 'LED-GX-PRO' THEN 150000
    WHEN 'LED-T6-TURBO' THEN 180000
    WHEN 'LED-AOZOOM-A4' THEN 200000
    WHEN 'LED-AOZOOM-A7' THEN 280000
    WHEN 'LED-AOZOOM-A15' THEN 400000
    ELSE NULL
  END,
  'Referencia interna Fase 1 (sujeto a vehículo / 1 o 2 filamentos).'
FROM public.products
WHERE sku IN (
  'POL-ECONOMICA','POL-MEDIA','POL-MEDIA-ALTA','POL-PREMIUM',
  'LED-S2-PLUS','LED-GX-PRO','LED-T6-TURBO','LED-AOZOOM-A4','LED-AOZOOM-A7','LED-AOZOOM-A15','LED-AOZOOM-A20'
)
ON CONFLICT (product_id) DO UPDATE SET
  reference_price_cop = EXCLUDED.reference_price_cop,
  reference_price_alt_cop = EXCLUDED.reference_price_alt_cop,
  internal_notes = EXCLUDED.internal_notes;

-- 6. Casos reales Antes / Después
INSERT INTO public.before_after_cases (
  slug, title, vehicle_make, vehicle_model, vehicle_year, service_category,
  before_label, after_label, before_image_url, after_image_url,
  video_url, before_time_sec, after_time_sec, summary, is_featured, sort_order, is_active
) VALUES
  (
    'tahoe-led-exploradoras',
    'Chevrolet Tahoe — Luces LED Aozoom + Exploradoras',
    'Chevrolet', 'Tahoe', 2020, 'Luces LED',
    'Antes · Ópticas apagadas', 'Después · Full LED + Exploradoras',
    'assets/media/before-after/tahoe-before.webp',
    'assets/media/before-after/tahoe-after.webp',
    'assets/media/videos/chevrolet-tahoe-led.mp4', 1, 7,
    'Cambio completo a iluminación LED blanca de alto alcance con exploradoras integradas sin testigo en tablero.',
    true, 1, true
  ),
  (
    'captiva-a15-light-king',
    'Chevrolet Captiva — Kit Doble LED Aozoom A15',
    'Chevrolet', 'Captiva', 2022, 'Luces LED',
    'Antes · Frente original', 'Después · Aozoom A15 (30.000 lm)',
    'assets/media/before-after/captiva-before.webp',
    'assets/media/before-after/captiva-after.webp',
    'assets/media/videos/chevrolet-captiva-a15-completo.mp4', 11, 19,
    'Reemplazo de bombillos halógenos por kit doble LED Aozoom A15 Light King con proyector definido.',
    true, 2, true
  ),
  (
    'escape-polarizado-hd',
    'Ford Escape — Polarizado HD Exterior vs. Interior',
    'Ford', 'Escape', 2023, 'Polarizados',
    'Exterior · Privacidad total', 'Interior · Claridad óptica HD',
    'assets/media/before-after/escape-before.webp',
    'assets/media/before-after/escape-after.webp',
    'assets/media/videos/ford-escape-polarizado.mp4', 19, 11,
    'Privacidad oscura desde afuera sin sacrificar nitidez visual hacia la calle desde la cabina.',
    true, 3, true
  ),
  (
    'kwid-polarizado-blackfilm',
    'Renault Kwid — Polarizado Blackfilm',
    'Renault', 'Kwid', 2023, 'Polarizados',
    'Exterior · Tono profundo', 'Interior · Visión limpia',
    'assets/media/before-after/kwid-before.webp',
    'assets/media/before-after/kwid-after.webp',
    'assets/media/videos/renault-kwid-polarizado.mp4', 1, 25,
    'Instalación limpia con protección solar 99% UV y visibilidad clara hacia el exterior en Valledupar.',
    true, 4, true
  ),
  (
    'corolla-cross-nanoceramico',
    'Toyota Corolla Cross — Polarizado Nanocerámico',
    'Toyota', 'Corolla Cross', 2024, 'Polarizados',
    'Proceso · Termoformado en taller', 'Resultado · Acabado sin burbujas',
    'assets/media/before-after/corolla-before.webp',
    'assets/media/before-after/corolla-after.webp',
    'assets/media/videos/toyota-corolla-cross-polarizado.mp4', 36, 54,
    'Moldeado térmico de precisión y acabado certificado libre de burbujas en vidrio panorámico y laterales.',
    true, 5, true
  )
ON CONFLICT (slug) DO UPDATE SET
  title = EXCLUDED.title,
  vehicle_make = EXCLUDED.vehicle_make,
  vehicle_model = EXCLUDED.vehicle_model,
  vehicle_year = EXCLUDED.vehicle_year,
  service_category = EXCLUDED.service_category,
  before_label = EXCLUDED.before_label,
  after_label = EXCLUDED.after_label,
  before_image_url = EXCLUDED.before_image_url,
  after_image_url = EXCLUDED.after_image_url,
  video_url = EXCLUDED.video_url,
  before_time_sec = EXCLUDED.before_time_sec,
  after_time_sec = EXCLUDED.after_time_sec,
  summary = EXCLUDED.summary,
  is_featured = EXCLUDED.is_featured,
  sort_order = EXCLUDED.sort_order,
  is_active = EXCLUDED.is_active;
