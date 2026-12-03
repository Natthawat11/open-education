import Link from "next/link";
import { ArrowLeft, ArrowRight, BookOpen, Globe2 } from "lucide-react";
import { createClient } from "@/lib/supabase/server";

export const metadata = {
  title: "Explore Knowledge — OPEN EDUCATION",
  description: "Explore the academic fields and knowledge areas available on OPEN EDUCATION.",
};

type Faculty = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
};

export default async function ExplorePage() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("faculties")
    .select("id, slug, name, description")
    .eq("is_published", true)
    .order("name");

  const faculties = (data ?? []) as Faculty[];

  return (
    <main className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="container flex h-18 items-center justify-between py-5">
          <Link href="/" className="text-sm font-bold text-blue-600"><ArrowLeft className="mr-2 inline" size={15} /> Back home</Link>
          <Link href="/" className="font-black tracking-tight text-slate-900">OPEN <span className="text-blue-600">EDUCATION</span></Link>
        </div>
      </header>
      <section className="container py-16">
        <div className="eyebrow">Knowledge library</div>
        <h1 className="mt-3 text-4xl font-black tracking-tight text-slate-950 sm:text-5xl">Explore what you want to learn.</h1>
        <p className="mt-4 max-w-2xl leading-7 text-slate-500">Start with a field of knowledge, explore its departments, and follow connections across disciplines. The directory is being built as an open academic map.</p>
        <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700"><Globe2 size={14} /> Open directory · {faculties.length} published fields</div>

        {error ? (
          <div role="alert" className="mt-10 rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm leading-6 text-amber-900">
            The knowledge directory is temporarily unavailable. Please try again later.
          </div>
        ) : faculties.length > 0 ? (
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {faculties.map((faculty) => (
              <Link key={faculty.id} href={`/faculties/${faculty.slug}`} className="group rounded-2xl border border-slate-200 bg-white p-6 transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl hover:shadow-blue-50">
                <div className="flex items-start justify-between gap-3">
                  <div className="grid h-12 w-12 place-items-center rounded-2xl bg-blue-50 text-blue-600"><BookOpen size={21} /></div>
                  <ArrowRight size={18} className="text-slate-300 transition group-hover:translate-x-1 group-hover:text-blue-600" />
                </div>
                <h2 className="mt-5 text-lg font-extrabold text-slate-900">{faculty.name}</h2>
                <p className="mt-2 min-h-12 text-sm leading-6 text-slate-500">{faculty.description || "Explore this field and its connected areas of study."}</p>
                <p className="mt-5 border-t border-slate-100 pt-4 text-xs font-bold text-blue-600">Explore field</p>
              </Link>
            ))}
          </div>
        ) : (
          <div className="mt-10 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
            <BookOpen size={25} className="mx-auto text-slate-300" />
            <h2 className="mt-4 font-bold text-slate-800">The directory is taking shape</h2>
            <p className="mt-2 text-sm text-slate-500">Published academic fields will appear here as they become available.</p>
          </div>
        )}

        <div className="mt-14 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
          <p className="text-xs font-bold uppercase tracking-widest text-blue-600">An open knowledge project</p>
          <h2 className="mt-3 text-xl font-extrabold text-slate-900">Knowledge should be open to questions.</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">Our directory will connect structured courses with reviewed resources and community contributions. Published knowledge will include clear sources, review status, and a record of meaningful updates.</p>
        </div>
      </section>
    </main>
  );
}
