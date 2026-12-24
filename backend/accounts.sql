-- AX Accounts: draft migration for Supabase Auth / PostgreSQL.
-- Run after schema.sql in a test environment, not production.
BEGIN;
CREATE TABLE public.ax_profiles (
 user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
 display_name text NOT NULL CHECK (char_length(display_name) BETWEEN 1 AND 60),
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.ax_projects (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
 title text NOT NULL CHECK (char_length(title) BETWEEN 1 AND 120),
 body text NOT NULL CHECK (char_length(body) <= 50000),
 created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.ax_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ax_projects ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.ax_profiles, public.ax_projects FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.ax_profiles, public.ax_projects TO authenticated;
CREATE POLICY profile_owner ON public.ax_profiles FOR ALL TO authenticated
 USING ((SELECT auth.uid()) = user_id) WITH CHECK ((SELECT auth.uid()) = user_id);
CREATE POLICY project_owner ON public.ax_projects FOR ALL TO authenticated
 USING ((SELECT auth.uid()) = user_id) WITH CHECK ((SELECT auth.uid()) = user_id);
CREATE INDEX ax_projects_owner ON public.ax_projects(user_id);
-- Entitlements must never be writable by a browser client.
REVOKE ALL ON public.ax_entitlements FROM anon, authenticated;
REVOKE ALL ON FUNCTION public.ax_reserve_ai(uuid) FROM anon, authenticated;
COMMIT;
