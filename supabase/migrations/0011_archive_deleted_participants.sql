-- Deleting a participant account keeps their records.
--   * Enrolments and uploaded receipts are kept untouched.
--   * Entries, progress and cohort memberships are copied to public.archived_participants
--     before the sign-in account is removed, so they stay readable by super admins.

create table if not exists public.archived_participants (
  id              uuid primary key default gen_random_uuid(),
  email           text not null,
  original_user_id uuid not null,
  archived_at     timestamptz not null default now(),
  archived_by     uuid,
  memberships     jsonb not null default '[]'::jsonb,
  completions     jsonb not null default '[]'::jsonb,
  entries         jsonb not null default '[]'::jsonb
);

alter table public.archived_participants enable row level security;

create policy archived_participants_super_select on public.archived_participants
  for select to authenticated using (public.is_super_admin());

revoke all on public.archived_participants from anon, authenticated;
grant select on public.archived_participants to authenticated;

create or replace function public.admin_delete_participant(p_user uuid, p_confirm_email text)
returns void
language plpgsql
security definer
set search_path = public, auth, storage
as $$
declare
  v_email text;
begin
  if not public.is_super_admin() then raise exception 'Only the super admin can delete accounts'; end if;
  if p_user = auth.uid() then raise exception 'You cannot delete your own account'; end if;
  if exists (select 1 from public.admins where user_id = p_user) then
    raise exception 'This account is an admin. Remove it from the admin team first.';
  end if;

  select u.email into v_email from auth.users u where u.id = p_user;
  if v_email is null then raise exception 'Account not found'; end if;
  if lower(trim(p_confirm_email)) <> lower(v_email) then
    raise exception 'The email does not match this account. Nothing was deleted.';
  end if;

  -- Keep the records: archive entries, progress and memberships first.
  insert into public.archived_participants (email, original_user_id, archived_by, memberships, completions, entries)
  values (
    v_email,
    p_user,
    auth.uid(),
    coalesce((select jsonb_agg(to_jsonb(m)) from public.cohort_members m where m.user_id = p_user), '[]'::jsonb),
    coalesce((select jsonb_agg(to_jsonb(c)) from public.stage_completions c where c.user_id = p_user), '[]'::jsonb),
    coalesce((select jsonb_agg(to_jsonb(e)) from public.stage_entries e where e.user_id = p_user), '[]'::jsonb)
  );

  -- Remove the sign-in. Memberships and entries go with it (they are archived above).
  -- Enrolments and receipts stay; the enrolment just loses its link to the account.
  delete from auth.users where id = p_user;
end;
$$;

revoke execute on function public.admin_delete_participant(uuid, text) from public, anon;
grant execute on function public.admin_delete_participant(uuid, text) to authenticated;
