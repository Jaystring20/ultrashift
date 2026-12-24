-- Clarity Lab: programmes with an original fee, discount codes without a forced end date,
-- and a public checkout reached through the participant's private receipt link.
--
-- Checkout: the participant opens their receipt link, sees the original fee and the
-- programme price, can enter a discount code (checked on the server), then uploads the
-- transfer receipt. The price can't change once a receipt is in.
--
-- Admins create programmes and codes. Codes can have no end date and no use limit.

-- Programme details. price_ngn (already on cohorts) is the price a participant pays.
alter table public.cohorts
  add column if not exists list_fee_ngn integer check (list_fee_ngn is null or list_fee_ngn >= 0),
  add column if not exists description text,
  add column if not exists starts_on date,
  add column if not exists published boolean not null default false;

-- A code may have no end date.
alter table public.promo_codes
  alter column expires_at drop not null;

-- Site-wide payment settings no longer overwrite each programme's own price.
-- The holding "Registrations" cohort still follows the site price.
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

  update public.cohorts set price_ngn = p_price where name = 'Registrations';
  perform public.reprice_pending_enrolments(c.id, p_price)
     from public.cohorts c where c.name = 'Registrations';
end;
$$;

-- Create or edit a programme (a lab session). Editing a programme updates the price
-- of its unpaid enrolments. The holding "Registrations" cohort is not editable here.
create or replace function public.admin_save_programme(
  p_id uuid,
  p_name text,
  p_description text,
  p_starts_on date,
  p_list_fee integer,
  p_price integer,
  p_published boolean
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id uuid;
begin
  if not public.is_clarity_admin() then raise exception 'Not authorised'; end if;
  if char_length(trim(coalesce(p_name, ''))) < 3 then raise exception 'Enter the programme name'; end if;
  if p_price is null or p_price < 0 then raise exception 'Enter the programme price'; end if;
  if p_list_fee is not null and p_list_fee < p_price then
    raise exception 'The original fee must be at least the programme price';
  end if;

  if p_id is null then
    insert into public.cohorts (name, price_ngn, list_fee_ngn, description, starts_on, published)
    values (
      trim(p_name), p_price, p_list_fee,
      nullif(trim(coalesce(p_description, '')), ''), p_starts_on, coalesce(p_published, false)
    )
    returning id into v_id;
  else
    update public.cohorts
       set name = trim(p_name),
           price_ngn = p_price,
           list_fee_ngn = p_list_fee,
           description = nullif(trim(coalesce(p_description, '')), ''),
           starts_on = p_starts_on,
           published = coalesce(p_published, false)
     where id = p_id and name <> 'Registrations'
    returning id into v_id;
    if v_id is null then raise exception 'Programme not found'; end if;
  end if;

  perform public.reprice_pending_enrolments(v_id, p_price);

  return v_id;
end;
$$;

-- Re-price a cohort's unpaid enrolments. A percentage code is recalculated on the new
-- price, so the discount stays correct; a fixed amount stays as it is. Never below zero.
create or replace function public.reprice_pending_enrolments(p_cohort uuid, p_price integer)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.enrolments
     set base_price_ngn = p_price, discount_ngn = 0, amount_due_ngn = p_price
   where cohort_id = p_cohort and payment_status = 'pending' and promo_code_id is null;

  with calc as (
    select e.id,
           least(
             p_price,
             (case when pc.kind in ('percent', 'both') then round(p_price * pc.percent_off / 100) else 0 end)
             + (case when pc.kind in ('fixed', 'both') then pc.fixed_off_ngn else 0 end)
           )::integer as discount
      from public.enrolments e
      join public.promo_codes pc on pc.id = e.promo_code_id
     where e.cohort_id = p_cohort and e.payment_status = 'pending'
  )
  update public.enrolments e
     set base_price_ngn = p_price,
         discount_ngn = calc.discount,
         amount_due_ngn = p_price - calc.discount
    from calc
   where calc.id = e.id;
end;
$$;

-- Shared code check: used by the admin and by the participant's checkout.
-- No auth check here; callers must check first. Not callable by clients directly.
create or replace function public.promo_apply_core(p_enrolment uuid, p_code text)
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
  select * into v_enrol from public.enrolments where id = p_enrolment for update;
  if not found then raise exception 'Enrolment not found'; end if;
  if v_enrol.payment_status <> 'pending' then raise exception 'This payment is already confirmed'; end if;
  if v_enrol.promo_code_id is not null then raise exception 'A promo code is already applied. Remove it first.'; end if;

  select * into v_promo from public.promo_codes where code = upper(trim(p_code)) for update;
  if not found or not v_promo.active then raise exception 'That promo code is not valid'; end if;
  if v_promo.expires_at is not null and v_promo.expires_at <= now() then
    raise exception 'That promo code has expired';
  end if;
  if v_promo.max_uses is not null and v_promo.uses >= v_promo.max_uses then
    raise exception 'That promo code has been used up';
  end if;
  if v_promo.cohort_id is not null and v_promo.cohort_id <> v_enrol.cohort_id then
    raise exception 'That promo code is for a different programme';
  end if;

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

create or replace function public.apply_promo_code(p_enrolment uuid, p_code text)
returns integer
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_clarity_admin() then raise exception 'Not authorised'; end if;
  return public.promo_apply_core(p_enrolment, p_code);
end;
$$;

-- Checkout for the participant. The receipt token in the link is the credential.
-- Returns null for an unknown token.
create or replace function public.checkout_for_token(p_token uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_enrol public.enrolments%rowtype;
  v_cohort public.cohorts%rowtype;
  v_code text;
  v_bank jsonb;
begin
  select * into v_enrol from public.enrolments where receipt_token = p_token;
  if not found then return null; end if;

  select * into v_cohort from public.cohorts where id = v_enrol.cohort_id;
  select code into v_code from public.promo_codes where id = v_enrol.promo_code_id;
  select value into v_bank from public.site_settings where key = 'clarity_payment';

  return jsonb_build_object(
    'programme', v_cohort.name,
    'description', v_cohort.description,
    'startsOn', v_cohort.starts_on,
    'listFee', coalesce(v_cohort.list_fee_ngn, v_enrol.base_price_ngn),
    'basePrice', v_enrol.base_price_ngn,
    'discount', v_enrol.discount_ngn,
    'amountDue', v_enrol.amount_due_ngn,
    'promoCode', v_code,
    'paymentStatus', v_enrol.payment_status,
    'receiptUploaded', v_enrol.receipt_uploaded_at is not null,
    'bank', v_bank
  );
end;
$$;

-- The participant enters a discount code on their checkout. Refused once a receipt is in.
create or replace function public.apply_checkout_code(p_token uuid, p_code text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_enrol public.enrolments%rowtype;
begin
  select * into v_enrol from public.enrolments where receipt_token = p_token;
  if not found then raise exception 'This link is not valid'; end if;
  if v_enrol.receipt_uploaded_at is not null then
    raise exception 'Your receipt is already with us, so the price can no longer change.';
  end if;

  perform public.promo_apply_core(v_enrol.id, p_code);
  return public.checkout_for_token(p_token);
end;
$$;

-- Grants. Clients reach the checkout functions only through the token-based calls above.
revoke all on function public.promo_apply_core(uuid, text) from public, anon, authenticated;
revoke all on function public.reprice_pending_enrolments(uuid, integer) from public, anon, authenticated;

revoke all on function public.admin_save_payment_settings(integer, text, text, text) from public, anon;
grant execute on function public.admin_save_payment_settings(integer, text, text, text) to authenticated;

revoke all on function public.admin_save_programme(uuid, text, text, date, integer, integer, boolean) from public, anon;
grant execute on function public.admin_save_programme(uuid, text, text, date, integer, integer, boolean) to authenticated;

revoke all on function public.apply_promo_code(uuid, text) from public, anon;
grant execute on function public.apply_promo_code(uuid, text) to authenticated;

revoke all on function public.checkout_for_token(uuid) from public;
grant execute on function public.checkout_for_token(uuid) to anon, authenticated;

revoke all on function public.apply_checkout_code(uuid, text) from public;
grant execute on function public.apply_checkout_code(uuid, text) to anon, authenticated;
