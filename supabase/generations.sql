-- Unified generations table for all Studio tools (phase 1+).
-- RLS off in dev; enable in auth phase.

create table if not exists generations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  tool text not null,
  status text not null default 'completed',
  prompt text,
  output_url text,
  thumbnail_url text,
  metadata jsonb,
  is_public boolean default false,
  created_at timestamptz default now()
);

create index if not exists generations_user_id_created_at_idx
  on generations (user_id, created_at desc);

create index if not exists generations_is_public_idx
  on generations (is_public, created_at desc)
  where is_public = true;
