-- 投稿・修正依頼受付用テーブル
create table if not exists public.shop_submissions (
  id uuid primary key default gen_random_uuid(),
  shop_name text not null,
  ward text not null,
  maps_url text,
  info text not null,
  source_url text,
  comment text,
  email text,
  status text not null default 'pending' check (status in ('pending', 'reviewed', 'rejected')),
  created_at timestamptz not null default now()
);

-- RLS設定：誰でも投稿（INSERT）可能、閲覧は管理者のみ
alter table public.shop_submissions enable row level security;

create policy "Allow anonymous submissions insert"
  on public.shop_submissions
  for insert
  to anon, authenticated
  with check (true);
