-- ============================================================================
-- SHEHNSHAH MOTORS — PHASE 02: COMPLETE INVENTORY MANAGEMENT SYSTEM
-- Additive, non-destructive migration. Uses existing products.cost_price and
-- products.low_stock_threshold columns and adds suppliers, ledger & POs.
-- ============================================================================

-- 1. Suppliers Directory
CREATE TABLE IF NOT EXISTS public.suppliers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  contact_person text,
  phone text,
  email text,
  address text,
  notes text,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_suppliers_updated_at ON public.suppliers;
CREATE TRIGGER trg_suppliers_updated_at
  BEFORE UPDATE ON public.suppliers
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- 2. Extend `products` safely for physical warehouse & supplier tracking
ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS warehouse_bin text,
  ADD COLUMN IF NOT EXISTS barcode text,
  ADD COLUMN IF NOT EXISTS unit text NOT NULL DEFAULT 'pcs',
  ADD COLUMN IF NOT EXISTS supplier_id uuid REFERENCES public.suppliers(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_products_supplier_id ON public.products(supplier_id);
CREATE INDEX IF NOT EXISTS idx_products_low_stock ON public.products(stock, low_stock_threshold) WHERE is_active = true;

-- 3. Immutable Stock Movements Ledger
CREATE TABLE IF NOT EXISTS public.inventory_movements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  change_qty integer NOT NULL,
  previous_stock integer NOT NULL,
  new_stock integer NOT NULL CHECK (new_stock >= 0),
  reason text NOT NULL CHECK (reason IN ('initial', 'restock', 'sale', 'return', 'adjustment', 'damage')),
  unit_cost numeric CHECK (unit_cost IS NULL OR unit_cost >= 0),
  reference_code text,
  notes text,
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_inventory_movements_product_created
  ON public.inventory_movements(product_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_inventory_movements_created
  ON public.inventory_movements(created_at DESC);

-- 4. Purchase Orders & Line Items
CREATE TABLE IF NOT EXISTS public.purchase_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  po_number text NOT NULL UNIQUE,
  supplier_id uuid REFERENCES public.suppliers(id) ON DELETE SET NULL,
  status text NOT NULL DEFAULT 'received' CHECK (status IN ('draft', 'ordered', 'received', 'cancelled')),
  total_cost numeric NOT NULL DEFAULT 0 CHECK (total_cost >= 0),
  notes text,
  received_at timestamptz DEFAULT now(),
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_purchase_orders_updated_at ON public.purchase_orders;
CREATE TRIGGER trg_purchase_orders_updated_at
  BEFORE UPDATE ON public.purchase_orders
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE IF NOT EXISTS public.purchase_order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  purchase_order_id uuid NOT NULL REFERENCES public.purchase_orders(id) ON DELETE CASCADE,
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE RESTRICT,
  quantity integer NOT NULL CHECK (quantity > 0),
  unit_cost numeric NOT NULL CHECK (unit_cost >= 0),
  line_total numeric GENERATED ALWAYS AS (quantity * unit_cost) STORED,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_po_items_po_id ON public.purchase_order_items(purchase_order_id);
CREATE INDEX IF NOT EXISTS idx_po_items_product_id ON public.purchase_order_items(product_id);

-- 5. Enable Row-Level Security on all new inventory tables
ALTER TABLE public.suppliers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inventory_movements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.purchase_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.purchase_order_items ENABLE ROW LEVEL SECURITY;

-- Suppliers policies: Admin full control, Staff read active/all
DROP POLICY IF EXISTS "Admins manage suppliers" ON public.suppliers;
CREATE POLICY "Admins manage suppliers"
  ON public.suppliers FOR ALL
  TO authenticated
  USING (private.is_admin())
  WITH CHECK (private.is_admin());

DROP POLICY IF EXISTS "Staff can view suppliers" ON public.suppliers;
CREATE POLICY "Staff can view suppliers"
  ON public.suppliers FOR SELECT
  TO authenticated
  USING (private.is_staff_or_admin());

-- Inventory movements policies: Staff & Admin can view & insert; Admin can manage
DROP POLICY IF EXISTS "Staff and admin view inventory movements" ON public.inventory_movements;
CREATE POLICY "Staff and admin view inventory movements"
  ON public.inventory_movements FOR SELECT
  TO authenticated
  USING (private.is_staff_or_admin());

DROP POLICY IF EXISTS "Staff and admin log inventory movements" ON public.inventory_movements;
CREATE POLICY "Staff and admin log inventory movements"
  ON public.inventory_movements FOR INSERT
  TO authenticated
  WITH CHECK (private.is_staff_or_admin());

DROP POLICY IF EXISTS "Admins manage inventory movements" ON public.inventory_movements;
CREATE POLICY "Admins manage inventory movements"
  ON public.inventory_movements FOR ALL
  TO authenticated
  USING (private.is_admin())
  WITH CHECK (private.is_admin());

-- Purchase orders policies: Admin only for financial POs
DROP POLICY IF EXISTS "Admins manage purchase orders" ON public.purchase_orders;
CREATE POLICY "Admins manage purchase orders"
  ON public.purchase_orders FOR ALL
  TO authenticated
  USING (private.is_admin())
  WITH CHECK (private.is_admin());

DROP POLICY IF EXISTS "Admins manage purchase order items" ON public.purchase_order_items;
CREATE POLICY "Admins manage purchase order items"
  ON public.purchase_order_items FOR ALL
  TO authenticated
  USING (private.is_admin())
  WITH CHECK (private.is_admin());

-- 6. Atomic Stock Adjustment RPC (SECURITY INVOKER so RLS & auth.uid() remain enforced)
CREATE OR REPLACE FUNCTION public.adjust_product_stock(
  p_product_id uuid,
  p_delta integer,
  p_reason text DEFAULT 'adjustment',
  p_unit_cost numeric DEFAULT NULL,
  p_reference text DEFAULT NULL,
  p_notes text DEFAULT NULL
)
RETURNS TABLE (
  movement_id uuid,
  product_id uuid,
  previous_stock integer,
  new_stock integer
)
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public, private
AS $$
DECLARE
  v_prev integer;
  v_next integer;
  v_mov_id uuid;
BEGIN
  IF NOT private.is_staff_or_admin() THEN
    RAISE EXCEPTION 'Unauthorized: staff or admin role required.';
  END IF;

  IF p_delta = 0 THEN
    RAISE EXCEPTION 'Stock adjustment delta cannot be zero.';
  END IF;

  SELECT COALESCE(stock, 0)
  INTO v_prev
  FROM public.products
  WHERE id = p_product_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Product not found.';
  END IF;

  v_next := v_prev + p_delta;
  IF v_next < 0 THEN
    RAISE EXCEPTION 'Insufficient stock (current: %, requested change: %).', v_prev, p_delta;
  END IF;

  UPDATE public.products
  SET
    stock = v_next,
    cost_price = CASE
      WHEN p_reason = 'restock' AND p_unit_cost IS NOT NULL AND p_unit_cost >= 0
        THEN p_unit_cost
      ELSE cost_price
    END,
    updated_at = now()
  WHERE id = p_product_id;

  INSERT INTO public.inventory_movements (
    product_id,
    change_qty,
    previous_stock,
    new_stock,
    reason,
    unit_cost,
    reference_code,
    notes,
    created_by
  )
  VALUES (
    p_product_id,
    p_delta,
    v_prev,
    v_next,
    p_reason,
    p_unit_cost,
    NULLIF(trim(COALESCE(p_reference, '')), ''),
    NULLIF(trim(COALESCE(p_notes, '')), ''),
    (SELECT auth.uid())
  )
  RETURNING id INTO v_mov_id;

  RETURN QUERY SELECT v_mov_id, p_product_id, v_prev, v_next;
END;
$$;

REVOKE ALL ON FUNCTION public.adjust_product_stock(uuid, integer, text, numeric, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.adjust_product_stock(uuid, integer, text, numeric, text, text) TO authenticated;
