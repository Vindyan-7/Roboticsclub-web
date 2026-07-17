-- ------------------------------------------
-- PostgREST Schema Cache & Permissions Reload
-- ------------------------------------------

-- Ensure SELECT permissions are explicitly granted to active public roles
GRANT SELECT ON TABLE public.badges TO anon, authenticated;
GRANT SELECT ON TABLE public.badge_awards TO anon, authenticated;

-- Force PostgREST schema cache to reload
NOTIFY pgrst, 'reload schema';
