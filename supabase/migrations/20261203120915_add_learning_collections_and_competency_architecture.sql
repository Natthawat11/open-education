-- OPEN EDUCATION: learner-owned collections and competency architecture.
-- Additive migration: preserves existing catalog tables and RLS policies.

alter table public.courses
  add column if not exists learning_level smallint
    check (learning_level is null or learning_level between 0 and 3),
  add column if not exists course_difficulty text not null default 'introductory'
    check (course_difficulty in ('introductory', 'intermediate', 'advanced', 'mixed'));

comment on column public.courses.learning_level is
  'Knowledge progression level: 0 Beginner, 1 Foundation, 2 Advanced, 3 Specialized. Nullable during catalog migration.';
comment on column public.courses.course_difficulty is
  'Difficulty descriptor, separate from learning_level and learner proficiency.';
comment on column public.courses.level is
  'Legacy difficulty field retained for backward compatibility; use course_difficulty for new code.';

alter table public.knowledge_relations
  drop constraint if exists knowledge_relations_relation_type_check;
alter table public.knowledge_relations
  add constraint knowledge_relations_relation_type_check
  check (relation_type in (
    'prerequisite', 'related', 'part_of', 'extends',
    'explains', 'builds_on', 'applies', 'contrasts', 'example_of', 'supports'
  ));

