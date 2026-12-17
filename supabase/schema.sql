-- 台灣英文家教全能教室 Supabase PostgreSQL Schema & RLS

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  display_name text,
  role text not null default 'student' check (role in ('student', 'teacher')),
  line_user_id text unique,
  grade_level text default '10-12',
  created_at timestamptz not null default now()
);

create table if not exists public.vocab_progress (
  user_id uuid references auth.users(id) on delete cascade,
  word_id integer not null,
  mastered boolean not null default false,
  starred boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (user_id, word_id)
);

create table if not exists public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  student_name text,
  diff_label text not null,
  qtype_label text not null,
  score integer not null,
  total integer not null,
  accuracy integer not null,
  items_json jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.vocab_progress enable row level security;
alter table public.quiz_attempts enable row level security;

create policy "Users manage own profile" on public.profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);

create policy "Users manage own vocab progress" on public.vocab_progress
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own quiz attempts" on public.quiz_attempts
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
