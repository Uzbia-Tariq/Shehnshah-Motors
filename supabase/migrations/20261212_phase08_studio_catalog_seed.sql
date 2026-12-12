-- ============================================================================
-- SHEHNSHAH MOTORS — PHASE 08 STUDIO SHOWCASE CATALOG SEED (NON-DESTRUCTIVE)
-- Adds vehicle models (Land Cruiser, Hilux Revo) and 8 studio-grade catalog
-- items with Price = 0 (rendered as "Price on Request" until Admin sets PKR).
-- Preserves all existing rows; idempotent via ON CONFLICT / NOT EXISTS.
-- ============================================================================

-- 1. Ensure Land Cruiser & Hilux Revo models exist under Toyota
INSERT INTO public.vehicle_models (brand_id, name, slug)
SELECT 'cd981e55-ae42-4fe0-bd87-6dd7434f5cf4', m.name, m.slug
FROM (
  VALUES
    ('Land Cruiser', 'land-cruiser'),
    ('Hilux Revo', 'hilux-revo')
) AS m(name, slug)
WHERE NOT EXISTS (
  SELECT 1 FROM public.vehicle_models vm
  WHERE vm.brand_id = 'cd981e55-ae42-4fe0-bd87-6dd7434f5cf4'
    AND lower(vm.name) = lower(m.name)
);

-- 2. Seed 8 clean studio white-background accessory products (price = 0 => Price on Request)
INSERT INTO public.products (
  name, slug, sku, description, category_id, brand, price,
  old_price, stock, low_stock_threshold, unit, image_url, badge,
  is_featured, is_active, specifications
)
VALUES
  (
    'Magnetic Custom-Fit Car Sun Shades (4-Piece Set)',
    'magnetic-custom-fit-car-sun-shades-set',
    'SM-INT-SUN-01',
    'Laser-measured breathable blackout mesh sun shades with concealed magnetic frames for tool-free snap fitment and maximum UV heat rejection.',
    'e5169dd8-1b7f-4059-9594-293c60ca3596',
    'Shehnshah Premium',
    0, NULL, 24, 5, 'set',
    './images/prod-sun-shades.jpg',
    'NEW',
    true, true,
    '{"material":"UV-Block Micro Mesh","mounting":"Neodymium Magnetic Frame","fit":"Model-Specific Laser Cut"}'::jsonb
  ),
  (
    'Pleated Railing Car Window Slider Curtains',
    'pleated-railing-car-window-slider-curtains',
    'SM-INT-CUR-02',
    'VIP privacy pleated cabin curtains featuring dual anodized aluminum top and bottom slider rails with smooth snag-free glide and tie-back straps.',
    'e5169dd8-1b7f-4059-9594-293c60ca3596',
    'Shehnshah Cabin',
    0, NULL, 18, 4, 'set',
    './images/prod-window-curtains.jpg',
    'POPULAR',
    true, true,
    '{"material":"Double-Layer Pleated Fabric","track":"Dual Aluminum Railing","privacy":"95% Cabin Shade"}'::jsonb
  ),
  (
    'Bi-LED Projector Headlight Assembly (Pair)',
    'bi-led-projector-headlight-assembly-pair',
    'SM-EXT-LED-03',
    'OEM-grade gloss-black smoked housing with dual Bi-LED crisp cutoff projectors, sequential DRL light bar, and plug-and-play harness.',
    'b3d67089-555c-4444-8d95-d7b0047a7199',
    'Shehnshah Vision',
    0, NULL, 12, 3, 'pair',
    './images/prod-projector-lights.jpg',
    'FEATURED',
    true, true,
    '{"optics":"Dual Bi-LED Laser Cutoff","drl":"Dynamic Sequential LED","installation":"Plug & Play OEM Socket"}'::jsonb
  ),
  (
    'Civic RS Gloss Carbon Front Lip & Aero Kit',
    'civic-rs-gloss-carbon-front-lip-aero-kit',
    'SM-EXT-CIV-04',
    'Three-piece motorsport front bumper splitter with gloss UV-clear weave finish engineered for 10th and 11th generation Honda Civic.',
    'b3d67089-555c-4444-8d95-d7b0047a7199',
    'Shehnshah Aero',
    0, NULL, 9, 3, 'kit',
    './images/hero-studio-showcase.jpg',
    'NEW',
    true, true,
    '{"finish":"Gloss Carbon Pattern UV Clear","fitment":"Bolt-On OEM Bumper Points"}'::jsonb
  ),
  (
    'Land Cruiser LC300 Executive Grille & Trim Package',
    'land-cruiser-lc300-executive-grille-trim',
    'SM-EXT-LC3-05',
    'Precision-molded multi-slat chrome and satin front grille assembly with OEM sensor clearance and weather-sealed surround molding.',
    'b3d67089-555c-4444-8d95-d7b0047a7199',
    'Shehnshah Overland',
    0, NULL, 6, 2, 'set',
    './images/car-land-cruiser.jpg',
    NULL,
    true, true,
    '{"finish":"OEM Chrome & Satin Anthracite","compatibility":"LC300 Radar-Ready"}'::jsonb
  ),
  (
    'Fortuner Legender Aero Bumper & Skid Plate Kit',
    'fortuner-legender-aero-bumper-skid-kit',
    'SM-EXT-FOR-06',
    'Heavy-duty ABS body armor kit with front under-guard skid trim, gloss honeycomb mesh accents, and factory paint-ready surface finish.',
    'b3d67089-555c-4444-8d95-d7b0047a7199',
    'Shehnshah Overland',
    0, NULL, 8, 2, 'kit',
    './images/car-fortuner.jpg',
    NULL,
    true, true,
    '{"material":"Automotive High-Impact ABS","grade":"Workshop OEM Spec"}'::jsonb
  ),
  (
    'Hilux Revo Rocco Overfender & Matte Grille Set',
    'hilux-revo-rocco-overfender-matte-grille',
    'SM-EXT-REV-07',
    'Complete 4x4 wide-body fender flare kit and matte-black armor grille designed for tough off-road trail protection and clean factory alignment.',
    'b3d67089-555c-4444-8d95-d7b0047a7199',
    'Shehnshah Overland',
    0, NULL, 10, 3, 'set',
    './images/car-hilux-revo.jpg',
    NULL,
    true, true,
    '{"material":"UV-Stabilized Matte ABS","kit":"4x Fender Flares + Front Grille"}'::jsonb
  ),
  (
    'Honda City OEM-Fitment Visor & Trim Package',
    'honda-city-oem-fitment-visor-trim-package',
    'SM-EXT-CTY-08',
    'Injection-molded rain guards, chrome window garnish, and molded mud-flap protection set precision-fitted for Honda City.',
    'b3d67089-555c-4444-8d95-d7b0047a7199',
    'Shehnshah OEM+',
    0, NULL, 20, 5, 'set',
    './images/car-city.jpg',
    NULL,
    true, true,
    '{"adhesion":"Genuine 3M Automotive Tape","finish":"Smoke Acrylic & Chrome"}'::jsonb
  )
