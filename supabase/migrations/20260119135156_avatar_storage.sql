-- Create avatars bucket (public for read access)
-- All write operations go through API using supabaseAdmin (service role)
INSERT INTO storage.buckets (id, name, public)
VALUES ('avatars', 'avatars', true)
ON CONFLICT (id) DO NOTHING;