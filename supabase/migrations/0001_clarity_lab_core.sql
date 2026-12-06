-- Clarity Lab core schema (not yet applied to any project).
--
-- Due-process rules encoded here:
--   * stage_entries is append-only: participants can insert new versions but
--     cannot update or delete. Every save is a new row with a timestamp.
--   * Participants see only their own entries. Facilitators see entries for
--     cohorts they facilitate.
--   * Stage completion is recorded server-side, one row per participant per stage.
--
-- Apply with the Supabase CLI or the SQL editor once the project exists.

-- Cohorts run a group of participants through the same programme.
create table if not exists public.cohorts (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  created_at  timestamptz not null default now()
);

-- Membership: a user is a participant or a facilitator in a cohort.
-- Rows are created by an administrator (service role or SQL editor), never by clients.
create table if not exists public.cohort_members (
  cohort_id   uuid not null references public.cohorts(id) on delete cascade,
  user_id     uuid not null references auth.users(id) on delete cascade,
  role        text not null check (role in ('participant', 'facilitator')),
  joined_at   timestamptz not null default now(),
  primary key (cohort_id, user_id)
);

-- Append-only entries. One row per saved version of one field.
create table if not exists public.stage_entries (
  id          bigint generated always as identity primary key,
  cohort_id   uuid not null references public.cohorts(id) on delete cascade,
  user_id     uuid not null references auth.users(id) on delete cascade,
  stage_key   text not null,
  field_key   text not null,
  value       jsonb not null,
  version     integer not null check (version >= 1),
  created_at  timestamptz not null default now(),
  unique (user_id, stage_key, field_key, version)
);

create index if not exists stage_entries_cohort_idx on public.stage_entries (cohort_id);

-- Stage completion. Re-completing a stage updates completed_at (the only mutable column).
create table if not exists public.stage_completions (
  cohort_id     uuid not null references public.cohorts(id) on delete cascade,
  user_id       uuid not null references auth.users(id) on delete cascade,
  stage_key     text not null,
  completed_at  timestamptz not null default now(),
  primary key (user_id, stage_key)
);

-- Helper: is the current user a member of this cohort with the given role?
create or replace function public.has_cohort_role(p_cohort uuid, p_role text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.cohort_members m
    where m.cohort_id = p_cohort
      and m.user_id = auth.uid()
      and m.role = p_role
  );
$$;

-- Row-level security
alter table public.cohorts           enable row level security;
alter table public.cohort_members    enable row level security;
alter table public.stage_entries     enable row level security;
alter table public.stage_completions enable row level security;

-- Cohorts: visible to members.
create policy cohorts_select_member on public.cohorts
  for select to authenticated
  using (
    exists (
      select 1 from public.cohort_members m
      where m.cohort_id = cohorts.id and m.user_id = auth.uid()
    )
  );

-- Membership: users can see their own memberships only.
create policy cohort_members_select_own on public.cohort_members
  for select to authenticated
  using (user_id = auth.uid());

-- Entries: participants read and write their own; facilitators read their cohort's.
create policy stage_entries_select on public.stage_entries
  for select to authenticated
  using (
    user_id = auth.uid()
    or public.has_cohort_role(cohort_id, 'facilitator')
  );

create policy stage_entries_insert_own on public.stage_entries
  for insert to authenticated
  with check (
    user_id = auth.uid()
    and public.has_cohort_role(cohort_id, 'participant')
  );

-- No update or delete policies on stage_entries: entries are append-only.

-- Completions: participants manage their own; facilitators read their cohort's.
create policy stage_completions_select on public.stage_completions
  for select to authenticated
  using (
    user_id = auth.uid()
    or public.has_cohort_role(cohort_id, 'facilitator')
  );

create policy stage_completions_insert_own on public.stage_completions
  for insert to authenticated
  with check (
    user_id = auth.uid()
    and public.has_cohort_role(cohort_id, 'participant')
  );

create policy stage_completions_update_own on public.stage_completions
  for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());
