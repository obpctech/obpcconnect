-- Seed: Create initial admin user
-- Run this in Supabase Studio SQL Editor or via migration

-- First create the auth user (you'll need to do this via Studio or Auth Admin API)
-- Then insert into public.users:

-- INSERT INTO public.users (id, email, name, role)
-- VALUES (
--   'uuid-from-auth-user',
--   'admin@visitorflow.com',
--   'Admin',
--   'admin'
-- );

-- For testing, you can also create a sticker user:
-- INSERT INTO public.users (id, email, name, role)
-- VALUES (
--   'uuid-from-auth-user-2',
--   'sticker@visitorflow.com',
--   'João Sticker',
--   'sticker'
-- );
