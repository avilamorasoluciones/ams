-- Multi-payment ledger, purchasing, operating expenses and inventory cost snapshots.
-- This migration is additive and is applied to the isolated Karyne feature branch first.

ALTER TABLE public.sales DROP CONSTRAINT IF EXISTS sales_payment_currency_check;
ALTER TABLE public.sales ADD CONSTRAINT sales_payment_currency_check
  CHECK (payment_currency = ANY (ARRAY['USD'::text,'VES'::text,'COP'::text,'MIXED'::text]));

ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS average_cost_usd numeric(14,4),
  ADD COLUMN IF NOT EXISTS cost_basis_status text NOT NULL DEFAULT 'unknown';
ALTER TABLE public.products DROP CONSTRAINT IF EXISTS products_cost_basis_status_check;
ALTER TABLE public.products ADD CONSTRAINT products_cost_basis_status_check
  CHECK (cost_basis_status IN ('unknown','known','estimated'));
ALTER TABLE public.products DROP CONSTRAINT IF EXISTS products_average_cost_usd_check;
ALTER TABLE public.products ADD CONSTRAINT products_average_cost_usd_check
  CHECK (average_cost_usd IS NULL OR average_cost_usd >= 0);

ALTER TABLE public.sale_items
  ADD COLUMN IF NOT EXISTS unit_cost_usd numeric(14,4);
ALTER TABLE public.sale_items DROP CONSTRAINT IF EXISTS sale_items_unit_cost_usd_check;
ALTER TABLE public.sale_items ADD CONSTRAINT sale_items_unit_cost_usd_check
  CHECK (unit_cost_usd IS NULL OR unit_cost_usd >= 0);

CREATE TABLE IF NOT EXISTS public.sale_payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sale_id uuid NOT NULL REFERENCES public.sales(id) ON DELETE CASCADE,
  currency text NOT NULL CHECK (currency IN ('USD','VES','COP')),
  amount numeric(16,2) NOT NULL CHECK (amount > 0),
  exchange_rate numeric(18,6),
  amount_usd numeric(14,2) NOT NULL CHECK (amount_usd > 0),
  payment_method text NOT NULL CHECK (length(btrim(payment_method)) > 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT sale_payments_rate_check CHECK (
    (currency='USD' AND exchange_rate IS NULL) OR
    (currency IN ('VES','COP') AND exchange_rate IS NOT NULL AND exchange_rate>0)
  )
);
CREATE INDEX IF NOT EXISTS sale_payments_sale_idx ON public.sale_payments(sale_id,created_at);
CREATE INDEX IF NOT EXISTS sale_payments_currency_idx ON public.sale_payments(currency,created_at DESC);

CREATE TABLE IF NOT EXISTS public.order_payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  currency text NOT NULL CHECK (currency IN ('USD','VES','COP')),
  amount numeric(16,2) NOT NULL CHECK (amount > 0),
  exchange_rate numeric(18,6),
  amount_usd numeric(14,2) NOT NULL CHECK (amount_usd > 0),
  payment_method text NOT NULL CHECK (length(btrim(payment_method)) > 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT order_payments_rate_check CHECK (
    (currency='USD' AND exchange_rate IS NULL) OR
    (currency IN ('VES','COP') AND exchange_rate IS NOT NULL AND exchange_rate>0)
  )
);
CREATE INDEX IF NOT EXISTS order_payments_order_idx ON public.order_payments(order_id,created_at);

-- Legacy sales are represented as one payment component. Their original paid amount,
-- currency and exchange-rate snapshots are kept; the historical method is explicitly unknown.
INSERT INTO public.sale_payments(sale_id,currency,amount,exchange_rate,amount_usd,payment_method,created_at)
SELECT s.id,s.payment_currency,s.paid_total,
       CASE WHEN s.payment_currency='USD' THEN NULL ELSE s.exchange_rate END,
       s.total,'No especificado',s.created_at
FROM public.sales s
WHERE s.payment_currency IN ('USD','VES','COP')
  AND NOT EXISTS (SELECT 1 FROM public.sale_payments p WHERE p.sale_id=s.id);

CREATE TABLE IF NOT EXISTS public.suppliers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  phone text NOT NULL DEFAULT '',
  notes text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS suppliers_name_unique_idx ON public.suppliers(lower(trim(name)));

