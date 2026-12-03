import Link from "next/link";
import { ArrowLeft, ArrowRight, BookOpen, BookOpenCheck, Compass, Globe2, Route } from "lucide-react";
import { createClient } from "@/lib/supabase/server";

export const metadata = {
  title: "Explore Knowledge — OPEN EDUCATION",
  description: "Explore freely, strengthen your foundations, or follow a guided learning path.",
};

type Faculty = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
};

const learningModes = [
  {
    title: "Explore freely",
    label: "Open Learning",
    description: "Choose any subject or question that interests you. Move between topics without committing to a destination.",
    href: "#academic-fields",
    action: "Browse knowledge",
    icon: Compass,
  },
  {
    title: "Build your foundations",
    label: "Foundation Learning",
    description: "Refresh essential ideas across different subjects, starting from the basics and moving at your own pace.",
    href: "/courses",
    action: "See course previews",
    icon: BookOpenCheck,
  },
  {
    title: "Follow a guided path",
    label: "Guided Learning",
    description: "Work through a structured sequence with prerequisites, milestones, and a clear progression.",
    href: "/courses",
    action: "Explore guided courses",
    icon: Route,
  },
  {
    title: "Try a sample lesson",
    label: "Interactive Demo",
    description: "Experience a real lesson flow: read an explanation, work through an example, answer a checkpoint, and see your progress.",
    href: "/try-learning",
    action: "Start a free demo",
    icon: BookOpenCheck,
  },
];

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
        <p className="mt-4 max-w-2xl leading-7 text-slate-500">You do not need to choose a career, specialization, or final destination to begin. Learn for a goal, strengthen your foundations, or simply follow your curiosity.</p>
        <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700"><Globe2 size={14} /> Open directory · {faculties.length} published fields</div>

        <div className="mt-12">
          <div className="eyebrow">Choose how you want to learn</div>
          <h2 className="mt-3 text-2xl font-black tracking-tight text-slate-950 sm:text-3xl">There is more than one way forward.</h2>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-500">These are flexible ways to use the platform, not permanent choices. You can switch between them whenever your interests or goals change.</p>
          <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {learningModes.map((mode) => {
              const Icon = mode.icon;
              return (
                <article key={mode.label} className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl hover:shadow-blue-50">
                  <div className="grid h-12 w-12 place-items-center rounded-2xl bg-blue-50 text-blue-600"><Icon size={22} /></div>
                  <p className="mt-5 text-xs font-bold uppercase tracking-wider text-blue-600">{mode.label}</p>
                  <h3 className="mt-2 text-xl font-extrabold text-slate-900">{mode.title}</h3>
                  <p className="mt-3 flex-1 text-sm leading-6 text-slate-500">{mode.description}</p>
                  <Link href={mode.href} className="mt-6 inline-flex items-center text-sm font-bold text-blue-600 hover:text-blue-700">{mode.action}<ArrowRight className="ml-2" size={15} /></Link>
                </article>
              );
            })}
          </div>
        </div>

        <div id="academic-fields" className="mt-16 scroll-mt-8">
          <div className="eyebrow">Knowledge directory</div>
          <h2 className="mt-3 text-2xl font-black tracking-tight text-slate-950 sm:text-3xl">Start with a subject that interests you.</h2>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-500">Explore academic fields and their connected areas. You can move across disciplines without enrolling in a fixed learning path.</p>
        </div>

        {error ? (
          <div role="alert" className="mt-8 rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm leading-6 text-amber-900">
            The knowledge directory is temporarily unavailable. Please try again later.
          </div>
        ) : faculties.length > 0 ? (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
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
          <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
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
