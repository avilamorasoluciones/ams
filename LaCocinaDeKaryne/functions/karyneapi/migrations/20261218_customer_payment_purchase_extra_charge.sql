-- Keep customer preferences separate from each transaction's actual payment components.
-- Store actual extra purchase charges and capitalize directly attributable costs into inventory.
ALTER TABLE public.customers
  ADD COLUMN IF NOT EXISTS payment_preferences jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS preferred_currencies text[] NOT NULL DEFAULT ARRAY[]::text[];

ALTER TABLE public.customers
  DROP CONSTRAINT IF EXISTS customers_payment_preferences_array_check,
  ADD CONSTRAINT customers_payment_preferences_array_check
    CHECK (jsonb_typeof(payment_preferences)='array'),
  DROP CONSTRAINT IF EXISTS customers_preferred_currencies_check,
  ADD CONSTRAINT customers_preferred_currencies_check
    CHECK (preferred_currencies <@ ARRAY['USD','VES','COP']::text[]);

ALTER TABLE public.purchases
  ADD COLUMN IF NOT EXISTS extra_charge_label text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS extra_charge_amount numeric(16,2) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS extra_charge_currency text NOT NULL DEFAULT 'USD',
  ADD COLUMN IF NOT EXISTS extra_charge_exchange_rate numeric(18,6),
  ADD COLUMN IF NOT EXISTS extra_charge_usd numeric(14,2) NOT NULL DEFAULT 0;

ALTER TABLE public.purchases
  DROP CONSTRAINT IF EXISTS purchases_extra_charge_amount_check,
  ADD CONSTRAINT purchases_extra_charge_amount_check CHECK (extra_charge_amount >= 0),
  DROP CONSTRAINT IF EXISTS purchases_extra_charge_currency_check,
  ADD CONSTRAINT purchases_extra_charge_currency_check CHECK (extra_charge_currency IN ('USD','VES','COP')),
  DROP CONSTRAINT IF EXISTS purchases_extra_charge_usd_check,
  ADD CONSTRAINT purchases_extra_charge_usd_check CHECK (extra_charge_usd >= 0),
  DROP CONSTRAINT IF EXISTS purchases_extra_charge_rate_check,
  ADD CONSTRAINT purchases_extra_charge_rate_check CHECK (
    (extra_charge_currency='USD' AND extra_charge_exchange_rate IS NULL)
    OR (extra_charge_currency IN ('VES','COP') AND
        (extra_charge_exchange_rate IS NULL OR extra_charge_exchange_rate > 0))
  );

INSERT INTO public.system_migrations (key,details)
VALUES (
  '20261218_customer_payment_purchase_extra_charge',
  '{"version":1,"features":["customer_payment_preferences","customer_preferred_currencies","purchase_actual_extra_charge","capitalized_inventory_acquisition_cost"]}'::jsonb
)
ON CONFLICT (key) DO NOTHING;
