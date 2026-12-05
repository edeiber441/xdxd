-- ============================================================================
-- AUTOLUJOS VALLEDUPAR — Esquema Fase 2 (PostgreSQL + Supabase Auth + RLS)
-- Política estricta: CERO precios públicos en tablas expuestas a `anon`.
-- ============================================================================

CREATE SCHEMA IF NOT EXISTS private;

-- 1. Tabla de administradores autorizados
CREATE TABLE IF NOT EXISTS public.admin_users (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text UNIQUE NOT NULL,
  role text NOT NULL DEFAULT 'admin',
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Función auxiliar en esquema privado (no expuesto en Data API)
CREATE OR REPLACE FUNCTION private.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_users au
    WHERE au.user_id = (SELECT auth.uid())
  );
$$;

REVOKE ALL ON SCHEMA private FROM PUBLIC;
GRANT USAGE ON SCHEMA private TO authenticated;
REVOKE ALL ON FUNCTION private.is_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION private.is_admin() TO authenticated;

-- Trigger reusable para updated_at
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- 2. Categorías oficiales
CREATE TABLE IF NOT EXISTS public.categories (
  slug text PRIMARY KEY,
  name text NOT NULL,
  description text NOT NULL DEFAULT '',
  sort_order int NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 3. Productos públicos (SIN precios ni costos internos)
CREATE TABLE IF NOT EXISTS public.products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sku text UNIQUE NOT NULL,
  category_slug text NOT NULL REFERENCES public.categories(slug) ON UPDATE CASCADE,
  name text NOT NULL,
  brand text NOT NULL DEFAULT 'Autolujos Valledupar',
  subcategory text NOT NULL DEFAULT '',
  short_description text NOT NULL DEFAULT '',
  specs jsonb NOT NULL DEFAULT '{}'::jsonb,
  badge text,
  image_url text NOT NULL,
  gallery_urls text[] NOT NULL DEFAULT '{}',
  is_universal boolean NOT NULL DEFAULT false,
  compatible_body_types text[] NOT NULL DEFAULT ARRAY['Automóvil', 'Camioneta SUV', 'Pick-up'],
  is_featured boolean NOT NULL DEFAULT false,
  is_active boolean NOT NULL DEFAULT true,
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_products_updated_at ON public.products;
CREATE TRIGGER trg_products_updated_at
  BEFORE UPDATE ON public.products
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 4. Metadatos internos privados (precios referenciales / stock — solo Admin)
CREATE TABLE IF NOT EXISTS public.product_internal_meta (
  product_id uuid PRIMARY KEY REFERENCES public.products(id) ON DELETE CASCADE,
  reference_price_cop int,
  reference_price_alt_cop int,
  stock_qty int,
  internal_notes text NOT NULL DEFAULT '',
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_product_internal_meta_updated_at ON public.product_internal_meta;
CREATE TRIGGER trg_product_internal_meta_updated_at
  BEFORE UPDATE ON public.product_internal_meta
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 5. Catálogo de vehículos
CREATE TABLE IF NOT EXISTS public.vehicles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  make text NOT NULL,
  model text NOT NULL,
  body_type text NOT NULL CHECK (body_type IN ('Automóvil', 'Camioneta SUV', 'Pick-up')),
  year_from int NOT NULL,
  year_to int NOT NULL,
  led_socket_type text CHECK (led_socket_type IN ('1f', '2f')),
  bolt_pattern text,
  default_tire_size text,
  is_priority boolean NOT NULL DEFAULT false,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 6. Matriz de compatibilidad producto <-> vehículo
CREATE TABLE IF NOT EXISTS public.product_vehicle_compatibility (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  vehicle_id uuid NOT NULL REFERENCES public.vehicles(id) ON DELETE CASCADE,
  year_from int,
  year_to int,
  fitment_notes text NOT NULL DEFAULT '',
  UNIQUE (product_id, vehicle_id, year_from, year_to)
);

-- 7. Casos interactivos Antes / Después
CREATE TABLE IF NOT EXISTS public.before_after_cases (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  title text NOT NULL,
  vehicle_make text NOT NULL,
  vehicle_model text NOT NULL,
  vehicle_year int,
  service_category text NOT NULL,
  before_label text NOT NULL DEFAULT 'Antes',
  after_label text NOT NULL DEFAULT 'Después',
  before_image_url text NOT NULL,
  after_image_url text NOT NULL,
  video_url text,
  before_time_sec int NOT NULL DEFAULT 0,
  after_time_sec int NOT NULL DEFAULT 5,
  summary text NOT NULL DEFAULT '',
  is_featured boolean NOT NULL DEFAULT true,
  sort_order int NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_before_after_cases_updated_at ON public.before_after_cases;
CREATE TRIGGER trg_before_after_cases_updated_at
  BEFORE UPDATE ON public.before_after_cases
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ============================================================================
-- ÍNDICES DE RENDIMIENTO
-- ============================================================================
CREATE INDEX IF NOT EXISTS idx_products_category_active
  ON public.products (category_slug, is_active, sort_order);

CREATE INDEX IF NOT EXISTS idx_vehicles_make_model
  ON public.vehicles (make, model);

CREATE INDEX IF NOT EXISTS idx_pvc_vehicle_id
  ON public.product_vehicle_compatibility (vehicle_id);

CREATE INDEX IF NOT EXISTS idx_pvc_product_id
  ON public.product_vehicle_compatibility (product_id);

CREATE INDEX IF NOT EXISTS idx_before_after_active_sort
  ON public.before_after_cases (is_active, sort_order);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) & GRANTS
-- ============================================================================
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_internal_meta ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vehicles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_vehicle_compatibility ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.before_after_cases ENABLE ROW LEVEL SECURITY;

-- Grants explícitos para Data API
REVOKE ALL ON public.admin_users FROM anon;
REVOKE ALL ON public.product_internal_meta FROM anon;

GRANT SELECT ON public.categories TO anon, authenticated;
GRANT SELECT ON public.products TO anon, authenticated;
GRANT SELECT ON public.vehicles TO anon, authenticated;
GRANT SELECT ON public.product_vehicle_compatibility TO anon, authenticated;
GRANT SELECT ON public.before_after_cases TO anon, authenticated;

GRANT INSERT, UPDATE, DELETE ON public.categories TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.products TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.vehicles TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.product_vehicle_compatibility TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.before_after_cases TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.product_internal_meta TO authenticated;
GRANT SELECT ON public.admin_users TO authenticated;

-- Políticas: admin_users
DROP POLICY IF EXISTS "admin_users_self_select" ON public.admin_users;
CREATE POLICY "admin_users_self_select" ON public.admin_users
  FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()));

