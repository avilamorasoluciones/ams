-- Keep the reliability of each unit-cost snapshot at the time of sale.
ALTER TABLE public.sale_items
  ADD COLUMN IF NOT EXISTS unit_cost_status text NOT NULL DEFAULT 'unknown';

ALTER TABLE public.sale_items DROP CONSTRAINT IF EXISTS sale_items_unit_cost_status_check;
ALTER TABLE public.sale_items ADD CONSTRAINT sale_items_unit_cost_status_check
  CHECK (unit_cost_status IN ('known','estimated','unknown'));

UPDATE public.sale_items
   SET unit_cost_status=CASE WHEN unit_cost_usd IS NULL THEN 'unknown' ELSE 'estimated' END
 WHERE unit_cost_status='unknown' AND unit_cost_usd IS NOT NULL;

INSERT INTO public.system_migrations(key)
VALUES ('20261217_sales_cost_basis_status')
ON CONFLICT (key) DO NOTHING;
