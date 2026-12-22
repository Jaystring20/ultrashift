-- Participants can read their own enrolment, so the dashboard can show payment status.
-- Clients still cannot write enrolments; confirmation goes through confirm-enrolment.
create policy enrolments_select_own on public.enrolments
  for select to authenticated
  using (user_id = auth.uid());
