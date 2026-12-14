-- Lets signed-in players use the tables (the privacy rules in schema.sql still decide WHICH rows).
-- Newer Supabase projects don't grant this automatically. Safe to run more than once.
grant usage on schema public to anon, authenticated;

grant select, insert, update on public.profiles to authenticated;
grant select, insert on public.answers to authenticated;
grant select, insert on public.deck_cards to authenticated;
grant select, insert, update on public.games to authenticated;
grant select, insert on public.game_guesses to authenticated;

grant execute on function public.is_game_member(uuid) to authenticated;
grant execute on function public.has_guessed(uuid, smallint) to authenticated;
