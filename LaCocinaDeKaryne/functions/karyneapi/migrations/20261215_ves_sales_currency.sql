ALTER TABLE public.business_settings
  ADD COLUMN IF NOT EXISTS ves_rate numeric(20,6) NOT NULL DEFAULT 0;

ALTER TABLE public.sales
  ADD COLUMN IF NOT EXISTS payment_currency text NOT NULL DEFAULT 'USD',
  ADD COLUMN IF NOT EXISTS exchange_rate numeric(20,6),
  ADD COLUMN IF NOT EXISTS paid_total numeric(20,2) NOT NULL DEFAULT 0;

UPDATE public.sales
   SET paid_total = total
 WHERE paid_total = 0 AND total <> 0;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'sales_payment_currency_check') THEN
    ALTER TABLE public.sales
      ADD CONSTRAINT sales_payment_currency_check CHECK (payment_currency IN ('USD', 'VES'));
  END IF;
END $$;

INSERT INTO public.system_migrations (key, details)
VALUES ('20261215_ves_sales_currency', '{}'::jsonb)
ON CONFLICT (key) DO NOTHING;
