create table if not exists public.daily_ai_reports (
  report_date date primary key,
  report jsonb not null,
  created_at timestamptz not null default now()
);

alter table public.daily_ai_reports enable row level security;

drop policy if exists "Public can read daily AI reports" on public.daily_ai_reports;
create policy "Public can read daily AI reports"
on public.daily_ai_reports
for select
to anon, authenticated
using (true);

grant select on public.daily_ai_reports to anon, authenticated;
