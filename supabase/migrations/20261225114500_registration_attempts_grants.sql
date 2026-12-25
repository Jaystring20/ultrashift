-- register-form (the old #register form) reads and writes registration_attempts with the
-- service role. The table was created without SELECT or INSERT for service_role, so the
-- rate-limit query fails and the form returns 500. public-register is not affected because
-- its database function runs with the owner's rights.
--
-- Also removes TRUNCATE, REFERENCES and TRIGGER from the public roles on the three tables the
-- site touches. Row-level security still applies, but TRUNCATE bypasses it, so anon and
-- authenticated should not have it.

grant select, insert on public.registration_attempts to service_role;

revoke truncate, references, trigger on public.registration_attempts from anon, authenticated;
revoke truncate, references, trigger on public.enrolments from anon, authenticated;
revoke truncate, references, trigger on public.cohorts from anon, authenticated;
