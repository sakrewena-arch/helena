-- ============================================================
--  DONNER LE RÔLE ADMINISTRATEUR — Helena Mimi
--  À exécuter dans : Supabase > SQL Editor
--
--  Donne l'accès à la page d'administration (/admin) au compte :
--      wlagbema@gmail.com
--  (ce compte doit exister dans Supabase > Authentication > Users)
--
--  Pour ajouter d'autres admins, répétez :
--      INSERT INTO admin_users (email) VALUES ('autre@email.com');
-- ============================================================

-- 1) Table des administrateurs (créée si inexistante)
CREATE TABLE IF NOT EXISTS admin_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2) Fonction de vérification : l'utilisateur connecté est-il admin ?
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM admin_users
    WHERE email = lower(auth.jwt() ->> 'email')
  );
$$ LANGUAGE sql STABLE SECURITY DEFINER;

-- 3) Sécurité au niveau des lignes sur admin_users
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins can read admin_users" ON admin_users;
CREATE POLICY "Admins can read admin_users" ON admin_users
  FOR SELECT USING (is_admin());

-- 4) ★ Donner le rôle admin à wlagbema@gmail.com
INSERT INTO admin_users (email) VALUES ('wlagbema@gmail.com')
ON CONFLICT (email) DO NOTHING;

-- 5) Appliquer is_admin() sur toutes les tables gérées par l'admin
-- (à n'exécuter qu'une seule fois, déjà inclus dans full-setup.sql)

DROP POLICY IF EXISTS "Admin can manage gallery_images" ON gallery_images;
DROP POLICY IF EXISTS "Admin can manage gallery_categories" ON gallery_categories;
DROP POLICY IF EXISTS "Admin can manage validation_requests" ON validation_requests;
DROP POLICY IF EXISTS "Admin can manage access_tokens" ON access_tokens;
DROP POLICY IF EXISTS "Admin can manage partner_links" ON partner_links;
DROP POLICY IF EXISTS "Admin can manage settings" ON settings;
DROP POLICY IF EXISTS "Admin can manage bonus_items" ON bonus_items;
DROP POLICY IF EXISTS "Admin can manage admin_logs" ON admin_logs;
DROP POLICY IF EXISTS "Admin can manage visitor_counts" ON visitor_counts;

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
--  TERMINÉ — wlagbema@gmail.com peut maintenant se connecter
--  sur /admin/login et gérer tout le site.
-- ============================================================
