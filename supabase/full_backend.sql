create table if not exists public.app_documents (
  id text primary key,
  payload jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default timezone('utc', now())
);

DO $$
DECLARE
  table_name text;
  table_names text[] := ARRAY[
    'website_settings',
    'website_stats',
    'website_specialties',
    'website_notices',
    'website_news_events',
    'website_faculties',
    'website_gallery_categories',
    'website_gallery_items',
    'website_admin_modules',
    'contact_messages',
    'admission_submissions',
    'app_meta',
    'app_users',
    'students',
    'staff',
    'student_attendance',
    'staff_attendance',
    'leave_requests',
    'salaries',
    'fee_structures',
    'payments',
    'notifications',
    'audit_trail',
    'invoice_items',
    'student_invoice_plans',
    'student_invoices',
    'fee_collections'
  ];
BEGIN
  FOREACH table_name IN ARRAY table_names LOOP
    EXECUTE format(
      'create table if not exists public.%I (
        id text primary key,
        sort_order integer not null default 0,
        payload jsonb not null default ''{}''::jsonb,
        updated_at timestamptz not null default timezone(''utc'', now())
      )',
      table_name
    );
    EXECUTE format('alter table public.%I disable row level security', table_name);
    EXECUTE format('grant select, insert, update, delete on public.%I to anon, authenticated', table_name);
  END LOOP;
END $$;

alter table public.app_documents disable row level security;

grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.app_documents to anon, authenticated;
