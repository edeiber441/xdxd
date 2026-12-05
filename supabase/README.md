# Supabase — Autolujos Valledupar (Fase 2)

## Estructura
- `schema.sql`: Tablas (`categories`, `products`, `product_internal_meta`, `vehicles`, `product_vehicle_compatibility`, `before_after_cases`, `admin_users`), función `private.is_admin()`, políticas RLS estrictas y bucket público `catalog-media`.
- `seed.sql`: Carga inicial idempotente con categorías, 37 vehículos prioritarios, catálogo verificado (sin precios públicos), metadatos privados y 5 casos Antes/Después reales.

## Política de Privacidad de Precios
- La tabla pública `products` **no contiene columnas de precio**.
- Los valores referenciales internos viven únicamente en `product_internal_meta`, la cual tiene `REVOKE ALL ... FROM anon` y RLS restringido a usuarios registrados en `public.admin_users`.

## Cómo crear/habilitar un usuario Administrador para `/admin`
1. En el **Supabase Dashboard → Authentication → Users → Add user**, crea el usuario con correo y contraseña (ej. `purrinmateo999@gmail.com`).
2. Copia su **User UID** (`id`) y ejecuta en el **SQL Editor**:
   ```sql
   INSERT INTO public.admin_users (user_id, email, role)
   VALUES ('<UUID_DEL_USUARIO>', 'purrinmateo999@gmail.com', 'admin')
   ON CONFLICT (user_id) DO NOTHING;
   ```
3. Inicia sesión en `/admin` (`/admin.html`) con ese correo y contraseña.
