-- NyayMitra database (Supabase Postgres). Only the API (service_role key) reads or writes;
-- RLS is on with no policies, so the public anon key can read nothing.
create extension if not exists pgcrypto;

create table if not exists public.users (
  id uuid primary key default gen_random_uuid(),
  role text not null check (role in ('citizen','partner','csc','official')),
  name text not null,
  mobile text unique,
  email text unique,
  email_verified boolean not null default false,
  google_sub text,
  state text default '',
  password_hash text,
  desig text default '',
  csc_id text default '',
  centre text default '',
  ptype text default '',
  shop text default '',
  lic text default '',
  area text default '',
  city text default '',
  timings text default '',
  stamps text default '',
  show_phone boolean not null default false,
  open boolean not null default true,
  status text check (status in ('pending','approved','rejected')),
  reviewed_by text,
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.apps (
  id uuid primary key default gen_random_uuid(),
  owner uuid references public.users(id) on delete cascade,
  csc_owner uuid references public.users(id) on delete cascade,
  csc_name text,
  citizen text default '',
  mobile text default '',
  cert text not null,
  app_no text default '',
  applied date,
  fee numeric,
  status text not null default 'Submitted' check (status in ('Submitted','Under verification','Approved','Rejected','Delivered')),
  updated_at timestamptz not null default now()
);

create index if not exists apps_owner on public.apps(owner);
create index if not exists apps_csc_owner on public.apps(csc_owner);
create index if not exists apps_mobile on public.apps(mobile);
create index if not exists users_role_status on public.users(role, status);

alter table public.users enable row level security;
alter table public.apps enable row level security;

-- Only the server's secret key may use these tables.
revoke all on public.users, public.apps from anon, authenticated;
grant all on public.users, public.apps to service_role;
