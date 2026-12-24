-- Draft PostgreSQL schema. Apply only on a test database first.
BEGIN;
CREATE TABLE ax_entitlements (
 user_id uuid PRIMARY KEY,
 plan text NOT NULL CHECK (plan IN ('free','week','pro','plus','elite','legend')),
 expires_at timestamptz,
 ai_limit integer NOT NULL DEFAULT 0 CHECK (ai_limit >= 0),
 ai_used integer NOT NULL DEFAULT 0 CHECK (ai_used >= 0),
 window_end timestamptz NOT NULL,
 CHECK (ai_used <= ai_limit)
);
-- Reserve one request atomically before contacting the AI provider.
-- A trusted server must derive user_id from a verified session, never request body.
CREATE FUNCTION ax_reserve_ai(p_user uuid) RETURNS boolean
LANGUAGE sql SECURITY INVOKER SET search_path = public, pg_temp AS $$
 WITH reserved AS (
 UPDATE public.ax_entitlements SET ai_used = ai_used + 1
 WHERE user_id = p_user AND window_end > now()
 AND (expires_at IS NULL OR expires_at > now())
 AND ai_used < ai_limit
 RETURNING user_id
 ) SELECT EXISTS (SELECT 1 FROM reserved);
$$;
REVOKE ALL ON TABLE ax_entitlements FROM PUBLIC;
REVOKE ALL ON FUNCTION ax_reserve_ai(uuid) FROM PUBLIC;
ALTER TABLE ax_entitlements ENABLE ROW LEVEL SECURITY;
-- No client policies: trusted backend access must be configured separately.
-- Billing verification, quota renewal and global budget controls are not implemented.
COMMIT;
