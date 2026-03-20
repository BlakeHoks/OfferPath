-- Create supabase_auth_admin role for GoTrue (same as Supabase self-hosted setup)
CREATE ROLE supabase_auth_admin NOINHERIT CREATEROLE LOGIN NOREPLICATION PASSWORD 'supabaseAdmin';
ALTER ROLE supabase_auth_admin SET search_path = auth;
