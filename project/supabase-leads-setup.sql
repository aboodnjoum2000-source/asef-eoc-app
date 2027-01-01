-- Apply after the existing schema migrations on a new ASEF EOC sales database.
-- The sales form uses the anonymous role and Prefer: return=minimal.
BEGIN;

ALTER TABLE public.leads
  ADD COLUMN IF NOT EXISTS organization text,
  ADD COLUMN IF NOT EXISTS contact_name text,
  ADD COLUMN IF NOT EXISTS phone text,
  ADD COLUMN IF NOT EXISTS plan text;

-- Keep legacy records. New submissions use organization instead of org_name.
DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'leads' AND column_name = 'org_name'
  ) THEN
    ALTER TABLE public.leads ALTER COLUMN org_name DROP NOT NULL;
  END IF;
END
$$;

ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;
GRANT USAGE ON SCHEMA public TO anon;
REVOKE INSERT ON TABLE public.leads FROM anon;
GRANT INSERT (organization, contact_name, phone, plan) ON TABLE public.leads TO anon;

DROP POLICY IF EXISTS asef_leads_anon_insert ON public.leads;
CREATE POLICY asef_leads_anon_insert
  ON public.leads
  FOR INSERT
  TO anon
  WITH CHECK (
    btrim(organization) <> '' AND
    btrim(contact_name) <> '' AND
    btrim(phone) <> ''
  );

NOTIFY pgrst, 'reload schema';
COMMIT;
