create table if not exists public.app_documents (
  id text primary key,
  payload jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default timezone('utc', now())
);

alter table public.app_documents disable row level security;

grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.app_documents to anon, authenticated;