-- Políticas: categories
DROP POLICY IF EXISTS "categories_anon_select" ON public.categories;
CREATE POLICY "categories_anon_select" ON public.categories
  FOR SELECT TO anon
  USING (is_active = true);

DROP POLICY IF EXISTS "categories_auth_select" ON public.categories;
CREATE POLICY "categories_auth_select" ON public.categories
  FOR SELECT TO authenticated
  USING (is_active = true OR private.is_admin());

DROP POLICY IF EXISTS "categories_admin_insert" ON public.categories;
CREATE POLICY "categories_admin_insert" ON public.categories
  FOR INSERT TO authenticated
  WITH CHECK (private.is_admin());

DROP POLICY IF EXISTS "categories_admin_update" ON public.categories;
CREATE POLICY "categories_admin_update" ON public.categories
  FOR UPDATE TO authenticated
  USING (private.is_admin())
  WITH CHECK (private.is_admin());

DROP POLICY IF EXISTS "categories_admin_delete" ON public.categories;
CREATE POLICY "categories_admin_delete" ON public.categories
  FOR DELETE TO authenticated
  USING (private.is_admin());

-- Políticas: products
DROP POLICY IF EXISTS "products_anon_select" ON public.products;
CREATE POLICY "products_anon_select" ON public.products
  FOR SELECT TO anon
  USING (is_active = true);

DROP POLICY IF EXISTS "products_auth_select" ON public.products;
CREATE POLICY "products_auth_select" ON public.products
  FOR SELECT TO authenticated
  USING (is_active = true OR private.is_admin());

DROP POLICY IF EXISTS "products_admin_insert" ON public.products;
CREATE POLICY "products_admin_insert" ON public.products
  FOR INSERT TO authenticated
  WITH CHECK (private.is_admin());

DROP POLICY IF EXISTS "products_admin_update" ON public.products;
CREATE POLICY "products_admin_update" ON public.products
  FOR UPDATE TO authenticated
  USING (private.is_admin())
  WITH CHECK (private.is_admin());

DROP POLICY IF EXISTS "products_admin_delete" ON public.products;
CREATE POLICY "products_admin_delete" ON public.products
  FOR DELETE TO authenticated
  USING (private.is_admin());

-- Políticas: product_internal_meta (SOLO ADMIN)
DROP POLICY IF EXISTS "internal_meta_admin_select" ON public.product_internal_meta;
CREATE POLICY "internal_meta_admin_select" ON public.product_internal_meta
  FOR SELECT TO authenticated
  USING (private.is_admin());

DROP POLICY IF EXISTS "internal_meta_admin_insert" ON public.product_internal_meta;
CREATE POLICY "internal_meta_admin_insert" ON public.product_internal_meta
  FOR INSERT TO authenticated
  WITH CHECK (private.is_admin());

DROP POLICY IF EXISTS "internal_meta_admin_update" ON public.product_internal_meta;
CREATE POLICY "internal_meta_admin_update" ON public.product_internal_meta
  FOR UPDATE TO authenticated
  USING (private.is_admin())
  WITH CHECK (private.is_admin());

DROP POLICY IF EXISTS "internal_meta_admin_delete" ON public.product_internal_meta;
CREATE POLICY "internal_meta_admin_delete" ON public.product_internal_meta
  FOR DELETE TO authenticated
  USING (private.is_admin());

