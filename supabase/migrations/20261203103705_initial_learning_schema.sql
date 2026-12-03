-- OPEN EDUCATION: initial learning platform schema
-- Public catalog content is readable without sign-in. Personal learning data is private.
-- Roles are assigned only by trusted server-side administration; user metadata is never an authorization source.

create extension if not exists pgcrypto;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  avatar_url text,
  bio text,
  locale text not null default 'en',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.roles (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code in ('learner', 'educator', 'contributor', 'reviewer', 'researcher', 'administrator')),
  name text not null,
  created_at timestamptz not null default now()
);

create table public.profile_roles (
  user_id uuid not null references public.profiles(user_id) on delete cascade,
  role_id uuid not null references public.roles(id) on delete restrict,
  granted_by uuid references public.profiles(user_id) on delete set null,
  created_at timestamptz not null default now(),
  primary key (user_id, role_id)
);

insert into public.roles (code, name) values
  ('learner', 'Learner'),
  ('educator', 'Educator'),
  ('contributor', 'Contributor'),
  ('reviewer', 'Reviewer'),
  ('researcher', 'Researcher'),
  ('administrator', 'Administrator')
on conflict (code) do nothing;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  learner_role_id uuid;
begin
  insert into public.profiles (user_id, display_name)
  values (
    new.id,
    nullif(trim(coalesce(new.raw_user_meta_data ->> 'display_name', '')), '')
  )
  on conflict (user_id) do nothing;

  select id into learner_role_id from public.roles where code = 'learner';
  if learner_role_id is not null then
    insert into public.profile_roles (user_id, role_id)
    values (new.id, learner_role_id)
    on conflict do nothing;
  end if;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

