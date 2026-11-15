CREATE OR REPLACE FUNCTION public.verify_document_files(_reference text)
RETURNS TABLE(storage_path text, kind text, caption_fr text, caption_en text, watermark text, sort_order integer)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT f.storage_path, f.kind, f.caption_fr, f.caption_en, f.watermark, f.sort_order
  FROM public.secured_document_files f
  JOIN public.secured_documents d ON d.id = f.document_id
  WHERE length(regexp_replace(_reference, '[^A-Za-z0-9]', '', 'g')) BETWEEN 3 AND 64
    AND upper(regexp_replace(d.reference, '[^A-Za-z0-9]', '', 'g')) = upper(regexp_replace(_reference, '[^A-Za-z0-9]', '', 'g'))
  ORDER BY f.sort_order, f.id;
$$;
REVOKE ALL ON FUNCTION public.verify_document_files(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.verify_document_files(text) TO anon, authenticated, service_role;

CREATE OR REPLACE FUNCTION public.can_read_verification_file(_path text)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.secured_documents d
    WHERE length(regexp_replace(coalesce(nullif(current_setting('request.headers', true), '')::jsonb ->> 'x-document-reference', ''), '[^A-Za-z0-9]', '', 'g')) BETWEEN 3 AND 64
      AND upper(regexp_replace(d.reference, '[^A-Za-z0-9]', '', 'g')) = upper(regexp_replace(coalesce(nullif(current_setting('request.headers', true), '')::jsonb ->> 'x-document-reference', ''), '[^A-Za-z0-9]', '', 'g'))
      AND (d.storage_path = _path OR EXISTS (SELECT 1 FROM public.secured_document_files f WHERE f.document_id = d.id AND f.storage_path = _path))
  );
$$;
REVOKE ALL ON FUNCTION public.can_read_verification_file(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.can_read_verification_file(text) TO anon, authenticated, service_role;
CREATE POLICY "Exact reference grants document file access" ON storage.objects FOR SELECT TO anon
USING (bucket_id = 'secured-documents' AND public.can_read_verification_file(name));