
-- Museums
CREATE TABLE public.museums (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  city TEXT,
  region TEXT,
  description_fr TEXT,
  description_en TEXT,
  history_fr TEXT,
  history_en TEXT,
  cover_image_url TEXT,
  founded_year INT,
  address TEXT,
  contact_email TEXT,
  contact_phone TEXT,
  website_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.museums TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.museums TO authenticated;
GRANT ALL ON public.museums TO service_role;
ALTER TABLE public.museums ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Museums are publicly viewable" ON public.museums FOR SELECT USING (true);

-- Artworks
CREATE TABLE public.artworks (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  museum_id UUID REFERENCES public.museums(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  artist TEXT,
  period TEXT,
  origin_region TEXT,
  material TEXT,
  description_fr TEXT,
  description_en TEXT,
  image_url TEXT,
  year_created TEXT,
  inventory_number TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.artworks TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.artworks TO authenticated;
GRANT ALL ON public.artworks TO service_role;
ALTER TABLE public.artworks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Artworks are publicly viewable" ON public.artworks FOR SELECT USING (true);

-- News
CREATE TABLE public.news (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title_fr TEXT NOT NULL,
  title_en TEXT,
  excerpt_fr TEXT,
  excerpt_en TEXT,
  body_fr TEXT,
  body_en TEXT,
  cover_image_url TEXT,
  source TEXT, -- ICOM | UNESCO | Cameroun
  published_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.news TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.news TO authenticated;
GRANT ALL ON public.news TO service_role;
ALTER TABLE public.news ENABLE ROW LEVEL SECURITY;
CREATE POLICY "News is publicly viewable" ON public.news FOR SELECT USING (true);

-- Secured documents (certificates, contracts) -- NO public SELECT.
-- Lookup happens via SECURITY DEFINER function so the table itself is locked.
CREATE TABLE public.secured_documents (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  reference TEXT NOT NULL UNIQUE,
  document_type TEXT NOT NULL, -- contract | certificate | deed | provenance
  artwork_id UUID REFERENCES public.artworks(id) ON DELETE SET NULL,
  issued_at DATE,
  issuer TEXT,
  notes TEXT,
  storage_path TEXT NOT NULL, -- path inside private bucket "secured-documents"
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.secured_documents TO authenticated;
GRANT ALL ON public.secured_documents TO service_role;
ALTER TABLE public.secured_documents ENABLE ROW LEVEL SECURITY;
-- No SELECT policy for anon. Authenticated curators can read all (extend later w/ roles).
CREATE POLICY "Authenticated users can view documents" ON public.secured_documents
  FOR SELECT TO authenticated USING (true);

-- Public verification function: returns minimal metadata + associated artwork info
-- without exposing storage_path. Storage path is only used server-side to sign URLs.
CREATE OR REPLACE FUNCTION public.verify_document(_reference TEXT)
RETURNS TABLE (
  reference TEXT,
  document_type TEXT,
  issued_at DATE,
  issuer TEXT,
  artwork_title TEXT,
  artwork_slug TEXT,
  artwork_image_url TEXT,
  artwork_artist TEXT,
  museum_name TEXT,
  museum_slug TEXT
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    d.reference,
    d.document_type,
    d.issued_at,
    d.issuer,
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
$$;

GRANT EXECUTE ON FUNCTION public.verify_document(TEXT) TO anon, authenticated;

-- updated_at trigger
CREATE OR REPLACE FUNCTION public.touch_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END $$;

CREATE TRIGGER trg_museums_touch BEFORE UPDATE ON public.museums
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
CREATE TRIGGER trg_artworks_touch BEFORE UPDATE ON public.artworks
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
CREATE TRIGGER trg_secured_documents_touch BEFORE UPDATE ON public.secured_documents
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