create table public.faculties (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.courses (
  id uuid primary key default gen_random_uuid(),
  faculty_id uuid references public.faculties(id) on delete set null,
  slug text not null unique,
  title text not null,
  subtitle text,
  description text,
  level text not null default 'beginner' check (level in ('beginner', 'intermediate', 'advanced', 'mixed')),
  language_code text not null default 'en',
  estimated_hours numeric(7,2) check (estimated_hours is null or estimated_hours >= 0),
  status text not null default 'draft' check (status in ('draft', 'review', 'published', 'archived')),
  created_by uuid references public.profiles(user_id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.course_modules (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  title text not null,
  description text,
  position integer not null check (position >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (course_id, position)
);

create table public.course_lessons (
  id uuid primary key default gen_random_uuid(),
  module_id uuid not null references public.course_modules(id) on delete cascade,
  title text not null,
  summary text,
  body_md text,
  learning_objectives text[] not null default '{}',
  position integer not null check (position >= 0),
  is_preview boolean not null default false,
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (module_id, position)
);

create table public.knowledge_nodes (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid references public.knowledge_nodes(id) on delete set null,
  slug text not null unique,
  title text not null,
  description text,
  subject_area text,
  status text not null default 'draft' check (status in ('draft', 'review', 'verified', 'community', 'archived')),
  created_by uuid references public.profiles(user_id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.knowledge_relations (
  source_node_id uuid not null references public.knowledge_nodes(id) on delete cascade,
  target_node_id uuid not null references public.knowledge_nodes(id) on delete cascade,
  relation_type text not null check (relation_type in ('prerequisite', 'related', 'part_of', 'extends')),
  created_at timestamptz not null default now(),
  primary key (source_node_id, target_node_id, relation_type),
  check (source_node_id <> target_node_id)
);

create table public.content_items (
  id uuid primary key default gen_random_uuid(),
  knowledge_node_id uuid references public.knowledge_nodes(id) on delete set null,
  content_type text not null check (content_type in ('article', 'video', 'interactive', 'dataset', 'book', 'research', 'external_link')),
  title text not null,
  summary text,
  language_code text not null default 'en',
  review_status text not null default 'community' check (review_status in ('unreviewed', 'community', 'in_review', 'verified', 'rejected')),
  visibility text not null default 'public' check (visibility in ('public', 'unlisted', 'private')),
  created_by uuid references public.profiles(user_id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.content_versions (
  id uuid primary key default gen_random_uuid(),
  content_item_id uuid not null references public.content_items(id) on delete cascade,
  version_number integer not null check (version_number > 0),
  body_md text,
  external_url text,
  change_summary text,
  license_code text,
  source_attribution text,
  created_by uuid references public.profiles(user_id) on delete set null,
  created_at timestamptz not null default now(),
  unique (content_item_id, version_number)
);

create table public.resource_sources (
  id uuid primary key default gen_random_uuid(),
  content_version_id uuid not null references public.content_versions(id) on delete cascade,
  source_title text not null,
  source_url text,
  publisher text,
  published_at date,
  accessed_at timestamptz not null default now(),
  citation_text text
);

create table public.enrollments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(user_id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete cascade,
  enrolled_at timestamptz not null default now(),
  completed_at timestamptz,
  unique (user_id, course_id)
);

create table public.learning_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(user_id) on delete cascade,
  lesson_id uuid not null references public.course_lessons(id) on delete cascade,
  status text not null default 'not_started' check (status in ('not_started', 'in_progress', 'completed')),
  progress_percent numeric(5,2) not null default 0 check (progress_percent >= 0 and progress_percent <= 100),
  started_at timestamptz,
  completed_at timestamptz,
  last_viewed_at timestamptz,
  updated_at timestamptz not null default now(),
  unique (user_id, lesson_id)
);

create index courses_status_idx on public.courses(status);
create index courses_faculty_id_idx on public.courses(faculty_id);
create index course_modules_course_position_idx on public.course_modules(course_id, position);
create index course_lessons_module_position_idx on public.course_lessons(module_id, position);
create index knowledge_nodes_parent_id_idx on public.knowledge_nodes(parent_id);
create index content_items_knowledge_node_id_idx on public.content_items(knowledge_node_id);
create index content_items_visibility_review_idx on public.content_items(visibility, review_status);
create index content_versions_item_version_idx on public.content_versions(content_item_id, version_number desc);
create index enrollments_user_id_idx on public.enrollments(user_id);
create index learning_progress_user_id_idx on public.learning_progress(user_id);

create trigger profiles_set_updated_at before update on public.profiles
for each row execute function public.set_updated_at();
create trigger faculties_set_updated_at before update on public.faculties
for each row execute function public.set_updated_at();
create trigger courses_set_updated_at before update on public.courses
for each row execute function public.set_updated_at();
create trigger course_modules_set_updated_at before update on public.course_modules
for each row execute function public.set_updated_at();
create trigger course_lessons_set_updated_at before update on public.course_lessons
for each row execute function public.set_updated_at();
create trigger knowledge_nodes_set_updated_at before update on public.knowledge_nodes
for each row execute function public.set_updated_at();
create trigger content_items_set_updated_at before update on public.content_items
for each row execute function public.set_updated_at();
create trigger learning_progress_set_updated_at before update on public.learning_progress
for each row execute function public.set_updated_at();

-- RLS is enabled on every application table.
alter table public.profiles enable row level security;
alter table public.roles enable row level security;
alter table public.profile_roles enable row level security;
alter table public.faculties enable row level security;
alter table public.courses enable row level security;
alter table public.course_modules enable row level security;
alter table public.course_lessons enable row level security;
alter table public.knowledge_nodes enable row level security;
alter table public.knowledge_relations enable row level security;
alter table public.content_items enable row level security;
alter table public.content_versions enable row level security;
alter table public.resource_sources enable row level security;
alter table public.enrollments enable row level security;
alter table public.learning_progress enable row level security;

-- Public catalog: anonymous and authenticated users can read published material.
create policy "Public can read published faculties" on public.faculties
for select to anon, authenticated using (is_published);

create policy "Public can read published courses" on public.courses
for select to anon, authenticated using (status = 'published');

create policy "Public can read modules of published courses" on public.course_modules
for select to anon, authenticated using (
  exists (select 1 from public.courses c where c.id = course_id and c.status = 'published')
);

create policy "Public can read published lessons" on public.course_lessons
for select to anon, authenticated using (
  status = 'published' and exists (
    select 1 from public.course_modules m
    join public.courses c on c.id = m.course_id
    where m.id = module_id and c.status = 'published'
  )
);

create policy "Public can read knowledge nodes" on public.knowledge_nodes
for select to anon, authenticated using (status in ('verified', 'community'));

create policy "Public can read knowledge relations" on public.knowledge_relations
for select to anon, authenticated using (
  exists (select 1 from public.knowledge_nodes n where n.id = source_node_id and n.status in ('verified', 'community'))
  and exists (select 1 from public.knowledge_nodes n where n.id = target_node_id and n.status in ('verified', 'community'))
);

create policy "Public can read public content" on public.content_items
for select to anon, authenticated using (
  visibility = 'public' and review_status in ('community', 'verified')
);

create policy "Public can read versions of public content" on public.content_versions
for select to anon, authenticated using (
  exists (
    select 1 from public.content_items i
    where i.id = content_item_id and i.visibility = 'public'
      and i.review_status in ('community', 'verified')
  )
);

create policy "Public can read sources of public content" on public.resource_sources
for select to anon, authenticated using (
  exists (
    select 1 from public.content_versions v
    join public.content_items i on i.id = v.content_item_id
    where v.id = content_version_id and i.visibility = 'public'
      and i.review_status in ('community', 'verified')
  )
);

-- Signed-in users can read their own profile and update only their own non-role profile fields.
create policy "Users can read own profile" on public.profiles
for select to authenticated using ((select auth.uid()) = user_id);
create policy "Users can update own profile" on public.profiles
for update to authenticated using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "Users can read own role assignments" on public.profile_roles
for select to authenticated using ((select auth.uid()) = user_id);

create policy "Users can manage own enrollments" on public.enrollments
for all to authenticated using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "Users can manage own learning progress" on public.learning_progress
for all to authenticated using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

-- Roles are readable to authenticated users, but there are deliberately no client write policies.
create policy "Authenticated users can read role catalog" on public.roles
for select to authenticated using (true);

-- Explicit least-privilege grants. No client-side write access to catalog or role assignments.
revoke all on all tables in schema public from anon, authenticated;
grant select on public.faculties, public.courses, public.course_modules, public.course_lessons,
  public.knowledge_nodes, public.knowledge_relations, public.content_items,
  public.content_versions, public.resource_sources to anon, authenticated;
grant select, update on public.profiles to authenticated;
grant select on public.roles, public.profile_roles to authenticated;
grant select, insert, update, delete on public.enrollments, public.learning_progress to authenticated;
grant usage on schema public to anon, authenticated;
