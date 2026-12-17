-- Preserve original purchase line currency and exchange-rate snapshot.
ALTER TABLE public.purchase_items
  ADD COLUMN IF NOT EXISTS unit_cost_currency text NOT NULL DEFAULT 'USD',
  ADD COLUMN IF NOT EXISTS unit_cost_amount numeric(16,4),
  ADD COLUMN IF NOT EXISTS unit_cost_exchange_rate numeric(18,6);

UPDATE public.purchase_items
   SET unit_cost_amount=unit_cost_usd
 WHERE unit_cost_amount IS NULL;

ALTER TABLE public.purchase_items DROP CONSTRAINT IF EXISTS purchase_items_cost_currency_check;
ALTER TABLE public.purchase_items ADD CONSTRAINT purchase_items_cost_currency_check
  CHECK (unit_cost_currency IN ('USD','VES','COP'));

ALTER TABLE public.purchase_items DROP CONSTRAINT IF EXISTS purchase_items_cost_rate_check;
ALTER TABLE public.purchase_items ADD CONSTRAINT purchase_items_cost_rate_check
  CHECK ((unit_cost_currency='USD' AND unit_cost_exchange_rate IS NULL)
      OR (unit_cost_currency IN ('VES','COP') AND unit_cost_exchange_rate IS NOT NULL AND unit_cost_exchange_rate>0));

ALTER TABLE public.purchase_items ALTER COLUMN unit_cost_amount SET NOT NULL;

INSERT INTO public.system_migrations(key)
VALUES ('20261217_purchase_cost_original_currency')
ON CONFLICT (key) DO NOTHING;