-- Políticas: vehicles
DROP POLICY IF EXISTS "vehicles_anon_select" ON public.vehicles;
CREATE POLICY "vehicles_anon_select" ON public.vehicles
  FOR SELECT TO anon
  USING (is_active = true);

DROP POLICY IF EXISTS "vehicles_auth_select" ON public.vehicles;
CREATE POLICY "vehicles_auth_select" ON public.vehicles
  FOR SELECT TO authenticated
  USING (is_active = true OR private.is_admin());

DROP POLICY IF EXISTS "vehicles_admin_insert" ON public.vehicles;
CREATE POLICY "vehicles_admin_insert" ON public.vehicles
  FOR INSERT TO authenticated
  WITH CHECK (private.is_admin());

DROP POLICY IF EXISTS "vehicles_admin_update" ON public.vehicles;
CREATE POLICY "vehicles_admin_update" ON public.vehicles
  FOR UPDATE TO authenticated
  USING (private.is_admin())
  WITH CHECK (private.is_admin());

DROP POLICY IF EXISTS "vehicles_admin_delete" ON public.vehicles;
CREATE POLICY "vehicles_admin_delete" ON public.vehicles
  FOR DELETE TO authenticated
  USING (private.is_admin());

-- Políticas: product_vehicle_compatibility
DROP POLICY IF EXISTS "pvc_anon_select" ON public.product_vehicle_compatibility;
CREATE POLICY "pvc_anon_select" ON public.product_vehicle_compatibility
  FOR SELECT TO anon
  USING (true);

DROP POLICY IF EXISTS "pvc_auth_select" ON public.product_vehicle_compatibility;
CREATE POLICY "pvc_auth_select" ON public.product_vehicle_compatibility
  FOR SELECT TO authenticated
  USING (true);

DROP POLICY IF EXISTS "pvc_admin_insert" ON public.product_vehicle_compatibility;
CREATE POLICY "pvc_admin_insert" ON public.product_vehicle_compatibility
  FOR INSERT TO authenticated
  WITH CHECK (private.is_admin());

DROP POLICY IF EXISTS "pvc_admin_update" ON public.product_vehicle_compatibility;
CREATE POLICY "pvc_admin_update" ON public.product_vehicle_compatibility
  FOR UPDATE TO authenticated
  USING (private.is_admin())
  WITH CHECK (private.is_admin());

DROP POLICY IF EXISTS "pvc_admin_delete" ON public.product_vehicle_compatibility;
CREATE POLICY "pvc_admin_delete" ON public.product_vehicle_compatibility
  FOR DELETE TO authenticated
  USING (private.is_admin());

-- Políticas: before_after_cases
DROP POLICY IF EXISTS "ba_anon_select" ON public.before_after_cases;
CREATE POLICY "ba_anon_select" ON public.before_after_cases
  FOR SELECT TO anon
  USING (is_active = true);

DROP POLICY IF EXISTS "ba_auth_select" ON public.before_after_cases;
CREATE POLICY "ba_auth_select" ON public.before_after_cases
  FOR SELECT TO authenticated
  USING (is_active = true OR private.is_admin());

DROP POLICY IF EXISTS "ba_admin_insert" ON public.before_after_cases;
CREATE POLICY "ba_admin_insert" ON public.before_after_cases
  FOR INSERT TO authenticated
  WITH CHECK (private.is_admin());

DROP POLICY IF EXISTS "ba_admin_update" ON public.before_after_cases;
CREATE POLICY "ba_admin_update" ON public.before_after_cases
  FOR UPDATE TO authenticated
  USING (private.is_admin())
  WITH CHECK (private.is_admin());

DROP POLICY IF EXISTS "ba_admin_delete" ON public.before_after_cases;
CREATE POLICY "ba_admin_delete" ON public.before_after_cases
  FOR DELETE TO authenticated
  USING (private.is_admin());

-- ============================================================================
-- STORAGE BUCKET: catalog-media
-- ============================================================================
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'catalog-media',
  'catalog-media',
  true,
  5242880,
  ARRAY['image/webp', 'image/jpeg', 'image/png']
)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "catalog_media_public_read" ON storage.objects;
CREATE POLICY "catalog_media_public_read" ON storage.objects
  FOR SELECT TO anon, authenticated
  USING (bucket_id = 'catalog-media');

DROP POLICY IF EXISTS "catalog_media_admin_insert" ON storage.objects;
CREATE POLICY "catalog_media_admin_insert" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'catalog-media' AND private.is_admin());

DROP POLICY IF EXISTS "catalog_media_admin_update" ON storage.objects;
CREATE POLICY "catalog_media_admin_update" ON storage.objects
  FOR UPDATE TO authenticated
  USING (bucket_id = 'catalog-media' AND private.is_admin())
  WITH CHECK (bucket_id = 'catalog-media' AND private.is_admin());

DROP POLICY IF EXISTS "catalog_media_admin_delete" ON storage.objects;
CREATE POLICY "catalog_media_admin_delete" ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id = 'catalog-media' AND private.is_admin());
