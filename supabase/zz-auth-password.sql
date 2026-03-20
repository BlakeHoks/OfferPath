-- Set password for supabase_auth_admin (created by supabase/postgres init scripts)
-- This runs after migrate.sh so the role already exists
ALTER USER supabase_auth_admin WITH PASSWORD 'supabaseAdmin';
