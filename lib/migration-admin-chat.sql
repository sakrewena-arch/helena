-- ============================================================
--  MIGRATION — Chat Admin (modération + réponses)
--  À exécuter dans : Supabase > SQL Editor
--
--  Ajoute la colonne is_admin aux messages, un trigger qui
--  marque automatiquement les messages des administrateurs
--  (empêche l'usurpation), et la politique de modération admin.
-- ============================================================

-- 1) Colonne is_admin sur les messages
ALTER TABLE chat_messages ADD COLUMN IF NOT EXISTS is_admin BOOLEAN DEFAULT false;

-- 2) Trigger : l'expéditeur est-il admin ? (marque automatiquement,
--    ignore toute tentative d'usurpation via le champ is_admin)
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

-- 3) Politique admin : gérer (supprimer) les messages du chat
DROP POLICY IF EXISTS "Admin can manage chat messages" ON chat_messages;
CREATE POLICY "Admin can manage chat messages" ON chat_messages
  FOR ALL USING (is_admin()) WITH CHECK (is_admin());