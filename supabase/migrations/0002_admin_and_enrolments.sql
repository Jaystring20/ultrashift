-- Clarity Lab: admin role, enrolments and manual payment confirmation.
-- Not yet applied to any project. Apply after 0001.
--
-- Flow:
--   1. An admin adds a participant to a cohort as an enrolment (status 'pending').
--   2. The participant pays by bank transfer; the admin records it on the enrolment.
--   3. The admin presses "Confirm payment" in the admin dashboard. The
--      confirm-enrolment Edge Function (service role) creates the auth user and
--      the cohort_members row, marks the enrolment 'confirmed', and sends the
--      sign-in email.
--
-- Clients can never write payment status or cohort membership directly.
-- Only the service role (the Edge Function) changes those.

-- Admins: one row per lead facilitator. Seeded by hand in the SQL editor.
create table if not exists public.admins (
  user_id     uuid primary key references auth.users(id) on delete cascade,
  created_at  timestamptz not null default now()
);

-- Enrolments: a registered participant and their payment state, before and after
-- their account exists. This is the record the admin dashboard shows.
create table if not exists public.enrolments (
  id                uuid primary key default gen_random_uuid(),
  cohort_id         uuid not null references public.cohorts(id) on delete cascade,
  email             text not null check (char_length(email) between 3 and 255),
  full_name         text not null check (char_length(full_name) between 1 and 200),
  payment_status    text not null default 'pending'
                      check (payment_status in ('pending', 'confirmed')),
  -- Extend this list when a payment provider is added.
  payment_method    text not null default 'bank_transfer'
                      check (payment_method in ('bank_transfer')),
  payment_reference text check (payment_reference is null or char_length(payment_reference) <= 200),
  user_id           uuid references auth.users(id) on delete set null,
  created_at        timestamptz not null default now(),
  confirmed_at      timestamptz,
  confirmed_by      uuid references auth.users(id) on delete set null,
  unique (cohort_id, email),
  check ((payment_status = 'confirmed') = (confirmed_at is not null))
);

create index if not exists enrolments_cohort_idx on public.enrolments (cohort_id);

-- Helper: is the current user a lead facilitator (admin)?
create or replace function public.is_clarity_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admins a where a.user_id = auth.uid()
  );
$$;

alter table public.admins      enable row level security;
alter table public.enrolments  enable row level security;

-- Admins: each admin can see their own row (lets the dashboard check its role).
create policy admins_select_own on public.admins
  for select to authenticated
  using (user_id = auth.uid());

-- Enrolments: admins can read every enrolment and add new ones as pending.
create policy enrolments_select_admin on public.enrolments
  for select to authenticated
  using (public.is_clarity_admin());

create policy enrolments_insert_admin on public.enrolments
  for insert to authenticated
  with check (
    public.is_clarity_admin()
    and payment_status = 'pending'
    and confirmed_at is null
    and confirmed_by is null
    and user_id is null
  );

-- No update or delete policies on enrolments: confirmation goes through the Edge Function.

-- Admins can read the cohort data they manage (members, entries, completions).
create policy cohorts_select_admin on public.cohorts
  for select to authenticated
  using (public.is_clarity_admin());

create policy cohort_members_select_admin on public.cohort_members
  for select to authenticated
  using (public.is_clarity_admin());

create policy stage_entries_select_admin on public.stage_entries
  for select to authenticated
  using (public.is_clarity_admin());

create policy stage_completions_select_admin on public.stage_completions
  for select to authenticated
  using (public.is_clarity_admin());
