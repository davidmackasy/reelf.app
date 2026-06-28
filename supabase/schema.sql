-- Reelf schema (§9). Run in Supabase SQL editor when auth phase begins.
-- RLS policies added in phase 5 — keep OFF during development.

create table if not exists profiles (
  id uuid primary key references auth.users(id),
  email text,
  locale text default 'en',
  created_at timestamptz default now()
);

create table if not exists subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id),
  stripe_customer_id text,
  stripe_subscription_id text,
  plan text default 'free',
  status text,
  current_period_end timestamptz,
  created_at timestamptz default now()
);

create table if not exists avatars (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id),
  prompt text,
  style text,
  image_path text,
  created_at timestamptz default now()
);

create table if not exists trending_videos (
  id uuid primary key default gen_random_uuid(),
  title text,
  source_url text,
  thumbnail_path text,
  video_path text,
  rank int,
  active boolean default true,
  created_at timestamptz default now()
);

create table if not exists jobs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id),
  mode text default 'faceswap',
  status text not null default 'queued',
  face_source text,
  face_image_path text,
  avatar_id uuid references avatars(id),
  video_source text,
  source_url text,
  source_video_path text,
  trending_id uuid references trending_videos(id),
  provider text default 'pixverse',
  provider_job_id text,
  resolution text default '720p',
  duration_seconds int,
  output_path text,
  watermarked boolean default true,
  cost_estimate_cents int,
  retries int default 0,
  error text,
  created_at timestamptz default now(),
  completed_at timestamptz
);

create table if not exists usage_counters (
  user_id uuid references auth.users(id),
  period_start date,
  swaps_used int default 0,
  primary key (user_id, period_start)
);
