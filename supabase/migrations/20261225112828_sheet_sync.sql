-- Records when a Supabase registration was copied to the Google Sheet. Empty means not yet
-- copied, so a later attempt for the same email sends it again. Nothing else changes.
alter table public.enrolments
  add column if not exists sheet_synced_at timestamptz;
