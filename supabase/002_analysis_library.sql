-- Run after schema.sql
create table analyses(id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users on delete cascade,
  title text not null, text text, data jsonb not null default '{}', updated_at timestamptz default now());
alter table analyses enable row level security;
create policy "own analyses" on analyses for all using (user_id=auth.uid()) with check (user_id=auth.uid());

alter table resources add column track text check (track in ('bac','licence','master')), add column description text,
  add column created_at timestamptz default now();
insert into storage.buckets(id,name,public) values ('resources','resources',false) on conflict do nothing;
create policy "read allowed files" on storage.objects for select using (bucket_id='resources' and exists (
  select 1 from public.resources r where r.file_path=name and (not r.is_premium or public.is_premium() or public.is_admin())));
create policy "admin upload" on storage.objects for insert with check (bucket_id='resources' and public.is_admin());
create policy "admin delete files" on storage.objects for delete using (bucket_id='resources' and public.is_admin());
