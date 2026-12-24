-- AX Payments draft. Apply after credits.sql in a test database.
BEGIN;
CREATE TABLE public.ax_payment_orders (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id uuid NOT NULL REFERENCES auth.users(id),
 plan text NOT NULL CHECK(plan IN ('week','pro','plus','elite','legend')),
 amount_minor integer NOT NULL CHECK(amount_minor>0),
 currency text NOT NULL DEFAULT 'MXN' CHECK(currency='MXN'),
 provider text NOT NULL,
 provider_payment_id text,
 status text NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','paid','failed','refunded','disputed')),
 created_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(provider,provider_payment_id),
 CHECK((plan='week' AND amount_minor=1500) OR (plan='pro' AND amount_minor=5500) OR (plan='plus' AND amount_minor=13900) OR (plan='elite' AND amount_minor=39900) OR (plan='legend' AND amount_minor=79900))
);
CREATE TABLE public.ax_payment_events (
 provider text NOT NULL,
 event_id text NOT NULL,
 order_id uuid REFERENCES public.ax_payment_orders(id),
 received_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(provider,event_id)
);
ALTER TABLE public.ax_payment_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ax_payment_events ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.ax_payment_orders,public.ax_payment_events FROM PUBLIC,anon,authenticated;
GRANT SELECT ON public.ax_payment_orders TO authenticated;
CREATE POLICY ax_read_own_orders ON public.ax_payment_orders FOR SELECT TO authenticated USING ((SELECT auth.uid())=user_id);
GRANT SELECT,INSERT,UPDATE ON public.ax_payment_orders TO service_role;
GRANT SELECT,INSERT ON public.ax_payment_events TO service_role;
-- No activation trigger: only a future verified provider webhook may reconcile
-- amount, currency, merchant, order and payment status before granting access.
-- Event deduplication and entitlement changes must share a transaction.
-- Refunds, disputes, renewals and cancellation require provider-specific logic.
COMMIT;
