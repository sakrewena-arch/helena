-- Migration: Chat communautaire ouvert
-- À exécuter dans le SQL Editor Supabase

-- 1. Table des messages
CREATE TABLE IF NOT EXISTS chat_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pseudo TEXT NOT NULL DEFAULT 'Anonyme',
  message TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Sécurité au niveau des lignes : public en lecture + écriture
ALTER TABLE chat_messages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can read chat messages" ON chat_messages;
DROP POLICY IF EXISTS "Public can insert chat messages" ON chat_messages;

CREATE POLICY "Public can read chat messages" ON chat_messages
  FOR SELECT USING (true);

CREATE POLICY "Public can insert chat messages" ON chat_messages
  FOR INSERT WITH CHECK (true);

-- 3. Activer le temps réel (Realtime) pour la table
DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE chat_messages;
EXCEPTION WHEN duplicate_object THEN
  NULL;
END $$;