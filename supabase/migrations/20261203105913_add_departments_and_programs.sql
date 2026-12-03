-- Academic catalog hierarchy: departments and programs.
create table public.departments (
  id uuid primary key default gen_random_uuid(),
  faculty_id uuid not null references public.faculties(id) on delete cascade,
  slug text not null unique,
  name text not null,
  description text,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.programs (
  id uuid primary key default gen_random_uuid(),
  department_id uuid not null references public.departments(id) on delete cascade,
  slug text not null unique,
  name text not null,
  description text,
  qualification text,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.courses
  add column department_id uuid references public.departments(id) on delete set null,
  add column program_id uuid references public.programs(id) on delete set null;

alter table public.departments enable row level security;
alter table public.programs enable row level security;

create policy "Public can read published departments"
on public.departments for select to anon, authenticated
using (
  is_published and exists (
    select 1 from public.faculties f
    where f.id = faculty_id and f.is_published
  )
);

create policy "Public can read published programs"
on public.programs for select to anon, authenticated
using (
  is_published and exists (
    select 1
    from public.departments d
    join public.faculties f on f.id = d.faculty_id
    where d.id = department_id and d.is_published and f.is_published
  )
);

create index departments_faculty_id_idx on public.departments(faculty_id);
create index programs_department_id_idx on public.programs(department_id);
create index courses_department_id_idx on public.courses(department_id);
create index courses_program_id_idx on public.courses(program_id);

create trigger departments_set_updated_at
before update on public.departments
for each row execute function public.set_updated_at();

create trigger programs_set_updated_at
before update on public.programs
for each row execute function public.set_updated_at();

grant select on public.departments, public.programs to anon, authenticated;
grant all privileges on public.departments, public.programs to service_role;
