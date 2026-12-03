-- The public academic catalog is read-only through client roles.
revoke insert, update, delete, truncate, references, trigger
on public.departments, public.programs
from anon, authenticated;

grant select on public.departments, public.programs to anon, authenticated;
