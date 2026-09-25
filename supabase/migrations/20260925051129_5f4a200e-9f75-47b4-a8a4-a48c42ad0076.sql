CREATE TABLE public.payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  provider text NOT NULL DEFAULT 'saspay',
  transaction_id text,
  reference_key text,
  status text NOT NULL DEFAULT 'pending',
  amount numeric(12,2),
  currency text,
  payer_name text,
  payer_email text,
  payer_phone text,
  raw_payload jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX payments_provider_txn_idx ON public.payments(provider, transaction_id) WHERE transaction_id IS NOT NULL;
CREATE INDEX payments_ref_idx ON public.payments(reference_key);
GRANT ALL ON public.payments TO service_role;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;