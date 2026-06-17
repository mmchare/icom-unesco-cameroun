
CREATE POLICY "Curators can read secured documents"
  ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'secured-documents');
CREATE POLICY "Curators can upload secured documents"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'secured-documents');
CREATE POLICY "Curators can update secured documents"
  ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'secured-documents');
CREATE POLICY "Curators can delete secured documents"
  ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'secured-documents');
