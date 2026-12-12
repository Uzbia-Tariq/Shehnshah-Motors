-- ============================================================================
-- SHEHNSHAH MOTORS — PHASE 01: AUTHENTICATION, RBAC & ROW-LEVEL SECURITY (RLS)
-- Safe, additive, idempotent migration aligned to live Supabase schema.
-- Does NOT drop tables or delete business data.
-- ============================================================================

-- 1. Ensure `profiles` supports 'customer' | 'staff' | 'admin' + `is_active`
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS is_active boolean NOT NULL DEFAULT true;

ALTER TABLE public.profiles
  DROP CONSTRAINT IF EXISTS profiles_role_check;

ALTER TABLE public.profiles
  ADD CONSTRAINT profiles_role_check
  CHECK (role IN ('customer', 'staff', 'admin'));

-- 2. Harden existing trigger/utility functions (`search_path` + trigger permissions)
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.generate_order_number()
RETURNS text
LANGUAGE plpgsql
SET search_path = public, extensions
AS $$
DECLARE
  new_number text;
BEGIN
  new_number :=
    'SM-' ||
    to_char(now(), 'YYYYMMDD') ||
    '-' ||
    upper(substr(encode(gen_random_bytes(4), 'hex'), 1, 6));
  RETURN new_number;
END;
$$;

CREATE OR REPLACE FUNCTION public.set_order_number()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF NEW.order_number IS NULL OR NEW.order_number = '' THEN
    NEW.order_number = public.generate_order_number();
  END IF;
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, role, full_name, is_active)
  VALUES (
    NEW.id,
    'customer',
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    true
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;

-- 3. Private non-exposed schema for RLS helper functions (avoids public RPC exposure & recursion)
CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM PUBLIC;
GRANT USAGE ON SCHEMA private TO authenticated, anon;

CREATE OR REPLACE FUNCTION private.current_user_role()
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(
    (
      SELECT role
      FROM public.profiles
      WHERE id = (SELECT auth.uid())
        AND is_active = true
      LIMIT 1
    ),
    'anon'
  );
$$;

CREATE OR REPLACE FUNCTION private.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT (SELECT auth.uid()) IS NOT NULL
    AND EXISTS (
      SELECT 1
      FROM public.profiles
      WHERE id = (SELECT auth.uid())
        AND role = 'admin'
        AND is_active = true
    );
$$;

CREATE OR REPLACE FUNCTION private.is_staff_or_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT (SELECT auth.uid()) IS NOT NULL
    AND EXISTS (
      SELECT 1
      FROM public.profiles
      WHERE id = (SELECT auth.uid())
        AND role IN ('admin', 'staff')
        AND is_active = true
    );
$$;

CREATE OR REPLACE FUNCTION private.profile_security_unchanged(
  target_id uuid,
  new_role text,
  new_active boolean
)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = target_id
      AND role = new_role
      AND is_active = new_active
  );
$$;

REVOKE ALL ON FUNCTION private.current_user_role() FROM PUBLIC;
REVOKE ALL ON FUNCTION private.is_admin() FROM PUBLIC;
REVOKE ALL ON FUNCTION private.is_staff_or_admin() FROM PUBLIC;
REVOKE ALL ON FUNCTION private.profile_security_unchanged(uuid, text, boolean) FROM PUBLIC;

GRANT EXECUTE ON FUNCTION private.current_user_role() TO authenticated, anon;
GRANT EXECUTE ON FUNCTION private.is_admin() TO authenticated, anon;
GRANT EXECUTE ON FUNCTION private.is_staff_or_admin() TO authenticated, anon;
GRANT EXECUTE ON FUNCTION private.profile_security_unchanged(uuid, text, boolean) TO authenticated;

-- Keep public.is_admin() signature for existing table policies, delegating as SECURITY INVOKER
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = public, private
AS $$
  SELECT private.is_admin();
$$;

-- 4. Fix critical privilege-escalation hole on `profiles`
DROP POLICY IF EXISTS "Users update own profile" ON public.profiles;
CREATE POLICY "Users update own profile"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = id)
  WITH CHECK (
    (SELECT auth.uid()) = id
    AND private.profile_security_unchanged(id, role, is_active)
  );

-- 5. Staff RBAC policies (operational read/update only; no delete or admin settings/profiles)
DROP POLICY IF EXISTS "Staff can view products" ON public.products;
CREATE POLICY "Staff can view products"
  ON public.products FOR SELECT
  TO authenticated
  USING (private.is_staff_or_admin());

DROP POLICY IF EXISTS "Staff can update product stock" ON public.products;
CREATE POLICY "Staff can update product stock"
  ON public.products FOR UPDATE
  TO authenticated
  USING (private.is_staff_or_admin())
  WITH CHECK (private.is_staff_or_admin());

DROP POLICY IF EXISTS "Staff can view orders" ON public.orders;
CREATE POLICY "Staff can view orders"
  ON public.orders FOR SELECT
  TO authenticated
  USING (private.is_staff_or_admin());

DROP POLICY IF EXISTS "Staff can update orders" ON public.orders;
CREATE POLICY "Staff can update orders"
  ON public.orders FOR UPDATE
  TO authenticated
  USING (private.is_staff_or_admin())
  WITH CHECK (private.is_staff_or_admin());

DROP POLICY IF EXISTS "Staff can view order items" ON public.order_items;
CREATE POLICY "Staff can view order items"
  ON public.order_items FOR SELECT
  TO authenticated
  USING (private.is_staff_or_admin());

DROP POLICY IF EXISTS "Staff can view enquiries" ON public.enquiries;
CREATE POLICY "Staff can view enquiries"
  ON public.enquiries FOR SELECT
  TO authenticated
  USING (private.is_staff_or_admin());

DROP POLICY IF EXISTS "Staff can update enquiries" ON public.enquiries;
CREATE POLICY "Staff can update enquiries"
  ON public.enquiries FOR UPDATE
  TO authenticated
  USING (private.is_staff_or_admin())
  WITH CHECK (private.is_staff_or_admin());

DROP POLICY IF EXISTS "Staff can view services" ON public.services;
CREATE POLICY "Staff can view services"
  ON public.services FOR SELECT
  TO authenticated
  USING (private.is_staff_or_admin());

-- 6. Fix critical anonymous upload/delete/overwrite flaw on `storage.objects` ('product-images')
DROP POLICY IF EXISTS "Allow public product image deletion 16wiy3a_0" ON storage.objects;
DROP POLICY IF EXISTS "Allow public product image deletion 16wiy3a_1" ON storage.objects;
DROP POLICY IF EXISTS "Allow public product image updates 16wiy3a_0" ON storage.objects;
DROP POLICY IF EXISTS "Allow public product image updates 16wiy3a_1" ON storage.objects;
DROP POLICY IF EXISTS "Allow public product image uploads 16wiy3a_0" ON storage.objects;
DROP POLICY IF EXISTS "Public read product images" ON storage.objects;
DROP POLICY IF EXISTS "Admin insert product images" ON storage.objects;
DROP POLICY IF EXISTS "Admin update product images" ON storage.objects;
DROP POLICY IF EXISTS "Admin delete product images" ON storage.objects;

CREATE POLICY "Public read product images"
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'product-images');

CREATE POLICY "Admin insert product images"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'product-images' AND private.is_admin());

CREATE POLICY "Admin update product images"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (bucket_id = 'product-images' AND private.is_admin())
  WITH CHECK (bucket_id = 'product-images' AND private.is_admin());

CREATE POLICY "Admin delete product images"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'product-images' AND private.is_admin());
