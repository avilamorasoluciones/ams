ALTER TABLE public.customers
  ADD COLUMN IF NOT EXISTS phones jsonb NOT NULL DEFAULT '[]'::jsonb;

UPDATE public.customers
SET phones = CASE
  WHEN COALESCE(phone,'') <> '' THEN jsonb_build_array(
    jsonb_build_object('phone', phone, 'label', 'Principal', 'isPrimary', true)
  )
  ELSE '[]'::jsonb
END
WHERE phones IS NULL OR phones = '[]'::jsonb;

INSERT INTO public.system_migrations (key, details)
VALUES (
  '20261217_customer_contacts',
  '{"version":1,"features":["multi_country_phone_numbers","multiple_customer_phones","customer_deduplication"]}'::jsonb
)
ON CONFLICT (key) DO NOTHING;
