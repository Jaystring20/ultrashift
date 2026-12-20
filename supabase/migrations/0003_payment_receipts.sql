-- Clarity Lab: payment receipt upload gate.
-- Apply after 0002. Not applied to any project by this migration file alone.
--
-- Flow:
--   1. The admin adds a participant (enrolment, status 'pending').
--   2. The participant opens their private receipt link (/clarity-lab/receipt/<receipt_token>)
--      and uploads a bank-transfer receipt. The submit-receipt Edge Function stores it
--      in the private payment-receipts bucket and records receipt_uploaded_at.
--   3. The admin views the receipt and presses "Confirm payment". confirm-enrolment
--      refuses until a receipt exists, and the check constraint below enforces the
--      same rule in the database.
--
-- Receipts are never readable by clients. Only the service role (Edge Functions)
-- touches the bucket, and the admin gets a short-lived signed link from receipt-link.

alter table public.enrolments
  add column if not exists receipt_token       uuid not null default gen_random_uuid(),
  add column if not exists receipt_path        text,
  add column if not exists receipt_filename    text,
  add column if not exists receipt_uploaded_at timestamptz;

-- The token is the participant's private upload link. Unique so one link maps to one enrolment.
create unique index if not exists enrolments_receipt_token_key on public.enrolments (receipt_token);

-- A confirmed enrolment must have a receipt. NOT VALID: rows confirmed before this
-- migration (with no receipt) are not re-checked. Every new confirmation is checked.
alter table public.enrolments
  add constraint enrolments_confirmed_needs_receipt
  check (payment_status = 'pending' or receipt_uploaded_at is not null)
  not valid;

-- Private bucket for receipts. No storage policies: clients get no access at all.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'payment-receipts',
  'payment-receipts',
  false,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
)
on conflict (id) do update set
  public = false,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;
