CREATE TABLE public.payment_options (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reference_key text NOT NULL,
  kind text NOT NULL DEFAULT 'international_registration',
  label_fr text NOT NULL,
  label_en text,
  description_fr text,
  description_en text,
  amount numeric(12,2),
  currency text NOT NULL DEFAULT 'USD',
  payment_url text NOT NULL,
  active boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX payment_options_ref_idx ON public.payment_options(reference_key);
GRANT SELECT ON public.payment_options TO anon, authenticated;
GRANT ALL ON public.payment_options TO service_role;
ALTER TABLE public.payment_options ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Active payment options are public" ON public.payment_options FOR SELECT USING (active = true);
CREATE TRIGGER trg_payment_options_touch BEFORE UPDATE ON public.payment_options FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();