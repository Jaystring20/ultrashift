-- Admin list with emails, for the admin page. Admins only.
create or replace function public.admin_list_admins()
returns table (user_id uuid, email text, role text, created_at timestamptz)
language plpgsql
stable
security definer
set search_path = public, auth
as $$
begin
  if not public.is_clarity_admin() then raise exception 'Not authorised'; end if;
  return query
    select a.user_id, u.email::text, a.role, a.created_at
    from public.admins a
    join auth.users u on u.id = a.user_id
    order by a.created_at;
end;
$$;

revoke execute on function public.admin_list_admins() from public, anon;
grant execute on function public.admin_list_admins() to authenticated;
