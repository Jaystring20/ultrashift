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
  v_listing integer;
begin
  select * into v_enrol from public.enrolments where receipt_token = p_token;
  if not found then return null; end if;

  select * into v_cohort from public.cohorts where id = v_enrol.cohort_id;
  select code into v_code from public.promo_codes where id = v_enrol.promo_code_id;
  select value into v_bank from public.site_settings where key = 'clarity_payment';
  select o.code_price into v_listing from public.programme_listing_offer(v_enrol.cohort_id) o;

  return jsonb_build_object(
    'listingPrice', v_listing,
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

-- Programme image and public listing.
--
-- The listing shows each published programme at its full fee, with the price a valid
-- code gives crossed out. Only codes marked show_on_listing are advertised, and the code
-- text is never returned. Urgency (end date and places left) comes from the code, and is
-- shown only when the admin has set it.

alter table public.cohorts
  add column if not exists image_path text;

alter table public.promo_codes
  add column if not exists show_on_listing boolean not null default false,
  add column if not exists label text check (label is null or char_length(label) <= 80);

insert into storage.buckets (id, name, public)
values ('programme-images', 'programme-images', true)
on conflict (id) do update set public = true;

drop policy if exists programme_images_admin_insert on storage.objects;
create policy programme_images_admin_insert on storage.objects
  for insert to authenticated
  with check (bucket_id = 'programme-images' and public.is_clarity_admin());

drop policy if exists programme_images_admin_update on storage.objects;
create policy programme_images_admin_update on storage.objects
  for update to authenticated
  using (bucket_id = 'programme-images' and public.is_clarity_admin())
  with check (bucket_id = 'programme-images' and public.is_clarity_admin());

drop policy if exists programme_images_admin_delete on storage.objects;
create policy programme_images_admin_delete on storage.objects
  for delete to authenticated
  using (bucket_id = 'programme-images' and public.is_clarity_admin());

create or replace function public.admin_set_programme_image(p_id uuid, p_path text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_clarity_admin() then raise exception 'Not authorised'; end if;
  if p_path is not null and (p_path !~ '^[A-Za-z0-9_-][A-Za-z0-9/_.-]{0,199}$' or p_path like '%..%') then
    raise exception 'That image path is not valid';
  end if;
  update public.cohorts set image_path = p_path where id = p_id and name <> 'Registrations';
  if not found then raise exception 'Programme not found'; end if;
end;
$$;

-- The best advertised code price for a programme (codes marked show_on_listing that are
-- still valid). Used by the public listing and by checkout. Returns no code text.
create or replace function public.programme_listing_offer(p_cohort uuid)
returns table (code_price integer, ends_on date, places_left integer)
language sql
stable
security definer
set search_path = public
as $$
  select o.code_price, o.ends_on, o.places_left
  from (
    select
      greatest(
        c.price_ngn - least(
          c.price_ngn,
          (case when pc.kind in ('percent', 'both') then round(c.price_ngn * pc.percent_off / 100) else 0 end)
          + (case when pc.kind in ('fixed', 'both') then pc.fixed_off_ngn else 0 end)
        ),
        0
      )::integer as code_price,
      pc.expires_at::date as ends_on,
      case when pc.max_uses is null then null else pc.max_uses - pc.uses end as places_left
    from public.cohorts c
    join public.promo_codes pc
      on (pc.cohort_id is null or pc.cohort_id = c.id)
    where c.id = p_cohort
      and pc.show_on_listing
      and pc.active
      and (pc.expires_at is null or pc.expires_at > now())
      and (pc.max_uses is null or pc.uses < pc.max_uses)
  ) o
  order by o.code_price asc
  limit 1;
$$;

-- Public listing: published programmes only. Shows the best advertised code price, with its
-- end date and places left when the admin has set them. Never returns a code.
create or replace function public.public_programmes()
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(jsonb_agg(row_to_json(p)::jsonb order by p.starts_on nulls last, p.name), '[]'::jsonb)
  from (
    select
      c.id,
      c.name,
      c.description,
      c.starts_on,
      coalesce(c.list_fee_ngn, c.price_ngn) as full_fee,
      c.price_ngn as price,
      c.image_path,
      offer.code_price,
      offer.ends_on,
      offer.places_left
    from public.cohorts c
    left join lateral programme_listing_offer(c.id) offer on true
    where c.published and c.name <> 'Registrations'
  ) p;
$$;

revoke all on function public.admin_set_programme_image(uuid, text) from public, anon;
grant execute on function public.admin_set_programme_image(uuid, text) to authenticated;

revoke all on function public.programme_listing_offer(uuid) from public, anon, authenticated;

revoke all on function public.public_programmes() from public;
grant execute on function public.public_programmes() to anon, authenticated;

-- Public registration for a published programme.
--
-- Called only by the public-register Edge Function (service role), which checks the
-- honeypot field and passes a hash of the caller's IP. This function rate-limits by that
-- hash, validates the input, and creates a pending enrolment in the programme itself, so
-- the programme price applies. Returns:
--   status 'created'  with the receipt token: the new checkout link can be shown to this person.
--   status 'existing' with the token: the email is already registered. The caller must not
--                     reveal the token; it is sent by email to that address instead.
create table if not exists public.registration_attempts (
  ip_hash    text not null,
  created_at timestamptz not null default now()
);
create index if not exists registration_attempts_ip_idx on public.registration_attempts (ip_hash, created_at);
alter table public.registration_attempts enable row level security;

create or replace function public.public_register(
  p_programme uuid,
  p_email text,
  p_full_name text,
  p_phone text,
  p_ip_hash text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_cohort public.cohorts%rowtype;
  v_enrol public.enrolments%rowtype;
  v_email text := lower(trim(coalesce(p_email, '')));
  v_name text := trim(coalesce(p_full_name, ''));
  v_phone text := trim(coalesce(p_phone, ''));
begin
  -- Rate limit: at most 10 attempts per IP hash in an hour.
  if (select count(*) from public.registration_attempts
       where ip_hash = p_ip_hash and created_at > now() - interval '1 hour') >= 10 then
    raise exception 'Too many attempts. Try again in an hour.' using errcode = '54000';
  end if;
  insert into public.registration_attempts (ip_hash) values (p_ip_hash);

  if v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' or char_length(v_email) > 255 then
    raise exception 'Enter a valid email address';
  end if;
  if char_length(v_name) < 2 or char_length(v_name) > 200 then
    raise exception 'Enter your full name';
  end if;
  if char_length(v_phone) > 30 then raise exception 'Enter a shorter phone number'; end if;

  select * into v_cohort from public.cohorts where id = p_programme;
  if not found or not v_cohort.published or v_cohort.name = 'Registrations' then
    raise exception 'This programme is not open for registration';
  end if;

  select * into v_enrol from public.enrolments
   where cohort_id = p_programme and email = v_email;
  if found then
    return jsonb_build_object('status', 'existing', 'token', v_enrol.receipt_token);
  end if;

  insert into public.enrolments (cohort_id, email, full_name, source, registration_data)
  values (
    p_programme, v_email, v_name, 'registration_form',
    jsonb_build_object('phone', v_phone, 'via', 'programme_page', 'receivedAt', now())
  )
  returning * into v_enrol;

  return jsonb_build_object('status', 'created', 'token', v_enrol.receipt_token);
end;
$$;

revoke all on function public.public_register(uuid, text, text, text, text) from public, anon, authenticated;
grant execute on function public.public_register(uuid, text, text, text, text) to service_role;

-- Admin edit of a code's label, end date, use limit and listing visibility. Earlier
-- registrations keep the discount they already received: it is stored on each enrolment.
drop function if exists public.admin_update_promo(uuid, timestamptz, integer, boolean);

create or replace function public.admin_update_promo(
  p_id uuid,
  p_expires_at timestamptz,
  p_max_uses integer,
  p_show_on_listing boolean,
  p_label text
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uses integer;
begin
  if not public.is_clarity_admin() then raise exception 'Not authorised'; end if;
  select uses into v_uses from public.promo_codes where id = p_id;
  if not found then raise exception 'Code not found'; end if;
  if p_max_uses is not null and p_max_uses < 1 then raise exception 'The limit must be at least 1'; end if;
  if p_max_uses is not null and p_max_uses < v_uses then
    raise exception 'This code has already been used % times, so the limit cannot be below that', v_uses;
  end if;

  update public.promo_codes
     set expires_at = p_expires_at,
         max_uses = p_max_uses,
         show_on_listing = coalesce(p_show_on_listing, show_on_listing),
         label = nullif(trim(coalesce(p_label, '')), '')
   where id = p_id;
end;
$$;

revoke all on function public.admin_update_promo(uuid, timestamptz, integer, boolean, text) from public, anon;
grant execute on function public.admin_update_promo(uuid, timestamptz, integer, boolean, text) to authenticated;
