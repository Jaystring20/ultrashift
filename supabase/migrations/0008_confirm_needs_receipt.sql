-- Clarity Lab: a payment can only be confirmed once a receipt has been uploaded.
-- Apply after 0007.
--
-- Rows confirmed before this migration may have no receipt. NOT VALID means they are
-- not re-checked. Every confirmation made from now on is checked by the database.

alter table public.enrolments
  drop constraint if exists enrolments_confirmed_needs_receipt;

alter table public.enrolments
  add constraint enrolments_confirmed_needs_receipt
  check (payment_status = 'pending' or receipt_uploaded_at is not null)
  not valid;
