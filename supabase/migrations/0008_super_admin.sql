-- Two admin levels for the Clarity Lab.
--   super_admin: everything an admin can do, plus adds, removes and changes other admins.
--   admin:       manages participants, payments, receipts, prices and promo codes.
-- The super admin cannot remove or demote themselves, so there is always at least one super admin.

alter table public.admins
  add column if not exists role text not null default 'admin'
    check (role in ('super_admin', 'admin'));

create or replace function public.is_super_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admins a
    where a.user_id = auth.uid() and a.role = 'super_admin'
  );
$$;

-- Admins can see the admin list (names and roles), not change it.
create policy admins_select_for_admins on public.admins
  for select to authenticated
  using (public.is_clarity_admin());

-- Add an existing account as an admin. The person must already have an account.
create or replace function public.admin_add_admin(p_email text, p_role text)
returns uuid
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_user uuid;
begin
  if not public.is_super_admin() then raise exception 'Only the super admin can add admins'; end if;
  if p_role not in ('super_admin', 'admin') then raise exception 'Choose a valid role'; end if;

  select u.id into v_user from auth.users u where lower(u.email) = lower(trim(p_email));
  if v_user is null then
    raise exception 'No account for that email yet. Create the account in Supabase Authentication first.';
  end if;

  insert into public.admins (user_id, role) values (v_user, p_role)
  on conflict (user_id) do update set role = excluded.role;
  return v_user;
end;
$$;

-- Change a role or remove an admin. Never leaves the team without a super admin.
create or replace function public.admin_set_admin(p_user uuid, p_role text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_supers integer;
begin
  if not public.is_super_admin() then raise exception 'Only the super admin can change admins'; end if;
  if p_user = auth.uid() and p_role <> 'super_admin' then
    raise exception 'You cannot demote yourself. Ask another super admin.';
  end if;

  if p_role = 'remove' then
    if p_user = auth.uid() then raise exception 'You cannot remove yourself.'; end if;
    if exists (select 1 from public.admins where user_id = p_user and role = 'super_admin')
       and not exists (select 1 from public.admins where role = 'super_admin' and user_id <> p_user) then
      raise exception 'At least one super admin must remain';
    end if;
    delete from public.admins where user_id = p_user;
    return;
  end if;

  if p_role not in ('super_admin', 'admin') then raise exception 'Choose a valid role'; end if;
  update public.admins set role = p_role where user_id = p_user;
  select count(*) into v_supers from public.admins where role = 'super_admin';
  if v_supers = 0 then raise exception 'At least one super admin must remain'; end if;
end;
$$;

revoke execute on function public.is_super_admin() from public, anon;
revoke execute on function public.admin_add_admin(text, text) from public, anon;
revoke execute on function public.admin_set_admin(uuid, text) from public, anon;
grant execute on function public.is_super_admin() to authenticated;
grant execute on function public.admin_add_admin(text, text) to authenticated;
grant execute on function public.admin_set_admin(uuid, text) to authenticated;