create table public.learning_collections (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(user_id) on delete cascade,
  title text not null check (length(trim(title)) between 1 and 160),
  description text,
  collection_type text not null default 'personal'
    check (collection_type in ('personal', 'community', 'platform')),
  visibility text not null default 'private'
    check (visibility in ('private', 'unlisted', 'public')),
  publication_status text not null default 'draft'
    check (publication_status in ('draft', 'published', 'archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  published_at timestamptz,
  check (publication_status <> 'published' or visibility <> 'private')
);

create table public.learning_collection_sections (
  id uuid primary key default gen_random_uuid(),
  collection_id uuid not null references public.learning_collections(id) on delete cascade,
  title text not null check (length(trim(title)) between 1 and 160),
  description text,
  position integer check (position is null or position >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, collection_id)
);

create table public.learning_collection_items (
  id uuid primary key default gen_random_uuid(),
  collection_id uuid not null references public.learning_collections(id) on delete cascade,
  section_id uuid,
  resource_type text not null
    check (resource_type in ('course', 'module', 'lesson', 'knowledge_node', 'content_item')),
  course_id uuid references public.courses(id) on delete cascade,
  module_id uuid references public.course_modules(id) on delete cascade,
  lesson_id uuid references public.course_lessons(id) on delete cascade,
  knowledge_node_id uuid references public.knowledge_nodes(id) on delete cascade,
  content_item_id uuid references public.content_items(id) on delete cascade,
  position integer check (position is null or position >= 0),
  curator_note text,
  created_at timestamptz not null default now(),
  constraint learning_collection_items_exactly_one_resource check (
    num_nonnulls(course_id, module_id, lesson_id, knowledge_node_id, content_item_id) = 1
    and (
      (resource_type = 'course' and course_id is not null) or
      (resource_type = 'module' and module_id is not null) or
      (resource_type = 'lesson' and lesson_id is not null) or
      (resource_type = 'knowledge_node' and knowledge_node_id is not null) or
      (resource_type = 'content_item' and content_item_id is not null)
    )
  ),
  constraint learning_collection_items_section_same_collection_fkey
    foreign key (section_id, collection_id)
    references public.learning_collection_sections(id, collection_id)
    on delete set null (section_id)
);

create table public.learning_collection_item_notes (
  item_id uuid primary key references public.learning_collection_items(id) on delete cascade,
  owner_id uuid not null references public.profiles(user_id) on delete cascade,
  note text not null default '',
  updated_at timestamptz not null default now()
);

create table public.competencies (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  description text,
  subject_area text,
  status text not null default 'draft'
    check (status in ('draft', 'review', 'verified', 'community', 'archived')),
  created_by uuid references public.profiles(user_id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.competency_prerequisites (
  id uuid primary key default gen_random_uuid(),
  competency_id uuid not null references public.competencies(id) on delete cascade,
  prerequisite_competency_id uuid not null references public.competencies(id) on delete cascade,
  requirement_type text not null check (requirement_type in ('required', 'recommended')),
  rationale text,
  status text not null default 'draft'
    check (status in ('draft', 'review', 'verified', 'rejected')),
  created_by uuid references public.profiles(user_id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint competency_prerequisites_not_self check (competency_id <> prerequisite_competency_id),
  constraint competency_prerequisites_unique_pair unique (competency_id, prerequisite_competency_id)
);

create table public.course_competencies (
  course_id uuid not null references public.courses(id) on delete cascade,
  competency_id uuid not null references public.competencies(id) on delete cascade,
  outcome_type text not null default 'teaches'
    check (outcome_type in ('teaches', 'assesses', 'requires')),
  position integer check (position is null or position >= 0),
  created_at timestamptz not null default now(),
  primary key (course_id, competency_id, outcome_type)
);

create table public.course_lesson_competencies (
  lesson_id uuid not null references public.course_lessons(id) on delete cascade,
  competency_id uuid not null references public.competencies(id) on delete cascade,
  outcome_type text not null default 'teaches'
    check (outcome_type in ('teaches', 'assesses', 'requires')),
  created_at timestamptz not null default now(),
  primary key (lesson_id, competency_id, outcome_type)
);

create table public.knowledge_node_competencies (
  knowledge_node_id uuid not null references public.knowledge_nodes(id) on delete cascade,
  competency_id uuid not null references public.competencies(id) on delete cascade,
  relationship_type text not null default 'related'
    check (relationship_type in ('explains', 'demonstrates', 'applies', 'assesses', 'related')),
  created_at timestamptz not null default now(),
  primary key (knowledge_node_id, competency_id, relationship_type)
);

alter table public.learning_collections enable row level security;
alter table public.learning_collection_sections enable row level security;
alter table public.learning_collection_items enable row level security;
alter table public.learning_collection_item_notes enable row level security;
alter table public.competencies enable row level security;
alter table public.competency_prerequisites enable row level security;
alter table public.course_competencies enable row level security;
alter table public.course_lesson_competencies enable row level security;
alter table public.knowledge_node_competencies enable row level security;

create policy "Visible collections or owner can read"
on public.learning_collections for select to anon, authenticated
using (
  owner_id = (select auth.uid())
  or (publication_status = 'published' and visibility in ('public', 'unlisted'))
);

create policy "Learners create their own collections"
on public.learning_collections for insert to authenticated
with check (
  owner_id = (select auth.uid())
  and collection_type in ('personal', 'community')
);

create policy "Owners update their own non-platform collections"
on public.learning_collections for update to authenticated
using (owner_id = (select auth.uid()) and collection_type <> 'platform')
with check (owner_id = (select auth.uid()) and collection_type <> 'platform');

create policy "Owners delete their own non-platform collections"
on public.learning_collections for delete to authenticated
using (owner_id = (select auth.uid()) and collection_type <> 'platform');

create policy "Visible sections or collection owner can read"
on public.learning_collection_sections for select to anon, authenticated
using (
  exists (
    select 1 from public.learning_collections c
    where c.id = collection_id
      and (
        c.owner_id = (select auth.uid())
        or (c.publication_status = 'published' and c.visibility in ('public', 'unlisted'))
      )
  )
);

create policy "Collection owners manage sections"
on public.learning_collection_sections for all to authenticated
using (
  exists (
    select 1 from public.learning_collections c
    where c.id = collection_id and c.owner_id = (select auth.uid())
      and c.collection_type <> 'platform'
  )
)
with check (
  exists (
    select 1 from public.learning_collections c
    where c.id = collection_id and c.owner_id = (select auth.uid())
      and c.collection_type <> 'platform'
  )
);

create policy "Visible items or collection owner can read"
on public.learning_collection_items for select to anon, authenticated
using (
  exists (
    select 1 from public.learning_collections c
    where c.id = collection_id
      and (
        c.owner_id = (select auth.uid())
        or (c.publication_status = 'published' and c.visibility in ('public', 'unlisted'))
      )
  )
);

create policy "Collection owners manage items"
on public.learning_collection_items for all to authenticated
using (
  exists (
    select 1 from public.learning_collections c
    where c.id = collection_id and c.owner_id = (select auth.uid())
      and c.collection_type <> 'platform'
  )
)
with check (
  exists (
    select 1 from public.learning_collections c
    where c.id = collection_id and c.owner_id = (select auth.uid())
      and c.collection_type <> 'platform'
  )
);

create policy "Owners read their private collection notes"
on public.learning_collection_item_notes for select to authenticated
using (
  owner_id = (select auth.uid())
  and exists (
    select 1
    from public.learning_collection_items i
    join public.learning_collections c on c.id = i.collection_id
    where i.id = item_id and c.owner_id = (select auth.uid())
  )
);

create policy "Owners create their private collection notes"
on public.learning_collection_item_notes for insert to authenticated
with check (
  owner_id = (select auth.uid())
  and exists (
    select 1
    from public.learning_collection_items i
    join public.learning_collections c on c.id = i.collection_id
    where i.id = item_id and c.owner_id = (select auth.uid())
  )
);

create policy "Owners update their private collection notes"
on public.learning_collection_item_notes for update to authenticated
using (
  owner_id = (select auth.uid())
  and exists (
    select 1
    from public.learning_collection_items i
    join public.learning_collections c on c.id = i.collection_id
    where i.id = item_id and c.owner_id = (select auth.uid())
  )
)
with check (
  owner_id = (select auth.uid())
  and exists (
    select 1
    from public.learning_collection_items i
    join public.learning_collections c on c.id = i.collection_id
    where i.id = item_id and c.owner_id = (select auth.uid())
  )
);

create policy "Owners delete their private collection notes"
on public.learning_collection_item_notes for delete to authenticated
using (
  owner_id = (select auth.uid())
  and exists (
    select 1
    from public.learning_collection_items i
    join public.learning_collections c on c.id = i.collection_id
    where i.id = item_id and c.owner_id = (select auth.uid())
  )
);

create policy "Public competencies are readable"
on public.competencies for select to anon, authenticated
using (status in ('verified', 'community'));

create policy "Learners submit competency drafts"
on public.competencies for insert to authenticated
with check (created_by = (select auth.uid()) and status = 'draft');

create policy "Authors update their own competency drafts"
on public.competencies for update to authenticated
using (created_by = (select auth.uid()) and status = 'draft')
with check (created_by = (select auth.uid()) and status = 'draft');

create policy "Authors delete their own competency drafts"
on public.competencies for delete to authenticated
using (created_by = (select auth.uid()) and status = 'draft');

create policy "Verified prerequisite links are readable"
on public.competency_prerequisites for select to anon, authenticated
using (
  status = 'verified'
  and exists (
    select 1 from public.competencies c
    where c.id = competency_id and c.status in ('verified', 'community')
  )
  and exists (
    select 1 from public.competencies p
    where p.id = prerequisite_competency_id and p.status in ('verified', 'community')
  )
);

create policy "Authors submit prerequisite proposals"
on public.competency_prerequisites for insert to authenticated
with check (created_by = (select auth.uid()) and status = 'draft');

create policy "Authors update their own prerequisite drafts"
on public.competency_prerequisites for update to authenticated
using (created_by = (select auth.uid()) and status = 'draft')
with check (created_by = (select auth.uid()) and status = 'draft');

create policy "Authors delete their own prerequisite drafts"
on public.competency_prerequisites for delete to authenticated
using (created_by = (select auth.uid()) and status = 'draft');

create policy "Published course competency mappings are readable"
on public.course_competencies for select to anon, authenticated
using (
  exists (select 1 from public.courses c where c.id = course_id and c.status = 'published')
  and exists (select 1 from public.competencies cp where cp.id = competency_id and cp.status in ('verified', 'community'))
);

create policy "Published lesson competency mappings are readable"
on public.course_lesson_competencies for select to anon, authenticated
using (
  exists (
    select 1
    from public.course_lessons l
    join public.course_modules m on m.id = l.module_id
    join public.courses c on c.id = m.course_id
    where l.id = lesson_id and l.status = 'published' and c.status = 'published'
  )
  and exists (select 1 from public.competencies cp where cp.id = competency_id and cp.status in ('verified', 'community'))
);

create policy "Public knowledge competency mappings are readable"
on public.knowledge_node_competencies for select to anon, authenticated
using (
  exists (select 1 from public.knowledge_nodes n where n.id = knowledge_node_id and n.status in ('verified', 'community'))
  and exists (select 1 from public.competencies cp where cp.id = competency_id and cp.status in ('verified', 'community'))
);

create index learning_collections_owner_id_idx on public.learning_collections(owner_id);
create index learning_collections_public_lookup_idx
  on public.learning_collections(visibility, publication_status, created_at desc);
create index learning_collection_sections_collection_idx
  on public.learning_collection_sections(collection_id);
create unique index learning_collection_sections_position_unique
  on public.learning_collection_sections(collection_id, position) where position is not null;
create index learning_collection_items_collection_idx
  on public.learning_collection_items(collection_id);
create index learning_collection_items_section_idx
  on public.learning_collection_items(section_id) where section_id is not null;
create unique index learning_collection_items_position_unique
  on public.learning_collection_items(collection_id, position) where position is not null;
create unique index learning_collection_items_course_unique
  on public.learning_collection_items(collection_id, course_id) where course_id is not null;
create unique index learning_collection_items_module_unique
  on public.learning_collection_items(collection_id, module_id) where module_id is not null;
create unique index learning_collection_items_lesson_unique
  on public.learning_collection_items(collection_id, lesson_id) where lesson_id is not null;
create unique index learning_collection_items_knowledge_node_unique
  on public.learning_collection_items(collection_id, knowledge_node_id) where knowledge_node_id is not null;
create unique index learning_collection_items_content_item_unique
  on public.learning_collection_items(collection_id, content_item_id) where content_item_id is not null;
create index learning_collection_item_notes_owner_idx
  on public.learning_collection_item_notes(owner_id);
create index competencies_status_idx on public.competencies(status);
create index competency_prerequisites_prerequisite_idx
  on public.competency_prerequisites(prerequisite_competency_id);
create index course_competencies_competency_idx on public.course_competencies(competency_id);
create index course_lesson_competencies_competency_idx on public.course_lesson_competencies(competency_id);
create index knowledge_node_competencies_competency_idx on public.knowledge_node_competencies(competency_id);

create trigger learning_collections_set_updated_at
before update on public.learning_collections
for each row execute function public.set_updated_at();

create trigger learning_collection_sections_set_updated_at
before update on public.learning_collection_sections
for each row execute function public.set_updated_at();

create trigger learning_collection_item_notes_set_updated_at
before update on public.learning_collection_item_notes
for each row execute function public.set_updated_at();

create trigger competencies_set_updated_at
before update on public.competencies
for each row execute function public.set_updated_at();

create trigger competency_prerequisites_set_updated_at
before update on public.competency_prerequisites
for each row execute function public.set_updated_at();

revoke all on public.learning_collections, public.learning_collection_sections,
  public.learning_collection_items, public.learning_collection_item_notes,
  public.competencies, public.competency_prerequisites, public.course_competencies,
  public.course_lesson_competencies, public.knowledge_node_competencies
from public, anon, authenticated;

grant select on public.learning_collections, public.learning_collection_sections,
  public.learning_collection_items, public.competencies, public.competency_prerequisites,
  public.course_competencies, public.course_lesson_competencies,
  public.knowledge_node_competencies to anon;

grant select, insert, update, delete on public.learning_collections,
  public.learning_collection_sections, public.learning_collection_items,
  public.learning_collection_item_notes, public.competencies,
  public.competency_prerequisites to authenticated;

grant select on public.course_competencies, public.course_lesson_competencies,
  public.knowledge_node_competencies to authenticated;

grant all privileges on public.learning_collections, public.learning_collection_sections,
  public.learning_collection_items, public.learning_collection_item_notes,
  public.competencies, public.competency_prerequisites, public.course_competencies,
  public.course_lesson_competencies, public.knowledge_node_competencies to service_role;
