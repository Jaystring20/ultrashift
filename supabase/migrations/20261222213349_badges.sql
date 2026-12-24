-- Clarity Lab: completion badges, awarded by the server only.
-- Apply after 0008. Depends on the worksheet stage keys from the worksheet PR.
--
-- A badge is awarded by a trigger on stage_completions. Clients have no insert,
-- update or delete policy on user_badges, so a participant cannot award themselves
-- a badge. Participants and the admin can read badges.

create table if not exists public.badges (
  key            text primary key,
  name           text not null,
  -- criteria: { "all_of": ["stage_key", ...] }. Awarded when every listed stage is complete.
  criteria       jsonb not null,
  impact_measure text not null
);

create table if not exists public.user_badges (
  cohort_id   uuid not null references public.cohorts(id) on delete cascade,
  user_id     uuid not null references auth.users(id) on delete cascade,
  badge_key   text not null references public.badges(key) on delete cascade,
  awarded_at  timestamptz not null default now(),
  awarded_by  text not null default 'system',
  primary key (cohort_id, user_id, badge_key)
);

alter table public.badges       enable row level security;
alter table public.user_badges  enable row level security;

-- Badge definitions are public to signed-in users (they are not personal data).
create policy badges_select_signed_in on public.badges
  for select to authenticated
  using (true);

create policy user_badges_select_own on public.user_badges
  for select to authenticated
  using (user_id = auth.uid());

create policy user_badges_select_facilitator on public.user_badges
  for select to authenticated
  using (public.has_cohort_role(cohort_id, 'facilitator') or public.is_clarity_admin());

-- No insert, update or delete policies on user_badges: only the trigger below writes.

create or replace function public.award_badges()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.user_badges (cohort_id, user_id, badge_key)
  select new.cohort_id, new.user_id, b.key
    from public.badges b
   where b.criteria ? 'all_of'
     and (b.criteria -> 'all_of') ? new.stage_key
     and not exists (
       select 1
         from jsonb_array_elements_text(b.criteria -> 'all_of') as req(stage)
        where not exists (
          select 1
            from public.stage_completions c
           where c.user_id = new.user_id
             and c.cohort_id = new.cohort_id
             and c.stage_key = req.stage
        )
     )
  on conflict (cohort_id, user_id, badge_key) do nothing;
  return new;
end;
$$;

drop trigger if exists stage_completions_award_badges on public.stage_completions;
create trigger stage_completions_award_badges
  after insert or update on public.stage_completions
  for each row execute function public.award_badges();

insert into public.badges (key, name, criteria, impact_measure) values
  ('worksheet_snapshot', 'Snapshot saved', '{"all_of": ["snapshot"]}', 'worksheet'),
  ('worksheet_situation', 'Situation located', '{"all_of": ["situation"]}', 'worksheet'),
  ('worksheet_strategy', 'Strategy mapped', '{"all_of": ["strategy"]}', 'worksheet'),
  ('self_lens', 'Self lens complete', '{"all_of": ["frame", "personality", "snapshot"]}', 'lens')
on conflict (key) do update set
  name = excluded.name,
  criteria = excluded.criteria,
  impact_measure = excluded.impact_measure;