CREATE TABLE IF NOT EXISTS public.purchases (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  supplier_id uuid REFERENCES public.suppliers(id) ON DELETE SET NULL,
  supplier_name_snapshot text NOT NULL DEFAULT '',
  reference text NOT NULL DEFAULT '',
  notes text NOT NULL DEFAULT '',
  total_usd numeric(14,2) NOT NULL CHECK (total_usd >= 0),
  status text NOT NULL DEFAULT 'confirmed' CHECK (status IN ('confirmed','cancelled')),
  purchased_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS purchases_date_idx ON public.purchases(purchased_at DESC);
CREATE INDEX IF NOT EXISTS purchases_supplier_idx ON public.purchases(supplier_id,purchased_at DESC);

CREATE TABLE IF NOT EXISTS public.purchase_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  purchase_id uuid NOT NULL REFERENCES public.purchases(id) ON DELETE CASCADE,
  product_id uuid REFERENCES public.products(id) ON DELETE SET NULL,
  product_name_snapshot text NOT NULL,
  quantity integer NOT NULL CHECK (quantity > 0),
  unit_cost_usd numeric(14,4) NOT NULL CHECK (unit_cost_usd >= 0),
  line_total_usd numeric(14,2) NOT NULL CHECK (line_total_usd >= 0),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS purchase_items_purchase_idx ON public.purchase_items(purchase_id);
CREATE INDEX IF NOT EXISTS purchase_items_product_idx ON public.purchase_items(product_id,created_at DESC);

CREATE TABLE IF NOT EXISTS public.purchase_payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  purchase_id uuid NOT NULL REFERENCES public.purchases(id) ON DELETE CASCADE,
  currency text NOT NULL CHECK (currency IN ('USD','VES','COP')),
  amount numeric(16,2) NOT NULL CHECK (amount > 0),
  exchange_rate numeric(18,6),
  amount_usd numeric(14,2) NOT NULL CHECK (amount_usd > 0),
  payment_method text NOT NULL CHECK (length(btrim(payment_method)) > 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT purchase_payments_rate_check CHECK (
    (currency='USD' AND exchange_rate IS NULL) OR
    (currency IN ('VES','COP') AND exchange_rate IS NOT NULL AND exchange_rate>0)
  )
);
CREATE INDEX IF NOT EXISTS purchase_payments_purchase_idx ON public.purchase_payments(purchase_id,created_at);

CREATE TABLE IF NOT EXISTS public.expenses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  category text NOT NULL DEFAULT 'Otros',
  notes text NOT NULL DEFAULT '',
  total_usd numeric(14,2) NOT NULL CHECK (total_usd > 0),
  status text NOT NULL DEFAULT 'confirmed' CHECK (status IN ('confirmed','cancelled')),
  spent_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS expenses_date_idx ON public.expenses(spent_at DESC);
CREATE INDEX IF NOT EXISTS expenses_category_date_idx ON public.expenses(category,spent_at DESC);

CREATE TABLE IF NOT EXISTS public.expense_payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  expense_id uuid NOT NULL REFERENCES public.expenses(id) ON DELETE CASCADE,
  currency text NOT NULL CHECK (currency IN ('USD','VES','COP')),
  amount numeric(16,2) NOT NULL CHECK (amount > 0),
  exchange_rate numeric(18,6),
  amount_usd numeric(14,2) NOT NULL CHECK (amount_usd > 0),
  payment_method text NOT NULL CHECK (length(btrim(payment_method)) > 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT expense_payments_rate_check CHECK (
    (currency='USD' AND exchange_rate IS NULL) OR
    (currency IN ('VES','COP') AND exchange_rate IS NOT NULL AND exchange_rate>0)
  )
);
CREATE INDEX IF NOT EXISTS expense_payments_expense_idx ON public.expense_payments(expense_id,created_at);

ALTER TABLE public.inventory_movements DROP CONSTRAINT IF EXISTS inventory_movements_movement_type_check;
ALTER TABLE public.inventory_movements ADD CONSTRAINT inventory_movements_movement_type_check
  CHECK (movement_type = ANY (ARRAY['sale'::text,'manual_sale'::text,'adjustment'::text,'restock'::text,'purchase'::text]));

INSERT INTO public.system_migrations(name)
VALUES ('20261217_multipay_purchases_finance')
ON CONFLICT (name) DO NOTHING;
