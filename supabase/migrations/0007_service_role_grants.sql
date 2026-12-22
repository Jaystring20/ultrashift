-- The backend (service role) needs table access for the Edge Functions: receipt
-- upload, receipt links, confirmation and sheet registration. Row-level security
-- does not apply to the service role. Already applied to the project; safe to re-run.
grant select, insert, update, delete on public.cohorts, public.cohort_members, public.admins,
  public.enrolments, public.stage_entries, public.stage_completions, public.promo_codes,
  public.site_settings to service_role;
grant usage, select on all sequences in schema public to service_role;
