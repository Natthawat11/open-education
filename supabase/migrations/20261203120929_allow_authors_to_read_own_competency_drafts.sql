create policy "Authors can read their own competency drafts"
on public.competencies for select to authenticated
using (created_by = (select auth.uid()));

create policy "Authors can read their own prerequisite proposals"
on public.competency_prerequisites for select to authenticated
using (created_by = (select auth.uid()));
