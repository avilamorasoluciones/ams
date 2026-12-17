-- Add payment traceability and reconciliation states without rewriting historic amounts.
ALTER TABLE public.order_payments
  ADD COLUMN IF NOT EXISTS payment_status text NOT NULL DEFAULT 'reported',
  ADD COLUMN IF NOT EXISTS payment_reference text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS bank_name text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS payer_name text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS note text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS verified_at timestamptz;
ALTER TABLE public.order_payments DROP CONSTRAINT IF EXISTS order_payments_payment_status_check;
ALTER TABLE public.order_payments ADD CONSTRAINT order_payments_payment_status_check
  CHECK (payment_status IN ('reported','pending','verified','rejected'));
CREATE INDEX IF NOT EXISTS order_payments_status_created_idx
  ON public.order_payments(payment_status,created_at DESC);

ALTER TABLE public.sale_payments
  ADD COLUMN IF NOT EXISTS payment_status text NOT NULL DEFAULT 'verified',
  ADD COLUMN IF NOT EXISTS payment_reference text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS bank_name text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS payer_name text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS note text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS verified_at timestamptz;
ALTER TABLE public.sale_payments DROP CONSTRAINT IF EXISTS sale_payments_payment_status_check;
ALTER TABLE public.sale_payments ADD CONSTRAINT sale_payments_payment_status_check
  CHECK (payment_status IN ('pending','verified','rejected'));
UPDATE public.sale_payments SET verified_at=created_at
 WHERE payment_status='verified' AND verified_at IS NULL;
CREATE INDEX IF NOT EXISTS sale_payments_status_created_idx
  ON public.sale_payments(payment_status,created_at DESC);

ALTER TABLE public.purchase_payments
  ADD COLUMN IF NOT EXISTS payment_status text NOT NULL DEFAULT 'verified',
  ADD COLUMN IF NOT EXISTS payment_reference text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS bank_name text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS payer_name text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS note text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS verified_at timestamptz;
ALTER TABLE public.purchase_payments DROP CONSTRAINT IF EXISTS purchase_payments_payment_status_check;
ALTER TABLE public.purchase_payments ADD CONSTRAINT purchase_payments_payment_status_check
  CHECK (payment_status IN ('pending','verified','rejected'));
UPDATE public.purchase_payments SET verified_at=created_at
 WHERE payment_status='verified' AND verified_at IS NULL;
CREATE INDEX IF NOT EXISTS purchase_payments_status_created_idx
  ON public.purchase_payments(payment_status,created_at DESC);

ALTER TABLE public.expense_payments
  ADD COLUMN IF NOT EXISTS payment_status text NOT NULL DEFAULT 'verified',
  ADD COLUMN IF NOT EXISTS payment_reference text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS bank_name text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS payer_name text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS note text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS verified_at timestamptz;
ALTER TABLE public.expense_payments DROP CONSTRAINT IF EXISTS expense_payments_payment_status_check;
ALTER TABLE public.expense_payments ADD CONSTRAINT expense_payments_payment_status_check
  CHECK (payment_status IN ('pending','verified','rejected'));
UPDATE public.expense_payments SET verified_at=created_at
 WHERE payment_status='verified' AND verified_at IS NULL;
CREATE INDEX IF NOT EXISTS expense_payments_status_created_idx
  ON public.expense_payments(payment_status,created_at DESC);

INSERT INTO public.system_migrations(key,details)
VALUES (
  '20261217_payment_reconciliation_traceability',
  jsonb_build_object('version',1,'features',jsonb_build_array('per_component_payment_status','bank_and_reference_metadata','verified_at','admin_audit_trail'))
)
ON CONFLICT (key) DO NOTHING;
