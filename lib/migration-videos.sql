-- Migration: Support images ET vidéos dans la galerie
-- À exécuter dans le SQL Editor Supabase du nouveau projet

-- 1. Ajouter la colonne media_type à gallery_images (si inexistante)
ALTER TABLE gallery_images
  ADD COLUMN IF NOT EXISTS media_type TEXT NOT NULL DEFAULT 'image'
  CHECK (media_type IN ('image', 'video'));

-- 2. S'assurer que le bucket de stockage 'gallery' existe (public)
INSERT INTO storage.buckets (id, name, public)
VALUES ('gallery', 'gallery', true)
ON CONFLICT (id) DO NOTHING;

-- 3. Politiques de stockage pour le bucket gallery
DROP POLICY IF EXISTS "Allow authenticated uploads gallery" ON storage.objects;
DROP POLICY IF EXISTS "Allow public view gallery" ON storage.objects;

CREATE POLICY "Allow authenticated uploads gallery" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'gallery');

CREATE POLICY "Allow public view gallery" ON storage.objects
  FOR SELECT TO public
  USING (bucket_id = 'gallery');

-- Rappel : si les tables n'existent pas encore dans ce projet,
-- exécutez d'abord lib/schema.sql intégralement puis ce fichier.