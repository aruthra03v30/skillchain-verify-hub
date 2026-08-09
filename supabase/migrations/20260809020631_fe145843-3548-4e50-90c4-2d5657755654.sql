ALTER TABLE public.credentials
  ADD COLUMN IF NOT EXISTS contract_address text,
  ADD COLUMN IF NOT EXISTS chain_id bigint,
  ADD COLUMN IF NOT EXISTS block_number bigint,
  ADD COLUMN IF NOT EXISTS on_chain_confirmed boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS confirmed_at timestamptz;

DROP POLICY IF EXISTS "issuer reads student profiles" ON public.profiles;
CREATE POLICY "issuer reads student profiles"
ON public.profiles FOR SELECT TO authenticated
USING (
  public.has_role(auth.uid(), 'issuer')
  AND EXISTS (SELECT 1 FROM public.students s WHERE s.profile_id = profiles.id)
);

DROP FUNCTION IF EXISTS public.verify_credential(uuid);
CREATE OR REPLACE FUNCTION public.verify_credential(_credential_id uuid)
RETURNS TABLE(
  id uuid, title text, credential_type text, description text,
  issue_date date, expiry_date date, status public.credential_status,
  document_hash text, student_name text, issuer_name text,
  blockchain_transaction_id text, blockchain_network text, wallet_address text,
  contract_address text, chain_id bigint, block_number bigint,
  on_chain_confirmed boolean, confirmed_at timestamptz
)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
  SELECT c.id, c.title, c.credential_type, c.description, c.issue_date, c.expiry_date,
         c.status, c.document_hash,
         COALESCE(sp.full_name,'Unknown student'),
         COALESCE(i.organization_name,'Unknown issuer'),
         c.blockchain_transaction_id, c.blockchain_network, c.wallet_address,
         c.contract_address, c.chain_id, c.block_number, c.on_chain_confirmed, c.confirmed_at
  FROM public.credentials c
  LEFT JOIN public.students s ON s.id = c.student_id
  LEFT JOIN public.profiles sp ON sp.id = s.profile_id
  LEFT JOIN public.issuers i ON i.id = c.issuer_id
  WHERE c.id = _credential_id;
$$;

REVOKE ALL ON FUNCTION public.verify_credential(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.verify_credential(uuid) TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.find_credential_by_hash(_document_hash text)
RETURNS TABLE(id uuid)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
  SELECT c.id FROM public.credentials c
  WHERE lower(c.document_hash) = lower(_document_hash)
  ORDER BY c.created_at DESC
  LIMIT 1;
$$;

REVOKE ALL ON FUNCTION public.find_credential_by_hash(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.find_credential_by_hash(text) TO anon, authenticated;