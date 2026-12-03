drop policy if exists "Collection owners manage sections" on public.learning_collection_sections;
create policy "Collection owners insert sections"
on public.learning_collection_sections for insert to authenticated
with check (exists (select 1 from public.learning_collections c
  where c.id = collection_id and c.owner_id = (select auth.uid()) and c.collection_type <> 'platform'));
create policy "Collection owners update sections"
on public.learning_collection_sections for update to authenticated
using (exists (select 1 from public.learning_collections c
  where c.id = collection_id and c.owner_id = (select auth.uid()) and c.collection_type <> 'platform'))
with check (exists (select 1 from public.learning_collections c
  where c.id = collection_id and c.owner_id = (select auth.uid()) and c.collection_type <> 'platform'));
create policy "Collection owners delete sections"
on public.learning_collection_sections for delete to authenticated
using (exists (select 1 from public.learning_collections c
  where c.id = collection_id and c.owner_id = (select auth.uid()) and c.collection_type <> 'platform'));

drop policy if exists "Collection owners manage items" on public.learning_collection_items;
create policy "Collection owners insert items"
on public.learning_collection_items for insert to authenticated
with check (exists (select 1 from public.learning_collections c
  where c.id = collection_id and c.owner_id = (select auth.uid()) and c.collection_type <> 'platform'));
create policy "Collection owners update items"
on public.learning_collection_items for update to authenticated
using (exists (select 1 from public.learning_collections c
  where c.id = collection_id and c.owner_id = (select auth.uid()) and c.collection_type <> 'platform'))
with check (exists (select 1 from public.learning_collections c
  where c.id = collection_id and c.owner_id = (select auth.uid()) and c.collection_type <> 'platform'));
create policy "Collection owners delete items"
on public.learning_collection_items for delete to authenticated
using (exists (select 1 from public.learning_collections c
  where c.id = collection_id and c.owner_id = (select auth.uid()) and c.collection_type <> 'platform'));

drop policy if exists "Public competencies are readable" on public.competencies;
drop policy if exists "Authors can read their own competency drafts" on public.competencies;
create policy "Public competencies and own drafts are readable"
on public.competencies for select to anon, authenticated
using (status in ('verified', 'community') or created_by = (select auth.uid()));

drop policy if exists "Verified prerequisite links are readable" on public.competency_prerequisites;
drop policy if exists "Authors can read their own prerequisite proposals" on public.competency_prerequisites;
create policy "Verified prerequisites and own proposals are readable"
on public.competency_prerequisites for select to anon, authenticated
using (
  created_by = (select auth.uid())
  or (
    status = 'verified'
    and exists (select 1 from public.competencies c
      where c.id = competency_id and c.status in ('verified', 'community'))
    and exists (select 1 from public.competencies p
      where p.id = prerequisite_competency_id and p.status in ('verified', 'community'))
  )
);

create index if not exists competencies_created_by_idx
  on public.competencies(created_by) where created_by is not null;
create index if not exists competency_prerequisites_created_by_idx
  on public.competency_prerequisites(created_by) where created_by is not null;
create index if not exists learning_collection_items_course_id_idx
  on public.learning_collection_items(course_id) where course_id is not null;
create index if not exists learning_collection_items_module_id_idx
  on public.learning_collection_items(module_id) where module_id is not null;
create index if not exists learning_collection_items_lesson_id_idx
  on public.learning_collection_items(lesson_id) where lesson_id is not null;
create index if not exists learning_collection_items_knowledge_node_id_idx
  on public.learning_collection_items(knowledge_node_id) where knowledge_node_id is not null;
create index if not exists learning_collection_items_content_item_id_idx
  on public.learning_collection_items(content_item_id) where content_item_id is not null;
create index if not exists learning_collection_items_section_collection_idx
  on public.learning_collection_items(section_id, collection_id) where section_id is not null;
