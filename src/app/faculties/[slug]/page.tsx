import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Building2, BookOpen } from "lucide-react";
import { createClient } from "@/lib/supabase/server";

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  const supabase = await createClient();
  const { data } = await supabase
    .from("faculties")
    .select("name, description")
    .eq("slug", slug)
    .eq("is_published", true)
    .maybeSingle();

  return {
    title: data ? `${data.name} — OPEN EDUCATION` : "Academic Field — OPEN EDUCATION",
    description: data?.description ?? "Explore an academic field on OPEN EDUCATION.",
  };
}

export default async function FacultyPage({ params }: PageProps) {
  const { slug } = await params;
  const supabase = await createClient();

  const { data: faculty, error: facultyError } = await supabase
    .from("faculties")
    .select("id, slug, name, description")
    .eq("slug", slug)
    .eq("is_published", true)
    .maybeSingle();

  if (facultyError || !faculty) notFound();

  const { data: departments, error: departmentsError } = await supabase
    .from("departments")
    .select("id, slug, name, description")
    .eq("faculty_id", faculty.id)
    .eq("is_published", true)
    .order("name");

  return (
    <main className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="container flex items-center justify-between py-5">
          <Link href="/explore" className="text-sm font-bold text-blue-600"><ArrowLeft className="mr-2 inline" size={15}/> Knowledge library</Link>
          <Link href="/" className="font-black tracking-tight text-slate-900">OPEN <span className="text-blue-600">EDUCATION</span></Link>
        </div>
      </header>
      <section className="container max-w-5xl py-14">
        <div className="eyebrow">Academic field</div>
        <h1 className="mt-3 text-4xl font-black tracking-tight text-slate-950 sm:text-5xl">{faculty.name}</h1>
        <p className="mt-5 max-w-3xl text-lg leading-8 text-slate-600">{faculty.description || "Explore the departments, programs, and courses connected to this field."}</p>

        <div className="mt-12 flex items-end justify-between gap-4">
          <div><div className="eyebrow">Departments</div><h2 className="mt-2 text-2xl font-black text-slate-950">Explore areas of study.</h2></div>
          <span className="text-xs text-slate-400">{departments?.length ?? 0} published</span>
        </div>

        {departmentsError ? (
          <div role="alert" className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm leading-6 text-amber-900">Departments are temporarily unavailable. Please try again later.</div>
        ) : departments && departments.length > 0 ? (
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {departments.map((department) => (
              <article key={department.id} className="rounded-2xl border border-slate-200 bg-white p-6">
                <div className="grid h-11 w-11 place-items-center rounded-xl bg-blue-50 text-blue-600"><Building2 size={20}/></div>
                <h3 className="mt-4 font-extrabold text-slate-900">{department.name}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-500">{department.description || "Department information will be expanded as the catalog develops."}</p>
                <div className="mt-5 flex items-center gap-2 text-xs font-bold text-slate-400"><BookOpen size={14}/> Programs are being prepared</div>
              </article>
            ))}
          </div>
        ) : (
          <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
            <Building2 size={26} className="mx-auto text-slate-300"/>
            <h2 className="mt-4 font-bold text-slate-800">Departments are being developed</h2>
            <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-slate-500">This academic field is published. Its departments and programs will appear here after their information has been prepared and reviewed.</p>
            <Link href="/courses" className="mt-5 inline-flex items-center text-sm font-bold text-blue-600 hover:text-blue-700">View course previews <ArrowRight className="ml-2" size={15}/></Link>
          </div>
        )}
      </section>
    </main>
  );
}
