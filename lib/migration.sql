-- Migration: Remove email, phone, username from validation_requests
-- Execute this in Supabase SQL Editor

-- Drop the existing table and recreate it without email/phone/username
DROP TABLE IF EXISTS access_tokens;
DROP TABLE IF EXISTS validation_requests;

CREATE TABLE validation_requests (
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

CREATE TABLE access_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  token TEXT NOT NULL UNIQUE,
  request_id UUID REFERENCES validation_requests(id) ON DELETE CASCADE,
  email TEXT,
  expires_at TIMESTAMPTZ NOT NULL,
  is_used BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Re-enable RLS
ALTER TABLE validation_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE access_tokens ENABLE ROW LEVEL SECURITY;

-- Re-create policies
CREATE POLICY "Public can insert validation requests" ON validation_requests
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Admin can manage validation_requests" ON validation_requests
  USING (auth.role() = 'authenticated');

CREATE POLICY "Admin can manage access_tokens" ON access_tokens
  USING (auth.role() = 'authenticated');