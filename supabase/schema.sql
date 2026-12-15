create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  email text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.recognition_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  started_at timestamptz not null default now(),
  ended_at timestamptz,
  total_signs integer not null default 0 check (total_signs >= 0),
  created_at timestamptz not null default now()
);

create table if not exists public.recognition_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  session_id uuid references public.recognition_sessions (id) on delete set null,
  word text not null check (length(word) between 1 and 100),
  confidence real not null check (confidence between 0 and 1),
  created_at timestamptz not null default now()
);

create table if not exists public.sign_library (
  id uuid primary key default gen_random_uuid(),
  word text not null unique,
  category text not null,
  description text not null,
  created_at timestamptz not null default now()
);

create index if not exists recognition_history_user_created_idx
  on public.recognition_history (user_id, created_at desc);
create index if not exists recognition_history_session_idx
  on public.recognition_history (session_id);
create index if not exists recognition_sessions_user_started_idx
  on public.recognition_sessions (user_id, started_at desc);

alter table public.profiles enable row level security;
alter table public.recognition_sessions enable row level security;
alter table public.recognition_history enable row level security;
alter table public.sign_library enable row level security;

grant usage on schema public to anon, authenticated;
grant select on public.sign_library to anon, authenticated;
grant select, insert, update on public.profiles to authenticated;
grant select, insert, update on public.recognition_sessions to authenticated;
grant select, insert, delete on public.recognition_history to authenticated;

drop policy if exists "Profiles are private to their owner" on public.profiles;
drop policy if exists "Users can create their own profile" on public.profiles;
drop policy if exists "Users can update their own profile" on public.profiles;
drop policy if exists "Users can view their own recognition sessions" on public.recognition_sessions;
drop policy if exists "Users can create their own recognition sessions" on public.recognition_sessions;
drop policy if exists "Users can update their own recognition sessions" on public.recognition_sessions;
drop policy if exists "Users can view their own recognition history" on public.recognition_history;
drop policy if exists "Users can create their own recognition history" on public.recognition_history;
drop policy if exists "Users can delete their own recognition history" on public.recognition_history;
drop policy if exists "Sign library is readable by everyone" on public.sign_library;

create policy "Profiles are private to their owner"
  on public.profiles for select to authenticated using (auth.uid() = id);
create policy "Users can create their own profile"
  on public.profiles for insert to authenticated with check (auth.uid() = id);
create policy "Users can update their own profile"
  on public.profiles for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

create policy "Users can view their own recognition sessions"
  on public.recognition_sessions for select to authenticated using (auth.uid() = user_id);
create policy "Users can create their own recognition sessions"
  on public.recognition_sessions for insert to authenticated with check (auth.uid() = user_id);
create policy "Users can update their own recognition sessions"
  on public.recognition_sessions for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users can view their own recognition history"
  on public.recognition_history for select to authenticated using (auth.uid() = user_id);
create policy "Users can create their own recognition history"
  on public.recognition_history for insert to authenticated with check (auth.uid() = user_id);
create policy "Users can delete their own recognition history"
  on public.recognition_history for delete to authenticated using (auth.uid() = user_id);

create policy "Sign library is readable by everyone"
  on public.sign_library for select to anon, authenticated using (true);

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at before update on public.profiles
for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    new.email
  )
  on conflict (id) do update
  set full_name = excluded.full_name, email = excluded.email;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert or update of email, raw_user_meta_data on auth.users
  for each row execute function public.handle_new_user();

insert into public.sign_library (word, category, description) values
  ('Hello', 'Greetings', 'A friendly wave to start a conversation.'),
  ('Thank you', 'Greetings', 'A simple way to express your gratitude.'),
  ('Please', 'Courtesy', 'A polite request or expression of courtesy.'),
  ('Yes', 'Essentials', 'An affirmative response.'),
  ('No', 'Essentials', 'A clear negative response.'),
  ('Help', 'Essentials', 'Ask someone nearby for assistance.'),
  ('Love', 'Feelings', 'Share a feeling of love and care.'),
  ('I', 'People', 'Refer to yourself in a conversation.'),
  ('You', 'People', 'Refer to the person you are speaking with.'),
  ('Sorry', 'Feelings', 'Offer an apology or show regret.'),
  ('Good', 'Feelings', 'Share a positive reaction.'),
  ('Water', 'Everyday', 'Ask for a drink of water.'),
  ('Food', 'Everyday', 'Talk about a meal or something to eat.'),
  ('More', 'Everyday', 'Ask for an additional amount.'),
  ('Stop', 'Everyday', 'Ask someone to pause or stop.'),
  ('Friend', 'People', 'Talk about a friend or companion.'),
  ('Family', 'People', 'Refer to your family.'),
  ('Happy', 'Feelings', 'Express that you feel happy.'),
  ('Need', 'Essentials', 'Express a need or requirement.'),
  ('Where', 'Questions', 'Ask where something or someone is.'),
  ('What', 'Questions', 'Ask for information about something.'),
  ('How', 'Questions', 'Ask about the way something is done.'),
  ('Goodbye', 'Greetings', 'A warm sign-off at the end of a conversation.'),
  ('Learn', 'Everyday', 'Talk about learning or gaining knowledge.')
on conflict (word) do nothing;
