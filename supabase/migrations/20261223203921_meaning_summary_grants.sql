-- Grants for the AI meaning summary tables (0011). 0011 created the tables and RLS
-- policies but granted no table privileges, so the Edge Function (service role) got
-- "permission denied" on every call, and participants could not read their consent.
-- Policies still decide who sees which row. These grants only let each role reach the table.

-- The Edge Function writes with the service role (bypasses RLS, needs table privileges).
grant select, insert, update, delete on public.meaning_summary_consent to service_role;
grant select, insert, update, delete on public.meaning_summaries to service_role;

-- Participants read their own consent row (policy: participant reads own consent).
grant select on public.meaning_summary_consent to authenticated;

-- Participants read their own approved summaries; admins read and review every row (policies).
-- No insert or delete for signed-in users: only the Edge Function creates or removes rows.
grant select, update on public.meaning_summaries to authenticated;
