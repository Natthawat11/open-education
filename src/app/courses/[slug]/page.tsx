import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2 } from "lucide-react";
import { courses, getCourse } from "@/lib/data/courses";

export function generateStaticParams() {
  return courses.map((course) => ({ slug: course.slug }));
}

export default async function CourseDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const course = getCourse(slug);
  if (!course) notFound();

  return (
    <main className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="container flex items-center justify-between py-5">
          <Link href="/courses" className="text-sm font-bold text-blue-600"><ArrowLeft className="mr-2 inline" size={15}/> All courses</Link>
          <Link href="/" className="font-black tracking-tight text-slate-900">OPEN <span className="text-blue-600">EDUCATION</span></Link>
        </div>
      </header>
      <section className="container max-w-4xl py-14">
        <div className="eyebrow">{course.subject} · {course.level}</div>
        <h1 className="mt-3 text-4xl font-black tracking-tight text-slate-950 sm:text-5xl">{course.title}</h1>
        <p className="mt-5 max-w-3xl text-lg leading-8 text-slate-600">{course.description}</p>
        <div className="mt-8 rounded-2xl border border-blue-100 bg-blue-50 p-6">
          <div className="flex items-center gap-2 font-bold text-blue-900"><CheckCircle2 size={18}/> What you will learn</div>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {course.outcomes.map((outcome) => <li key={outcome} className="flex gap-2 text-sm leading-6 text-blue-900"><span className="mt-1 text-blue-600">•</span>{outcome}</li>)}
          </ul>
        </div>
        <div className="mt-12 flex items-end justify-between gap-4"><div><div className="eyebrow">Course curriculum</div><h2 className="mt-2 text-2xl font-black text-slate-950">Learn step by step.</h2></div><span className="text-xs text-slate-400">{course.modules.length} modules</span></div>
        <div className="mt-6 space-y-4">
          {course.modules.map((module, index) => (
            <section key={module.title} className="rounded-2xl border border-slate-200 bg-white p-6">
              <div className="flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-xl bg-blue-50 text-xs font-black text-blue-700">{String(index + 1).padStart(2, "0")}</span><h3 className="font-extrabold text-slate-900">{module.title}</h3></div>
              <ol className="mt-5 space-y-3 border-l-2 border-slate-100 pl-5">
                {module.lessons.map((lesson) => <li key={lesson} className="text-sm leading-6 text-slate-600">{lesson}</li>)}
              </ol>
            </section>
          ))}
        </div>
        <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center">
          <BookOpen className="mx-auto text-slate-400" size={24}/>
          <h2 className="mt-3 font-bold text-slate-900">Lessons are being prepared</h2>
          <p className="mt-2 text-sm leading-6 text-slate-500">This curriculum preview shows the planned learning structure. Lesson content, practice activities, and progress tracking will be added in the next development phase.</p>
          <Link href="/explore" className="mt-5 inline-flex items-center text-sm font-bold text-blue-600 hover:text-blue-700">Explore more subjects <ArrowRight className="ml-2" size={15}/></Link>
        </div>
      </section>
    </main>
  );
}
