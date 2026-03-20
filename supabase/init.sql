-- Create auth schema for GoTrue
CREATE SCHEMA IF NOT EXISTS auth;

-- Create a dedicated user for GoTrue with search_path=auth
-- This keeps GoTrue isolated in auth schema without affecting Prisma (postgres user)
CREATE USER gotrue WITH PASSWORD 'gotrue_password' SUPERUSER;
ALTER ROLE gotrue SET search_path TO auth;
GRANT ALL ON SCHEMA auth TO gotrue;
