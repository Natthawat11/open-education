import Link from "next/link";
import { ArrowLeft, ArrowRight, BookOpen, Clock3 } from "lucide-react";
import { courses } from "@/lib/data/courses";

export const metadata = {
  title: "Courses — OPEN EDUCATION",
  description: "Explore structured, self-paced learning pathways on Open Education.",
};

export default function CoursesPage() {
  return (
    <main className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="container flex items-center justify-between py-5">
          <Link href="/" className="text-sm font-bold text-blue-600"><ArrowLeft className="mr-2 inline" size={15}/> Back home</Link>
          <Link href="/" className="font-black tracking-tight text-slate-900">OPEN <span className="text-blue-600">EDUCATION</span></Link>
        </div>
      </header>
      <section className="container py-16">
        <div className="eyebrow">Structured learning paths</div>
        <h1 className="mt-3 text-4xl font-black tracking-tight text-slate-950 sm:text-5xl">Courses built around understanding.</h1>
        <p className="mt-4 max-w-2xl leading-7 text-slate-500">Start with a guided sequence, move at your own pace, and build knowledge one idea at a time. These initial course outlines are open previews; lessons and assessments are being developed.</p>
        <div className="mt-10 grid gap-5 lg:grid-cols-3">
          {courses.map((course, index) => (
            <article key={course.slug} className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl hover:shadow-blue-50">
              <div className="flex items-center justify-between gap-3">
                <span className="rounded-full bg-blue-50 px-3 py-1.5 text-[11px] font-bold text-blue-700">{course.subject}</span>
                <span className="text-xs font-semibold text-slate-400">{course.level}</span>
              </div>
              <div className="mt-6 grid h-12 w-12 place-items-center rounded-2xl bg-slate-100 text-slate-700"><BookOpen size={21}/></div>
              <h2 className="mt-5 text-xl font-extrabold text-slate-900">{course.title}</h2>
              <p className="mt-3 flex-1 text-sm leading-6 text-slate-500">{course.description}</p>
              <div className="mt-6 flex items-center gap-2 border-t border-slate-100 pt-4 text-xs text-slate-400"><Clock3 size={14}/> {course.duration}<span className="ml-auto">{course.modules.length} modules</span></div>
              <Link href={`/courses/${course.slug}`} className="mt-5 inline-flex items-center justify-center rounded-full bg-blue-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-700">View course <ArrowRight className="ml-2" size={15}/></Link>
            </article>
          ))}
        </div>
        <p className="mt-8 text-center text-xs text-slate-400">Initial course outlines · Content will be reviewed and expanded before full release</p>
      </section>
    </main>
  );
}
