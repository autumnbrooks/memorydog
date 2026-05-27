-- Memory Dog — Supabase schema
-- Run in Supabase SQL Editor: https://supabase.com/dashboard/project/_/sql

-- Extensions
create extension if not exists "uuid-ossp";

-- Users (anonymous or OAuth-linked)
create table if not exists public.users (
  id uuid primary key default uuid_generate_v4(),
  display_name text default 'Memory Dog Friend',
  email text,
  avatar_url text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Memories (highlighted content + summary)
create table if not exists public.memories (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.users(id) on delete cascade,
  source_url text not null default '',
  source_title text not null default '',
  highlighted_text text not null,
  summary text not null default '',
  keywords text[] default '{}',
  ease_factor numeric(4,2) not null default 2.5,
  interval_days int not null default 0,
  repetitions int not null default 0,
  due_date date not null default current_date,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index if not exists memories_user_id_idx on public.memories(user_id);
create index if not exists memories_due_date_idx on public.memories(due_date);

-- Flashcards (active recall questions)
create table if not exists public.flashcards (
  id uuid primary key default uuid_generate_v4(),
  memory_id uuid not null references public.memories(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  question text not null,
  answer text not null,
  ease_factor numeric(4,2) not null default 2.5,
  interval_days int not null default 0,
  repetitions int not null default 0,
  due_date date not null default current_date,
  last_reviewed_at timestamptz,
  created_at timestamptz default now()
);

create index if not exists flashcards_user_due_idx on public.flashcards(user_id, due_date);

-- Review history
create table if not exists public.reviews (
  id uuid primary key default uuid_generate_v4(),
  flashcard_id uuid not null references public.flashcards(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  rating text not null check (rating in ('easy', 'medium', 'hard')),
  ease_factor_before numeric(4,2),
  ease_factor_after numeric(4,2),
  interval_before int,
  interval_after int,
  reviewed_at timestamptz default now()
);

create index if not exists reviews_user_idx on public.reviews(user_id);

-- User settings
create table if not exists public.settings (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null unique references public.users(id) on delete cascade,
  quiz_interval_minutes int not null default 15,
  sound_enabled boolean not null default true,
  dog_size text not null default 'medium' check (dog_size in ('small', 'medium', 'large')),
  theme text not null default 'system' check (theme in ('light', 'dark', 'system')),
  notifications_enabled boolean not null default true,
  daily_goal int not null default 10,
  focus_mode boolean not null default false,
  updated_at timestamptz default now()
);

-- Dog evolution progress
create table if not exists public.dog_progress (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null unique references public.users(id) on delete cascade,
  stage text not null default 'puppy' check (stage in ('puppy', 'smart', 'wizard', 'cyber')),
  streak_days int not null default 0,
  total_reviews int not null default 0,
  total_memories int not null default 0,
  xp int not null default 0,
  last_study_date date,
  updated_at timestamptz default now()
);

-- Row Level Security
alter table public.users enable row level security;
alter table public.memories enable row level security;
alter table public.flashcards enable row level security;
alter table public.reviews enable row level security;
alter table public.settings enable row level security;
alter table public.dog_progress enable row level security;

-- MVP policies: allow anon key with user_id = auth.uid() OR open for local UUID clients
-- For extension MVP with custom UUID, use permissive policies or Supabase Auth later.

create policy "users_select_own" on public.users for select using (true);
create policy "users_insert" on public.users for insert with check (true);
create policy "users_update_own" on public.users for update using (true);

create policy "memories_all" on public.memories for all using (true) with check (true);
create policy "flashcards_all" on public.flashcards for all using (true) with check (true);
create policy "reviews_all" on public.reviews for all using (true) with check (true);
create policy "settings_all" on public.settings for all using (true) with check (true);
create policy "dog_progress_all" on public.dog_progress for all using (true) with check (true);

-- Optional: Edge Function for OpenAI (recommended for production)
-- See supabase/functions/generate-memory/index.ts in docs
