-- Private facilitator notes: one row per participant, written by the lead facilitator
-- on the participant's admin page. Never shown to the participant.
-- Apply in the Supabase SQL editor after reviewing. Not applied by the app.

create table if not exists public.facilitator_notes (
  enrolment_id  uuid primary key references public.enrolments(id) on delete cascade,
  agreed        text,
  next_step     text,
  review_date   date,
  updated_by    uuid references auth.users(id) on delete set null,
  updated_at    timestamptz not null default now()
);

alter table public.facilitator_notes enable row level security;

-- Only admins can read or write. Participants have no policy, so they cannot see these rows.
create policy facilitator_notes_admin_select on public.facilitator_notes
  for select to authenticated
  using (public.is_clarity_admin());

create policy facilitator_notes_admin_insert on public.facilitator_notes
  for insert to authenticated
  with check (public.is_clarity_admin());

create policy facilitator_notes_admin_update on public.facilitator_notes
  for update to authenticated
  using (public.is_clarity_admin())
  with check (public.is_clarity_admin());

grant select, insert, update on public.facilitator_notes to authenticated;
grant select, insert, update, delete on public.facilitator_notes to service_role;
