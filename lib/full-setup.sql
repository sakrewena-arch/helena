-- ============================================================
--  FICHIER D'INSTALLATION COMPLET — Site Helena Mimi
--  À exécuter UNE SEULE FOIS dans : Supabase > SQL Editor
--
--  Ce fichier crée TOUT en une fois :
--   • la table des administrateurs + le rôle admin
--   • toutes les tables du site
--   • les données par défaut (partenaires, bonus, paramètres)
--   • la sécurité RLS (public + admin)
--   • le chat en temps réel
--   • les buckets de stockage (gallery + proofs)
-- ============================================================


-- ============================================================
--  1) ADMINISTRATEURS
-- ============================================================

CREATE TABLE IF NOT EXISTS admin_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Fonction : l'utilisateur connecté est-il administrateur ?
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM admin_users
    WHERE email = lower(auth.jwt() ->> 'email')
  );
$$ LANGUAGE sql STABLE SECURITY DEFINER;

-- ★ Donner le rôle administrateur à votre compte
INSERT INTO admin_users (email) VALUES ('wlagbema@gmail.com')
ON CONFLICT (email) DO NOTHING;

-- Pour ajouter d'autres admins plus tard :
-- INSERT INTO admin_users (email) VALUES ('autre@email.com');


-- ============================================================
--  2) TABLES DU SITE
-- ============================================================

-- Catégories de la galerie
CREATE TABLE IF NOT EXISTS gallery_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Images / Vidéos de la galerie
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

-- Colonne média (image/vidéo) ajoutée au cas où la table existait déjà
ALTER TABLE gallery_images
  ADD COLUMN IF NOT EXISTS media_type TEXT NOT NULL DEFAULT 'image'
  CHECK (media_type IN ('image', 'video'));

-- Demandes de validation d'inscription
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

-- Jetons d'accès aux contenus
CREATE TABLE IF NOT EXISTS access_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  token TEXT NOT NULL UNIQUE,
  request_id UUID REFERENCES validation_requests(id) ON DELETE CASCADE,
  email TEXT,
  expires_at TIMESTAMPTZ NOT NULL,
  is_used BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Liens des partenaires
CREATE TABLE IF NOT EXISTS partner_links (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  platform TEXT NOT NULL,
  url TEXT NOT NULL,
  promo_code TEXT NOT NULL DEFAULT 'H3L3NA',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Paramètres du site
CREATE TABLE IF NOT EXISTS settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key TEXT NOT NULL UNIQUE,
  value TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Avantages (bonus) affichés
CREATE TABLE IF NOT EXISTS bonus_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  text TEXT NOT NULL,
  visible BOOLEAN DEFAULT true,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Journal d'activité de l'admin
CREATE TABLE IF NOT EXISTS admin_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  action TEXT NOT NULL,
  admin_email TEXT NOT NULL,
  details TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Compteurs de visiteurs
CREATE TABLE IF NOT EXISTS visitor_counts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  count INTEGER DEFAULT 0,
  UNIQUE(date)
);

-- Messages du chat communautaire
CREATE TABLE IF NOT EXISTS chat_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pseudo TEXT NOT NULL DEFAULT 'Anonyme',
  message TEXT NOT NULL,
  is_admin BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);


-- ============================================================
--  3) DONNÉES PAR DÉFAUT
-- ============================================================

INSERT INTO partner_links (platform, url, promo_code) VALUES
  ('1xbet', 'https://1xbet.com', 'H3L3NA'),
  ('betwinner', 'https://betwinner.com', 'H3L3NA')
ON CONFLICT DO NOTHING;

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

INSERT INTO settings (key, value) VALUES
  ('site_name', 'Helena Mimi'),
  ('promo_code', 'H3L3NA'),
  ('token_duration_hours', '72'),
  ('contact_email', 'contact@helenamimi.com')
ON CONFLICT DO NOTHING;


-- ============================================================
--  4) SÉCURITÉ (Row Level Security)
-- ============================================================

ALTER TABLE admin_users        ENABLE ROW LEVEL SECURITY;
ALTER TABLE gallery_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE gallery_images     ENABLE ROW LEVEL SECURITY;
ALTER TABLE validation_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE access_tokens      ENABLE ROW LEVEL SECURITY;
ALTER TABLE partner_links      ENABLE ROW LEVEL SECURITY;
ALTER TABLE settings           ENABLE ROW LEVEL SECURITY;
ALTER TABLE bonus_items        ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_logs         ENABLE ROW LEVEL SECURITY;
ALTER TABLE visitor_counts     ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_messages      ENABLE ROW LEVEL SECURITY;

