-- Create enum for user roles
CREATE TYPE public.user_role AS ENUM ('admin', 'sticker');

-- Create users table (extends Supabase Auth)
CREATE TABLE public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  name TEXT NOT NULL,
  role public.user_role NOT NULL DEFAULT 'sticker',
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- Allow service role full access
CREATE POLICY "Service role can do everything"
ON public.users
FOR ALL
TO service_role
USING (true)
WITH CHECK (true);

-- Create index on email for faster lookups
CREATE INDEX idx_users_email ON public.users(email);
