-- Stamp duty rules for rent / lease agreements, one row per state.
-- kind 'percent': duty = rate% of the base, then min/max applied.
--   base: annual = average annual rent; total = total rent; total_dep = total rent + deposit;
--         mh = total rent + 10% a year notional interest on the refundable deposit (Maharashtra).
-- kind 'slab': fixed duty from slabs = [{"up_to_aar": 200000, "by_months": [[12,1000],[60,2000],[120,4000]]}].
-- max_months: longest term the rule covers; longer terms show "check the official site".
create table if not exists public.duty_rules (
  state text primary key,
  kind text not null check (kind in ('percent','slab')),
  rate numeric,
  base text check (base in ('annual','total','total_dep','mh')),
  min_duty numeric,
  max_duty numeric,
  max_months int,
  slabs jsonb,
  official_url text,
  source_url text,
  note text not null default '',
  checked date not null default current_date,
  sort int not null default 100,
  updated_by text,
  updated_at timestamptz not null default now()
);
alter table public.duty_rules enable row level security;
revoke all on public.duty_rules from anon, authenticated;
grant all on public.duty_rules to service_role;

-- Starting rules: python backend/seed_duty.py (reads ../duty-rules.json)
