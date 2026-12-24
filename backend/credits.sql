-- Apply after schema.sql and accounts.sql in a test Supabase database.
-- Global request cap is a conservative proxy, not a currency-denominated budget.
-- Configure provider spending limits separately. Missing/expired cap denies requests.
BEGIN;
CREATE TABLE public.ax_global_quota (
 singleton boolean PRIMARY KEY DEFAULT true CHECK (singleton),
 request_limit integer NOT NULL CHECK (request_limit >= 0),
 request_used integer NOT NULL DEFAULT 0 CHECK (request_used >= 0),
 window_end timestamptz NOT NULL,
 CHECK (request_used <= request_limit)
);
ALTER TABLE public.ax_global_quota ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.ax_global_quota FROM PUBLIC, anon, authenticated;
CREATE FUNCTION public.ax_reserve_guarded(p_user uuid) RETURNS boolean
LANGUAGE plpgsql SECURITY INVOKER SET search_path=public,pg_temp AS $$
BEGIN
 -- All reservations acquire the global row first, preventing concurrent overspend.
 UPDATE public.ax_global_quota SET request_used=request_used+1
 WHERE singleton AND window_end>now() AND request_used<request_limit;
 IF NOT FOUND THEN RETURN false; END IF;
 IF NOT public.ax_reserve_ai(p_user) THEN
  UPDATE public.ax_global_quota SET request_used=request_used-1 WHERE singleton;
  RETURN false;
 END IF;
 RETURN true;
END;
$$;
REVOKE ALL ON FUNCTION public.ax_reserve_guarded(uuid) FROM PUBLIC, anon, authenticated;
GRANT SELECT, UPDATE ON public.ax_global_quota, public.ax_entitlements TO service_role;
GRANT EXECUTE ON FUNCTION public.ax_reserve_guarded(uuid), public.ax_reserve_ai(uuid) TO service_role;
-- No default quota row: deliberately disabled until an administrator sets a cap.
COMMIT;
