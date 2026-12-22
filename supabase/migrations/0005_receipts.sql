-- Transfer receipts: a participant uploads a bank-transfer receipt (image or PDF)
-- through a private link the admin sends them. Already applied to the project;
-- this file records it, and every statement is safe to run again.
--
-- Clients get no storage access. Uploads go through submit-receipt and admin views
-- go through receipt-link, both using the service role.

alter table public.enrolments
  add column if not exists receipt_token uuid not null default gen_random_uuid() unique,
  add column if not exists receipt_path text,
  add column if not exists receipt_filename text,
  add column if not exists receipt_uploaded_at timestamptz;

insert into storage.buckets (id, name, public)
values ('payment-receipts', 'payment-receipts', false)
on conflict (id) do nothing;
