-- Nutrition Showdown database. Paste this whole file into Supabase > SQL Editor > New query > Run.
-- Safe to run once on a fresh project. Emails live only in Supabase's private auth system
-- (plus games.guest_email for a pending invite, visible only to the two people in that game).

-- ============ profiles ============
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null check (username ~ '^[A-Za-z0-9_.-]{3,20}$'),
  prizes_claimed int not null default 0,
  created_at timestamptz not null default now()
);
create unique index profiles_username_lower on public.profiles (lower(username));
alter table public.profiles enable row level security;
create policy "signed-in users can read profiles" on public.profiles for select to authenticated using (true);
create policy "create own profile" on public.profiles for insert to authenticated with check (id = auth.uid());
create policy "update own profile" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

-- ============ solo guessing-game answers (the shared leaderboard) ============
create table public.answers (
  id bigint generated always as identity primary key,
  profile_id uuid not null references public.profiles(id) on delete cascade,
  card_id text not null,
  guess numeric not null,
  correct boolean not null,
  created_at timestamptz not null default now()
);
create index answers_card_id on public.answers (card_id);
alter table public.answers enable row level security;
create policy "signed-in users can read answers" on public.answers for select to authenticated using (true);
create policy "save own answers" on public.answers for insert to authenticated with check (profile_id = auth.uid());

-- ============ each person's Card Deck ============
create table public.deck_cards (
  profile_id uuid not null references public.profiles(id) on delete cascade,
  card_id text not null,
  guess numeric not null,
  saved_at timestamptz not null default now(),
  primary key (profile_id, card_id)
);
alter table public.deck_cards enable row level security;
create policy "read own deck" on public.deck_cards for select to authenticated using (profile_id = auth.uid());
create policy "save to own deck" on public.deck_cards for insert to authenticated with check (profile_id = auth.uid());

-- ============ 1v1 games ============
create table public.games (
  id uuid primary key default gen_random_uuid(),
  host_id uuid not null references public.profiles(id) on delete cascade,
  guest_id uuid references public.profiles(id) on delete set null,
  guest_email text,
  question_ids text[] not null,
  host_ready boolean not null default false,
  guest_ready boolean not null default false,
  status text not null default 'lobby' check (status in ('lobby', 'playing', 'done')),
  winner_id uuid references public.profiles(id) on delete set null,
  rematch_id uuid,
  created_at timestamptz not null default now()
);
alter table public.games enable row level security;
-- You can see a game if you host it, joined it, or it was invited to your (verified) email.
create policy "see my games" on public.games for select to authenticated using (
  host_id = auth.uid() or guest_id = auth.uid()
  or lower(guest_email) = lower(coalesce(auth.jwt() ->> 'email', ''))
);
create policy "host a game" on public.games for insert to authenticated with check (host_id = auth.uid());
create policy "update my games" on public.games for update to authenticated
  using (host_id = auth.uid() or guest_id = auth.uid() or lower(guest_email) = lower(coalesce(auth.jwt() ->> 'email', '')))
  with check (host_id = auth.uid() or guest_id = auth.uid());

create table public.game_guesses (
  game_id uuid not null references public.games(id) on delete cascade,
  round smallint not null check (round between 0 and 4),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  guess numeric not null,
  primary key (game_id, round, profile_id)
);
alter table public.game_guesses enable row level security;

create function public.is_game_member(gid uuid) returns boolean
  language sql security definer set search_path = public stable as
  $$ select exists (select 1 from public.games where id = gid and (host_id = auth.uid() or guest_id = auth.uid())) $$;
create function public.has_guessed(gid uuid, r smallint) returns boolean
  language sql security definer set search_path = public stable as
  $$ select exists (select 1 from public.game_guesses where game_id = gid and round = r and profile_id = auth.uid()) $$;

-- You always see your own guesses. You see your opponent's guess for a round only AFTER you locked in yours.
create policy "see guesses" on public.game_guesses for select to authenticated using (
  profile_id = auth.uid() or (public.is_game_member(game_id) and public.has_guessed(game_id, round))
);
create policy "make my guess" on public.game_guesses for insert to authenticated
  with check (profile_id = auth.uid() and public.is_game_member(game_id));

-- ============ permissions (same as grants.sql) ============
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
