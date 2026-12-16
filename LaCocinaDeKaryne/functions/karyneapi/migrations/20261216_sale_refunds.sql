CREATE TABLE IF NOT EXISTS public.sale_refunds (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sale_id uuid NOT NULL REFERENCES public.sales(id) ON DELETE RESTRICT,
  request_key uuid NOT NULL DEFAULT gen_random_uuid() UNIQUE,
  refund_currency text NOT NULL CHECK (refund_currency IN ('USD','VES','COP')),
  refund_amount numeric(20,2) NOT NULL CHECK (refund_amount > 0),
  exchange_rate numeric(20,6),
  refund_amount_usd numeric(20,2) NOT NULL CHECK (refund_amount_usd > 0),
  payment_method text NOT NULL CHECK (length(btrim(payment_method)) > 0),
  reason text NOT NULL CHECK (length(btrim(reason)) > 0),
  notes text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'completed' CHECK (status IN ('pending','completed','voided')),
  restore_inventory boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz,
  CONSTRAINT sale_refunds_currency_rate_check CHECK (
    (refund_currency = 'USD' AND exchange_rate IS NULL)
    OR (refund_currency IN ('VES','COP') AND exchange_rate IS NOT NULL AND exchange_rate > 0)
  ),
  CONSTRAINT sale_refunds_completion_check CHECK (
    (status = 'completed' AND completed_at IS NOT NULL)
    OR (status IN ('pending','voided') AND completed_at IS NULL)
  )
);

CREATE INDEX IF NOT EXISTS sale_refunds_sale_created_idx ON public.sale_refunds (sale_id, created_at DESC);
CREATE INDEX IF NOT EXISTS sale_refunds_status_created_idx ON public.sale_refunds (status, created_at DESC);

INSERT INTO public.system_migrations (key, details)
VALUES ('20261216_sale_refunds', '{"version":1,"supports":["partial","full","pending","completed","voided","multi_currency","inventory_restore"]}'::jsonb)
ON CONFLICT (key) DO NOTHING;
