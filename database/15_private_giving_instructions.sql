-- Narrow only the giving instructions row. Existing authorised editors retain
-- their ALL policy. Finance staff need read access for private follow-up.
ALTER POLICY nis_public_settings_read ON public.website_settings
  USING (key <> 'donation_instructions');

CREATE POLICY nis_finance_instructions_read ON public.website_settings
  FOR SELECT TO authenticated USING (
    key = 'donation_instructions'
    AND app_private.admin_has_role_for_user(auth.user_id(), ARRAY['super_admin','ngo_executive','finance_admin']::text[])
  );
