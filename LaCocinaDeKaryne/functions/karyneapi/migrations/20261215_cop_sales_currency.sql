ALTER TABLE public.business_settings
  ADD COLUMN IF NOT EXISTS cop_rate numeric(20,6) NOT NULL DEFAULT 0;

ALTER TABLE public.sales
  DROP CONSTRAINT IF EXISTS sales_payment_currency_check;

ALTER TABLE public.sales
  ADD CONSTRAINT sales_payment_currency_check CHECK (payment_currency IN ('USD', 'VES', 'COP'));

INSERT INTO public.system_migrations (key, details)
VALUES ('20261215_cop_sales_currency', '{"currency":"COP"}'::jsonb)
ON CONFLICT (key) DO NOTHING;
