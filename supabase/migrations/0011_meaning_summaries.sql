-- AI meaning summaries (DRAFT, not applied). Numbered 0011 on the assumption that the
-- facilitator notes migration takes 0010. Renumber if that changes.
--
-- Each summary is stored once per participant, scope and version, and is never edited
-- in place. Only an approved row is ever shown to the participant or used in the PDF.
-- The template reading stays as the fallback until a summary is approved.
--
-- Written by the meaning-summary Edge Function with the service role. Participants can
-- read only their own approved rows. Admins can read and review every row.

create table if not exists public.meaning_summary_consent (
  participant_id uuid primary key references auth.users(id) on delete cascade,
  consented_at   timestamptz not null default now(),
  consent_text   text not null
);

create table if not exists public.meaning_summaries (
  id           uuid primary key default gen_random_uuid(),
  participant_id uuid not null references auth.users(id) on delete cascade,
  cohort_id    uuid references public.cohorts(id) on delete cascade,
  scope        text not null check (scope in ('self', 'situation', 'strategy', 'combined')),
  version      integer not null check (version > 0),
  body         text not null check (char_length(body) <= 2000),
  status       text not null default 'draft' check (status in ('draft', 'approved', 'rejected')),
  model        text not null,
  input_hash   text not null,
  created_at   timestamptz not null default now(),
  reviewed_at  timestamptz,
  reviewed_by  uuid references auth.users(id),
  unique (participant_id, scope, version)
);

create index if not exists meaning_summaries_participant_idx
  on public.meaning_summaries (participant_id, scope, status);

alter table public.meaning_summary_consent enable row level security;
alter table public.meaning_summaries enable row level security;

-- Participants see their own consent row, and only approved summaries.
create policy "participant reads own consent"
  on public.meaning_summary_consent for select
  using (auth.uid() = participant_id);

create policy "participant reads own approved summaries"
  on public.meaning_summaries for select
  using (auth.uid() = participant_id and status = 'approved');

-- Admins read every summary and can review (approve, edit, reject) it.
create policy "admin reads all summaries"
  on public.meaning_summaries for select
  using (exists (select 1 from public.admins a where a.user_id = auth.uid()));

create policy "admin reviews summaries"
  on public.meaning_summaries for update
  using (exists (select 1 from public.admins a where a.user_id = auth.uid()))
  with check (exists (select 1 from public.admins a where a.user_id = auth.uid()));

-- No insert or delete policies: only the service role (the Edge Function) creates rows.
revoke all on public.meaning_summaries from anon;
revoke all on public.meaning_summary_consent from anon;
