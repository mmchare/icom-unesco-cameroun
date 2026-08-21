ALTER TABLE public.secured_documents
  ALTER COLUMN storage_path DROP NOT NULL,
  ADD COLUMN IF NOT EXISTS title_fr text,
  ADD COLUMN IF NOT EXISTS title_en text,
  ADD COLUMN IF NOT EXISTS holder_name text,
  ADD COLUMN IF NOT EXISTS holder_nationality text,
  ADD COLUMN IF NOT EXISTS seller_name text,
  ADD COLUMN IF NOT EXISTS collection_name text,
  ADD COLUMN IF NOT EXISTS origin_region text,
  ADD COLUMN IF NOT EXISTS notice_fr text,
  ADD COLUMN IF NOT EXISTS notice_en text,
  ADD COLUMN IF NOT EXISTS history_fr text,
  ADD COLUMN IF NOT EXISTS history_en text;

CREATE TABLE IF NOT EXISTS public.secured_document_files (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  document_id uuid NOT NULL REFERENCES public.secured_documents(id) ON DELETE CASCADE,
  storage_path text NOT NULL,
  kind text NOT NULL DEFAULT 'image',
  caption_fr text,
  caption_en text,
  watermark text,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT ALL ON public.secured_document_files TO service_role;
ALTER TABLE public.secured_document_files ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS secured_document_files_document_id_idx
  ON public.secured_document_files(document_id, sort_order);

DROP FUNCTION IF EXISTS public.verify_document(text);

CREATE OR REPLACE FUNCTION public.verify_document(_reference text)
RETURNS TABLE(
  document_id uuid,
  reference text,
  document_type text,
  title_fr text,
  title_en text,
  issued_at date,
  issuer text,
  holder_name text,
  holder_nationality text,
  seller_name text,
  collection_name text,
  origin_region text,
  notice_fr text,
  notice_en text,
  history_fr text,
  history_en text,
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
    d.id,
    d.reference,
    d.document_type,
    d.title_fr,
    d.title_en,
    d.issued_at,
    d.issuer,
    d.holder_name,
    d.holder_nationality,
    d.seller_name,
    d.collection_name,
    d.origin_region,
    d.notice_fr,
    d.notice_en,
    d.history_fr,
    d.history_en,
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
  WHERE upper(regexp_replace(d.reference, '[^A-Za-z0-9]', '', 'g'))
      = upper(regexp_replace(_reference, '[^A-Za-z0-9]', '', 'g'))
  LIMIT 1;
$function$;