-- Add indexes for foreign-key columns used in joins and ownership checks.
create index courses_created_by_idx on public.courses(created_by);
create index knowledge_nodes_created_by_idx on public.knowledge_nodes(created_by);
create index content_items_created_by_idx on public.content_items(created_by);
create index content_versions_created_by_idx on public.content_versions(created_by);
create index enrollments_course_id_idx on public.enrollments(course_id);
create index knowledge_relations_target_node_id_idx on public.knowledge_relations(target_node_id);
create index learning_progress_lesson_id_idx on public.learning_progress(lesson_id);
create index profile_roles_granted_by_idx on public.profile_roles(granted_by);
create index profile_roles_role_id_idx on public.profile_roles(role_id);
create index resource_sources_content_version_id_idx on public.resource_sources(content_version_id);
