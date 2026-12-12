-- ============================================================================
-- SHEHNSHAH MOTORS — PHASE 03: CHECKOUT, ORDERS & ATOMIC STOCK LIFECYCLE
-- Additive, non-destructive migration aligned with existing `orders` & `order_items`.
-- ============================================================================

-- 1. Extend existing `orders` table cleanly
ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS vehicle_info text,
  ADD COLUMN IF NOT EXISTS stock_restored boolean NOT NULL DEFAULT false;

CREATE INDEX IF NOT EXISTS idx_orders_created_at ON public.orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_status ON public.orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_customer_phone ON public.orders(customer_phone);

-- 2. Service-role-only Atomic Order Creation RPC (called by Edge Function `api`)
CREATE OR REPLACE FUNCTION public.create_order_atomic(
  p_user_id uuid,
  p_customer_name text,
  p_customer_email text,
  p_customer_phone text,
  p_shipping_address jsonb,
  p_payment_method text,
  p_vehicle_info text,
  p_notes text,
  p_shipping_fee numeric,
  p_items jsonb
)
RETURNS TABLE (
  order_id uuid,
  order_number text,
  subtotal numeric,
  shipping_fee numeric,
  total numeric,
  status text,
  payment_status text,
  created_at timestamptz
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_order_id uuid;
  v_order_number text;
  v_created_at timestamptz;
  v_item jsonb;
  v_prod record;
  v_qty integer;
  v_subtotal numeric := 0;
  v_shipping numeric := GREATEST(0, COALESCE(p_shipping_fee, 0));
  v_total numeric := 0;
  v_line_total numeric;
  v_prev_stock integer;
  v_new_stock integer;
BEGIN
  IF p_items IS NULL OR jsonb_typeof(p_items) <> 'array' OR jsonb_array_length(p_items) = 0 THEN
    RAISE EXCEPTION 'Order must contain at least one item.';
  END IF;

  IF NULLIF(trim(COALESCE(p_customer_name, '')), '') IS NULL
     OR NULLIF(trim(COALESCE(p_customer_phone, '')), '') IS NULL THEN
    RAISE EXCEPTION 'Customer name and phone are required.';
  END IF;

  -- Create shell order first (order_number populated by existing trigger orders_set_number)
  INSERT INTO public.orders (
    order_number,
    user_id,
    customer_name,
    customer_email,
    customer_phone,
    shipping_address,
    subtotal,
    shipping_fee,
    discount,
    total,
    status,
    payment_status,
    payment_method,
    vehicle_info,
    notes,
    stock_restored
  )
  VALUES (
    '',
    p_user_id,
    trim(p_customer_name),
    NULLIF(trim(COALESCE(p_customer_email, '')), ''),
    trim(p_customer_phone),
    COALESCE(p_shipping_address, '{}'::jsonb),
    0,
    v_shipping,
    0,
    0,
    'pending',
    'pending',
    COALESCE(NULLIF(trim(COALESCE(p_payment_method, '')), ''), 'cod'),
    NULLIF(trim(COALESCE(p_vehicle_info, '')), ''),
    NULLIF(trim(COALESCE(p_notes, '')), ''),
    false
  )
  RETURNING id, orders.order_number, orders.created_at
  INTO v_order_id, v_order_number, v_created_at;

  -- Lock & validate each product row, insert order_items, decrement stock & log ledger
  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
  LOOP
    v_qty := COALESCE((v_item->>'quantity')::integer, 0);
    IF v_qty <= 0 THEN
      RAISE EXCEPTION 'Item quantity must be greater than zero.';
    END IF;

    SELECT id, name, sku, price, stock, is_active
    INTO v_prod
    FROM public.products
    WHERE id = (v_item->>'product_id')::uuid
    FOR UPDATE;

    IF NOT FOUND OR v_prod.is_active = false THEN
      RAISE EXCEPTION 'One or more selected products are no longer available.';
    END IF;

    IF v_prod.stock IS NOT NULL THEN
      IF v_prod.stock < v_qty THEN
        RAISE EXCEPTION 'Insufficient stock for "%": % left.', v_prod.name, v_prod.stock;
      END IF;
      v_prev_stock := v_prod.stock;
      v_new_stock := v_prev_stock - v_qty;

      UPDATE public.products
      SET stock = v_new_stock, updated_at = now()
      WHERE id = v_prod.id;

      INSERT INTO public.inventory_movements (
        product_id,
        change_qty,
        previous_stock,
        new_stock,
        reason,
        reference_code,
        notes,
        created_by
      )
      VALUES (
        v_prod.id,
        -v_qty,
        v_prev_stock,
        v_new_stock,
        'sale',
        v_order_number,
        'Online storefront order ' || v_order_number,
        p_user_id
      );
    END IF;

    v_line_total := ROUND((v_prod.price * v_qty)::numeric, 2);
    v_subtotal := v_subtotal + v_line_total;

    INSERT INTO public.order_items (
      order_id,
      product_id,
      product_name,
      sku,
      unit_price,
      quantity,
      total_price
    )
    VALUES (
      v_order_id,
      v_prod.id,
      v_prod.name,
      v_prod.sku,
      v_prod.price,
      v_qty,
      v_line_total
    );
  END LOOP;

  -- Recompute shipping rule server-side: free delivery above PKR 15,000, else PKR 350 (or caller fee >= 0 capped cleanly)
  IF v_subtotal >= 15000 THEN
    v_shipping := 0;
  ELSE
    v_shipping := 350;
  END IF;

  v_total := v_subtotal + v_shipping;

  UPDATE public.orders
  SET
    subtotal = v_subtotal,
    shipping_fee = v_shipping,
    total = v_total,
    updated_at = now()
  WHERE id = v_order_id;

  RETURN QUERY
  SELECT
    v_order_id,
    v_order_number,
    v_subtotal,
    v_shipping,
    v_total,
    'pending'::text,
    'pending'::text,
    v_created_at;
END;
$$;

-- Lock down create_order_atomic strictly to service_role (zero public/anon exposure!)
REVOKE ALL ON FUNCTION public.create_order_atomic(uuid, text, text, text, jsonb, text, text, text, numeric, jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.create_order_atomic(uuid, text, text, text, jsonb, text, text, text, numeric, jsonb) TO service_role;

-- 3. Staff & Admin Atomic Order Status Transition + Auto-Restock on Cancel/Refund
CREATE OR REPLACE FUNCTION public.update_order_status_atomic(
  p_order_id uuid,
  p_new_status text,
  p_payment_status text DEFAULT NULL
)
RETURNS TABLE (
  order_id uuid,
  order_number text,
  status text,
  payment_status text,
  stock_restored boolean
)
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public, private
AS $$
DECLARE
  v_order record;
  v_item record;
  v_prod record;
  v_restored boolean;
  v_next_pay text;
BEGIN
  IF NOT private.is_staff_or_admin() THEN
    RAISE EXCEPTION 'Unauthorized: staff or admin role required.';
  END IF;

  IF p_new_status NOT IN ('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded') THEN
    RAISE EXCEPTION 'Invalid order status: %', p_new_status;
  END IF;

  IF p_payment_status IS NOT NULL AND p_payment_status NOT IN ('pending', 'paid', 'failed', 'refunded') THEN
    RAISE EXCEPTION 'Invalid payment status: %', p_payment_status;
  END IF;

  SELECT *
  INTO v_order
  FROM public.orders
  WHERE id = p_order_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Order not found.';
  END IF;

  v_restored := v_order.stock_restored;
  v_next_pay := COALESCE(p_payment_status, v_order.payment_status);

  -- Auto-restock once if moving to cancelled or refunded
  IF p_new_status IN ('cancelled', 'refunded') AND v_order.stock_restored = false THEN
    FOR v_item IN
      SELECT product_id, quantity
      FROM public.order_items
      WHERE order_id = p_order_id AND product_id IS NOT NULL
    LOOP
      SELECT id, stock
      INTO v_prod
      FROM public.products
      WHERE id = v_item.product_id
      FOR UPDATE;

      IF FOUND AND v_prod.stock IS NOT NULL THEN
        UPDATE public.products
        SET stock = v_prod.stock + v_item.quantity, updated_at = now()
        WHERE id = v_prod.id;

        INSERT INTO public.inventory_movements (
          product_id,
          change_qty,
          previous_stock,
          new_stock,
          reason,
          reference_code,
          notes,
          created_by
        )
        VALUES (
          v_prod.id,
          v_item.quantity,
          v_prod.stock,
          v_prod.stock + v_item.quantity,
          'return',
          v_order.order_number,
          'Auto-restock on order ' || p_new_status,
          (SELECT auth.uid())
        );
      END IF;
    END LOOP;
    v_restored := true;
  END IF;

  -- If reactivated from cancelled/refunded and stock had been restored, deduct stock again safely
  IF p_new_status NOT IN ('cancelled', 'refunded') AND v_order.stock_restored = true THEN
    FOR v_item IN
      SELECT product_id, product_name, quantity
      FROM public.order_items
      WHERE order_id = p_order_id AND product_id IS NOT NULL
    LOOP
      SELECT id, stock
      INTO v_prod
      FROM public.products
      WHERE id = v_item.product_id
      FOR UPDATE;

      IF FOUND AND v_prod.stock IS NOT NULL THEN
        IF v_prod.stock < v_item.quantity THEN
          RAISE EXCEPTION 'Cannot reactivate order: insufficient stock for "%".', v_item.product_name;
        END IF;

        UPDATE public.products
        SET stock = v_prod.stock - v_item.quantity, updated_at = now()
        WHERE id = v_prod.id;

        INSERT INTO public.inventory_movements (
          product_id,
          change_qty,
          previous_stock,
          new_stock,
          reason,
          reference_code,
          notes,
          created_by
        )
        VALUES (
          v_prod.id,
          -v_item.quantity,
          v_prod.stock,
          v_prod.stock - v_item.quantity,
          'sale',
          v_order.order_number,
          'Order reactivated to ' || p_new_status,
          (SELECT auth.uid())
        );
      END IF;
    END LOOP;
    v_restored := false;
  END IF;

  UPDATE public.orders
  SET
    status = p_new_status,
    payment_status = v_next_pay,
    stock_restored = v_restored,
    updated_at = now()
  WHERE id = p_order_id;

  RETURN QUERY
  SELECT v_order.id, v_order.order_number, p_new_status, v_next_pay, v_restored;
END;
$$;

REVOKE ALL ON FUNCTION public.update_order_status_atomic(uuid, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.update_order_status_atomic(uuid, text, text) TO authenticated;
