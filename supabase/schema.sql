-- PHILOSOPHIA schema. Run in the Supabase SQL editor.
create table profiles(
  id uuid primary key references auth.users on delete cascade,
  full_name text, locale text default 'ar',
  role text not null default 'student' check (role in ('student','teacher','admin')),
  plan text not null default 'free' check (plan in ('free','premium')),
  created_at timestamptz default now());
create function is_admin() returns boolean language sql security definer as
 $$ select exists(select 1 from profiles where id=auth.uid() and role='admin') $$;
create function is_premium() returns boolean language sql security definer as
 $$ select exists(select 1 from profiles where id=auth.uid() and plan='premium') $$;

create table disciplines(id serial primary key, slug text unique not null,
  name_ar text not null, name_fr text, track text not null check (track in ('bac','licence','master')));
create table philosophers(id serial primary key, slug text unique not null,
  name_ar text not null, name_fr text, era text, bio_ar text, works jsonb default '[]');
create table topics(id serial primary key, slug text unique not null, name_ar text not null);

-- Admin-managed: new levels/semesters/types need no code change (plain text + admin UI).
create table courses(
  id uuid primary key default gen_random_uuid(),
  track text not null check (track in ('bac','licence','master')),
  level text,                 -- L1 L2 L3 M1 M2 (null for bac)
  semester text,              -- S1..S6 (null for master/bac)
  discipline_id int references disciplines,
  course_type text not null default 'lecture', -- lecture, seminar, td, text_analysis, exam
  title_ar text not null, title_fr text, summary_ar text,
  body jsonb not null default '{}',  -- sections: intro, objectives, axes, concepts, lectures, texts, summaries, exams
  university text,            -- optional: adapt to a specific Moroccan university
  is_premium boolean default false,
  status text default 'draft' check (status in ('draft','published')),
  created_at timestamptz default now());
create table course_philosophers(course_id uuid references courses on delete cascade,
  philosopher_id int references philosophers on delete cascade, primary key(course_id, philosopher_id));
create table course_topics(course_id uuid references courses on delete cascade,
  topic_id int references topics on delete cascade, primary key(course_id, topic_id));
create table bibliography(id uuid primary key default gen_random_uuid(),
  course_id uuid references courses on delete cascade, citation text not null,
  verified boolean not null default false, -- only show as reference once an admin verified it
  kind text default 'book');
create table resources(id uuid primary key default gen_random_uuid(),
  course_id uuid references courses on delete cascade, kind text, title text not null,
  file_path text, is_premium boolean default false);
create table quizzes(id uuid primary key default gen_random_uuid(),
  course_id uuid references courses on delete cascade, title text, questions jsonb not null default '[]');
create table quiz_results(id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users, quiz_id uuid references quizzes, score int, created_at timestamptz default now());
create table favorites(user_id uuid references auth.users, course_id uuid references courses on delete cascade, primary key(user_id, course_id));
create table notes(id uuid primary key default gen_random_uuid(), user_id uuid references auth.users,
  course_id uuid references courses on delete set null, body text, updated_at timestamptz default now());
create table progress(user_id uuid references auth.users, course_id uuid references courses on delete cascade,
  percent int default 0, primary key(user_id, course_id));
-- Provider-agnostic: filled by a payment webhook once a real provider is connected.
create table subscriptions(id uuid primary key default gen_random_uuid(), user_id uuid references auth.users,
  provider text, provider_ref text, status text, current_period_end timestamptz);

do $$ declare t text; begin
 foreach t in array array['profiles','disciplines','philosophers','topics','courses','course_philosophers',
  'course_topics','bibliography','resources','quizzes','quiz_results','favorites','notes','progress','subscriptions']
 loop execute format('alter table %I enable row level security', t); end loop; end $$;

create policy "own profile" on profiles for select using (id=auth.uid() or is_admin());
create policy "admin profiles" on profiles for all using (is_admin());
create policy "public read" on disciplines for select using (true);
create policy "public read" on philosophers for select using (true);
create policy "public read" on topics for select using (true);
create policy "read published" on courses for select using (status='published' or is_admin());
create policy "read links" on course_philosophers for select using (true);
create policy "read links" on course_topics for select using (true);
create policy "read verified" on bibliography for select using (verified or is_admin());
create policy "read resources" on resources for select using (not is_premium or is_premium() or is_admin());
create policy "read quizzes" on quizzes for select using (true);
create policy "own results" on quiz_results for all using (user_id=auth.uid()) with check (user_id=auth.uid());
create policy "own favs" on favorites for all using (user_id=auth.uid()) with check (user_id=auth.uid());
create policy "own notes" on notes for all using (user_id=auth.uid()) with check (user_id=auth.uid());
create policy "own progress" on progress for all using (user_id=auth.uid()) with check (user_id=auth.uid());
create policy "own subs" on subscriptions for select using (user_id=auth.uid());
-- Admin write access on content tables
do $$ declare t text; begin
 foreach t in array array['disciplines','philosophers','topics','courses','course_philosophers','course_topics','bibliography','resources','quizzes']
 loop execute format('create policy "admin write" on %I for all using (is_admin()) with check (is_admin())', t); end loop; end $$;

create function handle_new_user() returns trigger language plpgsql security definer as
 $$ begin insert into profiles(id, full_name) values (new.id, new.raw_user_meta_data->>'full_name'); return new; end $$;
create trigger on_signup after insert on auth.users for each row execute function handle_new_user();

insert into disciplines(slug,name_ar,track) values
('ancient','تاريخ الفلسفة القديمة','licence'),('medieval','تاريخ الفلسفة الوسيطة','licence'),
('modern','تاريخ الفلسفة الحديثة','licence'),('contemporary','تاريخ الفلسفة المعاصرة','licence'),
('islamic','الفلسفة الإسلامية','licence'),('political','الفلسفة السياسية','licence'),
('ethics','فلسفة الأخلاق','licence'),('epistemology','نظرية المعرفة والإبستمولوجيا','licence'),
('science','فلسفة العلم','licence'),('language','فلسفة اللغة','licence'),('logic','المنطق','licence'),
('metaphysics','الميتافيزيقا والأنطولوجيا','licence'),('religion','فلسفة الدين','licence'),
('aesthetics','فلسفة الفن والجمال','licence'),('tech-ai','فلسفة التقنية والذكاء الاصطناعي','licence'),
('applied','الفلسفة التطبيقية','master'),('didactics','ديداكتيك الفلسفة','master'),
('argumentation','فلسفة الحجاج','master'),('human-sciences','فلسفة العلوم الإنسانية','master'),
('research-methods','مناهج البحث الفلسفي','master');
