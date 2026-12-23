-- The combined profile is longer than the short scope summaries, so the body limit goes from
-- 2,000 to 6,000 characters. Nothing else changes: same columns, same policies, same grants.
alter table public.meaning_summaries drop constraint if exists meaning_summaries_body_check;
alter table public.meaning_summaries
  add constraint meaning_summaries_body_check check (char_length(body) <= 6000);
