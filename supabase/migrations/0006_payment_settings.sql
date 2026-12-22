-- Owner-editable payment settings for the Clarity Lab: price and bank details.
-- Public read (the registration page shows them). Only admins can change them,
-- through a function that also updates cohort prices and pending enrolments.

create table if not exists public.site_settings (
  key         text primary key,
  value       jsonb not null,
  updated_at  timestamptz not null default now(),
  updated_by  uuid references auth.users(id) on delete set null
);

alter table public.site_settings enable row level security;

create policy site_settings_public_read on public.site_settings
  for select to anon, authenticated using (true);

insert into public.site_settings (key, value)
values (
  'clarity_payment',
  '{"price_ngn": 50000, "bank": "Moniepoint MFB", "account_name": "Ultrashift Limited — Adedotun Ayorinde Oyawoye", "account_number": "6715391751"}'::jsonb
)
on conflict (key) do nothing;

grant select on public.site_settings to anon, authenticated;

create or replace function public.admin_save_payment_settings(
  p_price integer,
  p_bank text,
  p_account_name text,
  p_account_number text
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_clarity_admin() then raise exception 'Not authorised'; end if;
  if p_price is null or p_price < 0 then raise exception 'Enter a price of zero or more'; end if;
  if char_length(trim(coalesce(p_bank, ''))) < 2 then raise exception 'Enter the bank name'; end if;
  if char_length(trim(coalesce(p_account_name, ''))) < 2 then raise exception 'Enter the account name'; end if;
  if trim(coalesce(p_account_number, '')) !~ '^[0-9]{6,20}$' then
    raise exception 'Enter a valid account number (digits only)';
  end if;

  insert into public.site_settings (key, value, updated_at, updated_by)
  values (
    'clarity_payment',
    jsonb_build_object(
      'price_ngn', p_price,
      'bank', trim(p_bank),
      'account_name', trim(p_account_name),
      'account_number', trim(p_account_number)
    ),
    now(),
    auth.uid()
  )
  on conflict (key) do update
    set value = excluded.value, updated_at = excluded.updated_at, updated_by = excluded.updated_by;

  -- Every cohort and every unpaid enrolment follows the new price. Discounts still apply.
  update public.cohorts set price_ngn = p_price;
  update public.enrolments
     set base_price_ngn = p_price,
         amount_due_ngn = greatest(p_price - discount_ngn, 0)
   where payment_status = 'pending';
end;
$$;

revoke execute on function public.admin_save_payment_settings(integer, text, text, text) from public, anon;
grant execute on function public.admin_save_payment_settings(integer, text, text, text) to authenticated;
