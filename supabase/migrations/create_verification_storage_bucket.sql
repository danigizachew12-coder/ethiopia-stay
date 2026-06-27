-- Note: Storage buckets need to be created via Supabase Dashboard or CLI
-- This SQL is for reference only

-- Create storage bucket for verification documents
-- Run in Supabase Dashboard: Storage > New Bucket
-- Bucket name: verification-documents
-- Public bucket: No (private bucket for security)

-- After creating the bucket, add this policy via SQL Editor:
-- Allow authenticated users to upload their own verification documents
CREATE POLICY "Auth Upload Verification Documents"
ON storage.objects
FOR INSERT
WITH CHECK (
  bucket_id = 'verification-documents' 
  AND auth.role() = 'authenticated'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Allow authenticated users to read their own verification documents
CREATE POLICY "Auth Read Own Verification Documents"
ON storage.objects
FOR SELECT
USING (
  bucket_id = 'verification-documents' 
  AND auth.role() = 'authenticated'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Allow admins to read all verification documents
CREATE POLICY "Admin Read All Verification Documents"
ON storage.objects
FOR SELECT
USING (
  bucket_id = 'verification-documents' 
  AND (
    SELECT role FROM user_profiles WHERE id = auth.uid()
  ) = 'admin'
);
