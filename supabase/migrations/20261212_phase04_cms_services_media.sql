-- ============================================================================
-- SHEHNSHAH MOTORS — PHASE 04: CLOUD SYNC FOR SERVICES, CMS, ENQUIRIES & MEDIA
-- Additive, non-destructive migration aligning existing tables with app.js.
-- ============================================================================

-- 1. Ensure base 'PPF' service category exists cleanly
INSERT INTO public.service_categories (name, slug, description, sort_order, is_active)
VALUES ('PPF', 'ppf', 'Paint Protection Film packages per vehicle', 1, true)
ON CONFLICT (slug) DO NOTHING;

-- 2. Staff operational permissions for Services & Service Categories
DROP POLICY IF EXISTS "Staff can manage services" ON public.services;
CREATE POLICY "Staff can view and edit services"
  ON public.services FOR SELECT
  TO authenticated
  USING (private.is_staff_or_admin());

DROP POLICY IF EXISTS "Staff can insert services" ON public.services;
CREATE POLICY "Staff can insert services"
  ON public.services FOR INSERT
  TO authenticated
  WITH CHECK (private.is_staff_or_admin());

DROP POLICY IF EXISTS "Staff can update services" ON public.services;
CREATE POLICY "Staff can update services"
  ON public.services FOR UPDATE
  TO authenticated
  USING (private.is_staff_or_admin())
  WITH CHECK (private.is_staff_or_admin());

DROP POLICY IF EXISTS "Staff can view service categories" ON public.service_categories;
CREATE POLICY "Staff can view service categories"
  ON public.service_categories FOR SELECT
  TO authenticated
  USING (private.is_staff_or_admin());

DROP POLICY IF EXISTS "Staff can create service categories" ON public.service_categories;
CREATE POLICY "Staff can create service categories"
  ON public.service_categories FOR INSERT
  TO authenticated
  WITH CHECK (private.is_staff_or_admin());

-- 3. Helpful index on enquiries for Admin Inbox ordering
CREATE INDEX IF NOT EXISTS idx_enquiries_created_at ON public.enquiries(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_media_folder_created ON public.media(folder, created_at DESC);
