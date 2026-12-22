-- Clarity Lab: cohort prices, promo codes and sheet registrations.
--
-- Admins only apply promo codes. Discounts are calculated on the server, and
-- each code's use count is updated in the same step, so a code can't be used
-- past its limit or after it expires.
--
-- Registrations arrive from the Google Sheet form through the
-- register-enrolment Edge Function (service role). They land in the
-- "Registrations" holding cohort until an admin moves them.

-- Price per cohort, in naira. Every cohort is 50,000 unless changed.
alter table public.cohorts
  add column if not exists price_ngn integer not null default 50000 check (price_ngn >= 0);

insert into public.cohorts (name, price_ngn)
select 'Registrations', 50000
where not exists (select 1 from public.cohorts where name = 'Registrations');

-- Enrolment pricing and where the registration came from.
alter table public.enrolments
  add column if not exists base_price_ngn integer check (base_price_ngn >= 0),
  add column if not exists discount_ngn integer not null default 0 check (discount_ngn >= 0),
  add column if not exists amount_due_ngn integer check (amount_due_ngn >= 0),
  add column if not exists promo_code_id uuid,
  add column if not exists source text not null default 'admin' check (source in ('admin', 'registration_form')),
  add column if not exists registration_data jsonb;

-- Fill the price from the cohort when an enrolment is created.
create or replace function public.set_enrolment_price()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.base_price_ngn is null then
    select c.price_ngn into new.base_price_ngn from public.cohorts c where c.id = new.cohort_id;
  end if;
  if new.amount_due_ngn is null then
    new.amount_due_ngn := new.base_price_ngn - new.discount_ngn;
  end if;
  return new;
end;
$$;

drop trigger if exists enrolments_set_price on public.enrolments;
create trigger enrolments_set_price
  before insert on public.enrolments
  for each row execute function public.set_enrolment_price();

-- Promo codes. Percentage, fixed amount, or both (percentage first, then the fixed amount).
create table if not exists public.promo_codes (
  id            uuid primary key default gen_random_uuid(),
  code          text not null unique check (code = upper(code) and char_length(code) between 3 and 40),
  kind          text not null check (kind in ('percent', 'fixed', 'both')),
  percent_off   numeric(5,2) check (percent_off > 0 and percent_off <= 100),
  fixed_off_ngn integer check (fixed_off_ngn > 0),
  expires_at    timestamptz not null,
  max_uses      integer check (max_uses is null or max_uses > 0),
  uses          integer not null default 0 check (uses >= 0),
  cohort_id     uuid references public.cohorts(id) on delete cascade,
  active        boolean not null default true,
  created_at    timestamptz not null default now(),
  created_by    uuid references auth.users(id) on delete set null,
  check (kind <> 'percent' or percent_off is not null),
  check (kind <> 'fixed' or fixed_off_ngn is not null),
  check (kind <> 'both' or (percent_off is not null and fixed_off_ngn is not null))
);

alter table public.enrolments
  drop constraint if exists enrolments_promo_code_id_fkey;
alter table public.enrolments
  add constraint enrolments_promo_code_id_fkey
  foreign key (promo_code_id) references public.promo_codes(id) on delete set null;

alter table public.promo_codes enable row level security;

create policy promo_codes_admin_select on public.promo_codes
  for select to authenticated using (public.is_clarity_admin());
create policy promo_codes_admin_insert on public.promo_codes
  for insert to authenticated with check (public.is_clarity_admin());
create policy promo_codes_admin_update on public.promo_codes
  for update to authenticated using (public.is_clarity_admin()) with check (public.is_clarity_admin());

-- Apply a code to a pending enrolment. All checks and the use count happen in one transaction.
create or replace function public.apply_promo_code(p_enrolment uuid, p_code text)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_enrol public.enrolments%rowtype;
  v_promo public.promo_codes%rowtype;
  v_discount integer;
