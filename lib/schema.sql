-- Create tables for Helena Mimi website

-- Gallery Categories
CREATE TABLE IF NOT EXISTS gallery_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Gallery Images
CREATE TABLE IF NOT EXISTS gallery_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  category_id UUID REFERENCES gallery_categories(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  media_type TEXT NOT NULL DEFAULT 'image' CHECK (media_type IN ('image', 'video')),
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  visible BOOLEAN DEFAULT true,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Validation Requests (simplified - no email/phone/username required)
CREATE TABLE IF NOT EXISTS validation_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  country TEXT NOT NULL,
  platform TEXT NOT NULL CHECK (platform IN ('1xbet', 'betwinner')),
  player_id TEXT NOT NULL,
  registration_date DATE NOT NULL,
  screenshot_url TEXT,
  comment TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Access Tokens
CREATE TABLE IF NOT EXISTS access_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  token TEXT NOT NULL UNIQUE,
  request_id UUID REFERENCES validation_requests(id) ON DELETE CASCADE,
  email TEXT,
  expires_at TIMESTAMPTZ NOT NULL,
  is_used BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Partner Links
CREATE TABLE IF NOT EXISTS partner_links (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  platform TEXT NOT NULL,
  url TEXT NOT NULL,
  promo_code TEXT NOT NULL DEFAULT 'H3L3NA',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Site Settings
CREATE TABLE IF NOT EXISTS settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key TEXT NOT NULL UNIQUE,
  value TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Bonus Items
CREATE TABLE IF NOT EXISTS bonus_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  text TEXT NOT NULL,
  visible BOOLEAN DEFAULT true,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Admin Logs
CREATE TABLE IF NOT EXISTS admin_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  action TEXT NOT NULL,
  admin_email TEXT NOT NULL,
  details TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Visitor Counts
CREATE TABLE IF NOT EXISTS visitor_counts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  count INTEGER DEFAULT 0,
  UNIQUE(date)
);

-- Chat Messages (chat communautaire ouvert)
CREATE TABLE IF NOT EXISTS chat_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pseudo TEXT NOT NULL DEFAULT 'Anonyme',
  message TEXT NOT NULL,
  is_admin BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Insert default partner links
INSERT INTO partner_links (platform, url, promo_code) VALUES
  ('1xbet', 'https://1xbet.com', 'H3L3NA'),
  ('betwinner', 'https://betwinner.com', 'H3L3NA')
ON CONFLICT DO NOTHING;

-- Insert default bonus items
INSERT INTO bonus_items (text, sort_order) VALUES
  ('Cashback 25%', 1),
  ('Bonus jusqu''à 200%', 2),
  ('Freebets', 3),
  ('Bonus de recharge', 4),
  ('Promotions exclusives', 5),
  ('Offres VIP', 6),
  ('Récompenses hebdomadaires', 7),
  ('Et bien d''autres avantages', 8)
ON CONFLICT DO NOTHING;

-- Insert default settings
INSERT INTO settings (key, value) VALUES
  ('site_name', 'Helena Mimi'),
  ('promo_code', 'H3L3NA'),
  ('token_duration_hours', '72'),
  ('contact_email', 'contact@helenamimi.com')
ON CONFLICT DO NOTHING;

-- Enable Row Level Security
ALTER TABLE gallery_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE gallery_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE validation_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE access_tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE partner_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE bonus_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE visitor_counts ENABLE ROW LEVEL SECURITY;

-- RLS Policies for public access
CREATE POLICY "Public can view visible images" ON gallery_images
  FOR SELECT USING (visible = true);

CREATE POLICY "Public can view categories" ON gallery_categories
  FOR SELECT USING (true);

CREATE POLICY "Public can view partner links" ON partner_links
  FOR SELECT USING (true);

CREATE POLICY "Public can view bonus items" ON bonus_items
  FOR SELECT USING (true);

CREATE POLICY "Public can view settings" ON settings
  FOR SELECT USING (true);

CREATE POLICY "Public can insert validation requests" ON validation_requests
  FOR INSERT WITH CHECK (true);

-- RLS Policies for admin access (authenticated users)
CREATE POLICY "Admin can manage gallery_images" ON gallery_images
  USING (auth.role() = 'authenticated');

CREATE POLICY "Admin can manage gallery_categories" ON gallery_categories
  USING (auth.role() = 'authenticated');

CREATE POLICY "Admin can manage validation_requests" ON validation_requests
  USING (auth.role() = 'authenticated');

CREATE POLICY "Admin can manage access_tokens" ON access_tokens
  USING (auth.role() = 'authenticated');

CREATE POLICY "Admin can manage partner_links" ON partner_links
  USING (auth.role() = 'authenticated');

CREATE POLICY "Admin can manage settings" ON settings
  USING (auth.role() = 'authenticated');

CREATE POLICY "Admin can manage bonus_items" ON bonus_items
  USING (auth.role() = 'authenticated');

CREATE POLICY "Admin can manage admin_logs" ON admin_logs
  USING (auth.role() = 'authenticated');

CREATE POLICY "Admin can manage visitor_counts" ON visitor_counts
  USING (auth.role() = 'authenticated');

-- Chat: RLS public (lecture + écriture pour tous)
ALTER TABLE chat_messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can read chat messages" ON chat_messages
  FOR SELECT USING (true);

CREATE POLICY "Public can insert chat messages" ON chat_messages
  FOR INSERT WITH CHECK (true);

-- Admin : gestion (suppression/modération) des messages
CREATE POLICY "Admin can manage chat messages" ON chat_messages
  FOR ALL USING (is_admin()) WITH CHECK (is_admin());

-- Trigger : marque automatiquement les messages des admins
CREATE OR REPLACE FUNCTION set_chat_is_admin()
RETURNS TRIGGER AS $$
BEGIN
  NEW.is_admin := is_admin();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS chat_is_admin_trigger ON chat_messages;
CREATE TRIGGER chat_is_admin_trigger
BEFORE INSERT ON chat_messages
FOR EACH ROW EXECUTE FUNCTION set_chat_is_admin();

-- Activer Realtime pour le chat
DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE chat_messages;
EXCEPTION WHEN duplicate_object THEN
  NULL;
END $$;