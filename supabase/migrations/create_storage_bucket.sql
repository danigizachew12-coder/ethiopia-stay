-- Note: Storage buckets need to be created via Supabase Dashboard or CLI
-- This SQL is for reference only

-- Create storage bucket for property images
-- Run in Supabase Dashboard: Storage > New Bucket
-- Bucket name: property-images
-- Public bucket: Yes

-- After creating the bucket, add this policy via SQL Editor:
-- Allow public read access to property images
CREATE POLICY "Public Access Property Images"
ON storage.objects
FOR SELECT
USING (bucket_id = 'property-images');

-- Allow authenticated users to upload images
CREATE POLICY "Auth Upload Property Images"
ON storage.objects
FOR INSERT
WITH CHECK (
  bucket_id = 'property-images' 
  AND auth.role() = 'authenticated'
);

-- Allow authenticated users to delete their own images
CREATE POLICY "Auth Delete Property Images"
ON storage.objects
FOR DELETE
USING (
  bucket_id = 'property-images' 
  AND auth.role() = 'authenticated'
);
