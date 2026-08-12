-- Fix RLS policies for admin operations

-- 1. Drop existing policies first
DROP POLICY IF EXISTS "Admin can manage gallery_images" ON gallery_images;
DROP POLICY IF EXISTS "Admin can manage validation_requests" ON validation_requests;
DROP POLICY IF EXISTS "Admin can manage access_tokens" ON access_tokens;
DROP POLICY IF EXISTS "Public can view visible images" ON gallery_images;
DROP POLICY IF EXISTS "Public can insert validation requests" ON validation_requests;
DROP POLICY IF EXISTS "Enable all for authenticated users" ON gallery_images;
DROP POLICY IF EXISTS "Enable all for authenticated users" ON validation_requests;
DROP POLICY IF EXISTS "Enable all for authenticated users" ON access_tokens;

-- 2. Create policies that allow authenticated users (admin) to do all operations
CREATE POLICY "Enable all for authenticated users" ON gallery_images
  FOR ALL USING (auth.role() = 'authenticated')
  WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Enable all for authenticated users" ON validation_requests
  FOR ALL USING (auth.role() = 'authenticated')
  WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Enable all for authenticated users" ON access_tokens
  FOR ALL USING (auth.role() = 'authenticated')
  WITH CHECK (auth.role() = 'authenticated');

-- 3. Public policies
CREATE POLICY "Public can view visible images" ON gallery_images
  FOR SELECT USING (visible = true);

CREATE POLICY "Public can insert validation requests" ON validation_requests
  FOR INSERT WITH CHECK (true);

-- 4. Create Storage buckets
INSERT INTO storage.buckets (id, name, public) 
VALUES ('gallery', 'gallery', true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO storage.buckets (id, name, public) 
VALUES ('proofs', 'proofs', true)
ON CONFLICT (id) DO NOTHING;

-- 5. Drop existing storage policies
DROP POLICY IF EXISTS "Allow authenticated uploads gallery" ON storage.objects;
DROP POLICY IF EXISTS "Allow public view gallery" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated uploads proofs" ON storage.objects;
DROP POLICY IF EXISTS "Allow public view proofs" ON storage.objects;

-- 6. Storage policies for gallery bucket
CREATE POLICY "Allow authenticated uploads gallery" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'gallery');

CREATE POLICY "Allow public view gallery" ON storage.objects
  FOR SELECT TO public
  USING (bucket_id = 'gallery');

-- 7. Storage policies for proofs bucket
CREATE POLICY "Allow authenticated uploads proofs" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'proofs');

CREATE POLICY "Allow public view proofs" ON storage.objects
  FOR SELECT TO public
  USING (bucket_id = 'proofs');