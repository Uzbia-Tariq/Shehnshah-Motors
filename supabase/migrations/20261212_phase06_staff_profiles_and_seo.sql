-- ============================================================================
-- SHEHNSHAH MOTORS — PHASE 06: STAFF DIRECTORY, REPORTS & DYNAMIC SEO
-- Additive, non-destructive migration. Syncs email onto public.profiles for
-- Admin role management (RLS keeps profiles private from anon/public).
-- ============================================================================

-- 1. Add nullable `email` column on `public.profiles` & backfill from auth.users
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS email text;

UPDATE public.profiles p
SET email = u.email
FROM auth.users u
WHERE p.id = u.id
  AND (p.email IS NULL OR p.email <> u.email);

-- 2. Keep `handle_new_user()` syncing email on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, role, full_name, is_active)
  VALUES (
    NEW.id,
    NEW.email,
    'customer',
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    true
  )
  ON CONFLICT (id) DO UPDATE
  SET email = EXCLUDED.email;
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;

-- 3. Seed default `seo_settings` key in `public.site_settings` if absent
INSERT INTO public.site_settings (key, value)
VALUES (
  'seo_settings',
  '{
    "siteTitle": "Shehshah Motors — Genuine Auto Parts, PPF & Custom Builds",
    "defaultDescription": "Shop model-matched car accessories, genuine spare parts, Paint Protection Film (PPF), and custom automotive modifications in Pakistan.",
    "keywords": "car accessories pakistan, auto parts lahore, ppf paint protection film, car modifications, shehshah motors",
    "ogImage": "",
    "robots": "index, follow",
    "canonicalBase": ""
  }'::jsonb
)
ON CONFLICT (key) DO NOTHING;