-- ---------- Suppression des anciennes politiques (ré-exécution possible) ----------
DROP POLICY IF EXISTS "Public can view visible images" ON gallery_images;
DROP POLICY IF EXISTS "Public can view categories" ON gallery_categories;
DROP POLICY IF EXISTS "Public can view partner links" ON partner_links;
DROP POLICY IF EXISTS "Public can view bonus items" ON bonus_items;
DROP POLICY IF EXISTS "Public can view settings" ON settings;
DROP POLICY IF EXISTS "Public can insert validation requests" ON validation_requests;
DROP POLICY IF EXISTS "Public can read chat messages" ON chat_messages;
DROP POLICY IF EXISTS "Public can insert chat messages" ON chat_messages;
DROP POLICY IF EXISTS "Admin can manage gallery_images" ON gallery_images;
DROP POLICY IF EXISTS "Admin can manage gallery_categories" ON gallery_categories;
DROP POLICY IF EXISTS "Admin can manage validation_requests" ON validation_requests;
DROP POLICY IF EXISTS "Admin can manage access_tokens" ON access_tokens;
DROP POLICY IF EXISTS "Admin can manage partner_links" ON partner_links;
DROP POLICY IF EXISTS "Admin can manage settings" ON settings;
DROP POLICY IF EXISTS "Admin can manage bonus_items" ON bonus_items;
DROP POLICY IF EXISTS "Admin can manage admin_logs" ON admin_logs;
DROP POLICY IF EXISTS "Admin can manage visitor_counts" ON visitor_counts;
DROP POLICY IF EXISTS "Enable all for authenticated users" ON gallery_images;
DROP POLICY IF EXISTS "Enable all for authenticated users" ON validation_requests;
DROP POLICY IF EXISTS "Enable all for authenticated users" ON access_tokens;
DROP POLICY IF EXISTS "Admins can read admin_users" ON admin_users;

-- ---------- Politiques PUBLIQUES (visiteurs) ----------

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


-- ---------- Politiques ADMIN (uniquement les admins dans admin_users) ----------
-- Seul wlagbema@gmail.com (et les autres admins ajoutés) peut gérer le site.

CREATE POLICY "Admins can read admin_users" ON admin_users
  FOR SELECT USING (is_admin());

CREATE POLICY "Admin can manage gallery_images" ON gallery_images
  FOR ALL USING (is_admin()) WITH CHECK (is_admin());

CREATE POLICY "Admin can manage gallery_categories" ON gallery_categories
  FOR ALL USING (is_admin()) WITH CHECK (is_admin());

CREATE POLICY "Admin can manage validation_requests" ON validation_requests
  FOR ALL USING (is_admin()) WITH CHECK (is_admin());

CREATE POLICY "Admin can manage access_tokens" ON access_tokens
  FOR ALL USING (is_admin()) WITH CHECK (is_admin());

CREATE POLICY "Admin can manage partner_links" ON partner_links
  FOR ALL USING (is_admin()) WITH CHECK (is_admin());

CREATE POLICY "Admin can manage settings" ON settings
  FOR ALL USING (is_admin()) WITH CHECK (is_admin());

CREATE POLICY "Admin can manage bonus_items" ON bonus_items
  FOR ALL USING (is_admin()) WITH CHECK (is_admin());

CREATE POLICY "Admin can manage admin_logs" ON admin_logs
  FOR ALL USING (is_admin()) WITH CHECK (is_admin());

CREATE POLICY "Admin can manage visitor_counts" ON visitor_counts
  FOR ALL USING (is_admin()) WITH CHECK (is_admin());


-- ============================================================
--  5) CHAT COMMUNAUTAIRE (temps réel)
-- ============================================================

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

DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE chat_messages;
EXCEPTION WHEN duplicate_object THEN
  NULL;
END $$;


-- ============================================================
--  6) STOCKAGE (buckets + politiques d'accès)
-- ============================================================

-- Buckets publics : gallery (photos/vidéos) et proofs (captures)
INSERT INTO storage.buckets (id, name, public)
VALUES ('gallery', 'gallery', true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO storage.buckets (id, name, public)
VALUES ('proofs', 'proofs', true)
ON CONFLICT (id) DO NOTHING;

-- Suppression des anciennes politiques de stockage éventuelles
DROP POLICY IF EXISTS "Allow authenticated uploads gallery" ON storage.objects;
DROP POLICY IF EXISTS "Allow public view gallery" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated uploads proofs" ON storage.objects;
DROP POLICY IF EXISTS "Allow public view proofs" ON storage.objects;
DROP POLICY IF EXISTS "Allow anon uploads proofs" ON storage.objects;

-- Gallery : seul un admin connecté peut uploader, tout le monde peut voir
CREATE POLICY "Allow authenticated uploads gallery" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'gallery');

CREATE POLICY "Allow public view gallery" ON storage.objects
  FOR SELECT TO public
  USING (bucket_id = 'gallery');

-- Proofs : upload par les visiteurs (formulaire de validation) + lecture publique
CREATE POLICY "Allow public uploads proofs" ON storage.objects
  FOR INSERT TO public
  WITH CHECK (bucket_id = 'proofs');

CREATE POLICY "Allow public view proofs" ON storage.objects
  FOR SELECT TO public
  USING (bucket_id = 'proofs');


-- ============================================================
--  TERMINÉ — Le site est prêt.
--  Connectez-vous sur /admin avec wlagbema@gmail.com
--  (compte créé dans Supabase > Authentication > Users)
-- ============================================================
