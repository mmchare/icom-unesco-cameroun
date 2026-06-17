
-- Add bilingual description shown to public verifiers
ALTER TABLE public.secured_documents
  ADD COLUMN IF NOT EXISTS description_fr text,
  ADD COLUMN IF NOT EXISTS description_en text;

-- Update the public verification function to return the descriptions
DROP FUNCTION IF EXISTS public.verify_document(text);

CREATE OR REPLACE FUNCTION public.verify_document(_reference text)
RETURNS TABLE(
  reference text,
  document_type text,
  issued_at date,
  issuer text,
  description_fr text,
  description_en text,
  storage_path text,
  artwork_title text,
  artwork_slug text,
  artwork_image_url text,
  artwork_artist text,
  museum_name text,
  museum_slug text
)
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  SELECT
    d.reference,
    d.document_type,
    d.issued_at,
    d.issuer,
    d.description_fr,
    d.description_en,
    d.storage_path,
    a.title,
    a.slug,
    a.image_url,
    a.artist,
    m.name,
    m.slug
  FROM public.secured_documents d
  LEFT JOIN public.artworks a ON a.id = d.artwork_id
  LEFT JOIN public.museums m ON m.id = a.museum_id
  WHERE d.reference = _reference
  LIMIT 1;
$function$;
