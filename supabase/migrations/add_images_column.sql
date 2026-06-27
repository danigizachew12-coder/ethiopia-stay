-- Add images column to properties table
ALTER TABLE properties 
ADD COLUMN IF NOT EXISTS images text[];
