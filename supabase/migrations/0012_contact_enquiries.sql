-- Discovery-call and contact enquiries from the website.
-- Written only by the submit-enquiry function (service role). Admins read and mark them handled.
create table if not exists public.contact_enquiries (
  id          uuid primary key default gen_random_uuid(),
  name        text not null check (char_length(name) between 2 and 120),
  email       text not null check (char_length(email) between 3 and 255),
  phone       text check (phone is null or char_length(phone) <= 40),
  company     text check (company is null or char_length(company) <= 160),
  service     text check (service is null or char_length(service) <= 160),
  message     text not null check (char_length(message) between 5 and 4000),
  status      text not null default 'new' check (status in ('new', 'handled')),
  created_at  timestamptz not null default now(),
  handled_at  timestamptz,
  handled_by  uuid references auth.users(id) on delete set null
);

create index if not exists contact_enquiries_created_idx on public.contact_enquiries (created_at desc);

alter table public.contact_enquiries enable row level security;

create policy contact_enquiries_admin_select on public.contact_enquiries
  for select to authenticated using (public.is_clarity_admin());

create policy contact_enquiries_admin_update on public.contact_enquiries
  for update to authenticated
  using (public.is_clarity_admin())
  with check (public.is_clarity_admin());

grant select, update on public.contact_enquiries to authenticated;
grant select, insert, update on public.contact_enquiries to service_role;