begin
  if not public.is_clarity_admin() then raise exception 'Not authorised'; end if;

  select * into v_enrol from public.enrolments where id = p_enrolment for update;
  if not found then raise exception 'Enrolment not found'; end if;
  if v_enrol.payment_status <> 'pending' then raise exception 'This payment is already confirmed'; end if;
  if v_enrol.promo_code_id is not null then raise exception 'A promo code is already applied. Remove it first.'; end if;

  select * into v_promo from public.promo_codes where code = upper(trim(p_code)) for update;
  if not found or not v_promo.active then raise exception 'That promo code is not valid'; end if;
  if v_promo.expires_at <= now() then raise exception 'That promo code has expired'; end if;
  if v_promo.max_uses is not null and v_promo.uses >= v_promo.max_uses then
    raise exception 'That promo code has been used up';
  end if;
  if v_promo.cohort_id is not null and v_promo.cohort_id <> v_enrol.cohort_id then
    raise exception 'That promo code is for a different cohort';
  end if;

  -- Percentage first, then the fixed amount. Never discount below zero.
  v_discount := 0;
  if v_promo.kind in ('percent', 'both') then
    v_discount := round(v_enrol.base_price_ngn * v_promo.percent_off / 100);
  end if;
  if v_promo.kind in ('fixed', 'both') then
    v_discount := v_discount + v_promo.fixed_off_ngn;
  end if;
  v_discount := least(v_discount, v_enrol.base_price_ngn);

  update public.enrolments
     set promo_code_id = v_promo.id,
         discount_ngn = v_discount,
         amount_due_ngn = base_price_ngn - v_discount
   where id = p_enrolment;

  update public.promo_codes set uses = uses + 1 where id = v_promo.id;

  return base_price_ngn - v_discount from public.enrolments where id = p_enrolment;
end;
$$;

-- Remove a code from a pending enrolment and give back the use.
create or replace function public.remove_promo_code(p_enrolment uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_enrol public.enrolments%rowtype;
begin
  if not public.is_clarity_admin() then raise exception 'Not authorised'; end if;

  select * into v_enrol from public.enrolments where id = p_enrolment for update;
  if not found then raise exception 'Enrolment not found'; end if;
  if v_enrol.payment_status <> 'pending' then raise exception 'This payment is already confirmed'; end if;
  if v_enrol.promo_code_id is null then return; end if;

  update public.promo_codes set uses = greatest(uses - 1, 0) where id = v_enrol.promo_code_id;
  update public.enrolments
     set promo_code_id = null, discount_ngn = 0, amount_due_ngn = base_price_ngn
   where id = p_enrolment;
end;
$$;

-- Move a pending registration to another cohort. Price follows the new cohort.
create or replace function public.move_enrolment(p_enrolment uuid, p_cohort uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_enrol public.enrolments%rowtype;
  v_price integer;
begin
  if not public.is_clarity_admin() then raise exception 'Not authorised'; end if;

  select * into v_enrol from public.enrolments where id = p_enrolment for update;
  if not found then raise exception 'Enrolment not found'; end if;
  if v_enrol.payment_status <> 'pending' then raise exception 'This payment is already confirmed'; end if;

  select price_ngn into v_price from public.cohorts where id = p_cohort;
  if v_price is null then raise exception 'Cohort not found'; end if;

  -- Drop any code that does not belong to the new cohort, so the discount stays valid.
  if v_enrol.promo_code_id is not null then
    perform public.remove_promo_code(p_enrolment);
  end if;

  update public.enrolments
     set cohort_id = p_cohort, base_price_ngn = v_price, amount_due_ngn = v_price
   where id = p_enrolment;
end;
$$;

revoke execute on function public.apply_promo_code(uuid, text) from public, anon;
revoke execute on function public.remove_promo_code(uuid) from public, anon;
revoke execute on function public.move_enrolment(uuid, uuid) from public, anon;
grant execute on function public.apply_promo_code(uuid, text) to authenticated;
grant execute on function public.remove_promo_code(uuid) to authenticated;
grant execute on function public.move_enrolment(uuid, uuid) to authenticated;

-- Table privileges: RLS still decides which rows each role can see.
grant select, insert, update on public.promo_codes to authenticated;
grant select on public.enrolments to authenticated;
