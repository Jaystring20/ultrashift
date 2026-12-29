-- Super admin only: permanently delete a participant account and its data.
-- Removes sign-in, memberships, entries, progress, enrolments and uploaded receipts.
-- Refuses admin accounts (remove them from the admin team first) and requires the
-- account's email to be typed in exactly, so it cannot be done by accident.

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

  -- Receipts are stored under <enrolment id>/... in the private bucket.
  delete from storage.objects o
   where o.bucket_id = 'payment-receipts'
     and exists (
       select 1 from public.enrolments e
        where e.user_id = p_user and o.name like e.id::text || '/%'
     );

  delete from public.enrolments where user_id = p_user;
  delete from auth.users where id = p_user;
end;
$$;

revoke execute on function public.admin_delete_participant(uuid, text) from public, anon;
grant execute on function public.admin_delete_participant(uuid, text) to authenticated;