ON CONFLICT (slug) DO UPDATE SET
  image_url = EXCLUDED.image_url,
  description = EXCLUDED.description,
  brand = EXCLUDED.brand,
  specifications = EXCLUDED.specifications,
  is_featured = EXCLUDED.is_featured,
  is_active = true;

-- 3. Wire vehicle fitments idempotently
WITH target_fits AS (
  SELECT p.id AS product_id, vb.id AS brand_id, vm.id AS model_id
  FROM public.products p
  JOIN (VALUES
    ('magnetic-custom-fit-car-sun-shades-set', 'honda', 'civic'),
    ('magnetic-custom-fit-car-sun-shades-set', 'honda', 'city'),
    ('magnetic-custom-fit-car-sun-shades-set', 'toyota', 'corolla'),
    ('magnetic-custom-fit-car-sun-shades-set', 'toyota', 'yaris'),
    ('magnetic-custom-fit-car-sun-shades-set', 'toyota', 'fortuner'),
    ('magnetic-custom-fit-car-sun-shades-set', 'toyota', 'Land Cruiser'),
    ('pleated-railing-car-window-slider-curtains', 'honda', 'civic'),
    ('pleated-railing-car-window-slider-curtains', 'toyota', 'corolla'),
    ('pleated-railing-car-window-slider-curtains', 'toyota', 'fortuner'),
    ('pleated-railing-car-window-slider-curtains', 'toyota', 'Land Cruiser'),
    ('bi-led-projector-headlight-assembly-pair', 'toyota', 'corolla'),
    ('bi-led-projector-headlight-assembly-pair', 'honda', 'civic'),
    ('bi-led-projector-headlight-assembly-pair', 'toyota', 'fortuner'),
    ('civic-rs-gloss-carbon-front-lip-aero-kit', 'honda', 'civic'),
    ('land-cruiser-lc300-executive-grille-trim', 'toyota', 'Land Cruiser'),
    ('fortuner-legender-aero-bumper-skid-kit', 'toyota', 'fortuner'),
    ('hilux-revo-rocco-overfender-matte-grille', 'toyota', 'Hilux Revo'),
    ('honda-city-oem-fitment-visor-trim-package', 'honda', 'city')
  ) AS map(slug, brand_name, model_name) ON map.slug = p.slug
  JOIN public.vehicle_brands vb ON lower(vb.name) = lower(map.brand_name)
  JOIN public.vehicle_models vm ON vm.brand_id = vb.id AND lower(vm.name) = lower(map.model_name)
)
INSERT INTO public.product_fitments (product_id, vehicle_brand_id, vehicle_model_id)
SELECT product_id, brand_id, model_id FROM target_fits tf
WHERE NOT EXISTS (
  SELECT 1 FROM public.product_fitments pf
  WHERE pf.product_id = tf.product_id
    AND pf.vehicle_brand_id = tf.brand_id
    AND pf.vehicle_model_id = tf.model_id
);
