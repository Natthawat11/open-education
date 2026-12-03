import Link from "next/link";
import { ArrowLeft, ArrowRight, BookOpen, Search } from "lucide-react";

const subjects = ["Mathematics", "Physics", "Computer Science", "Engineering", "Chemistry", "Biology", "Languages", "History"];

export default function ExplorePage() {
  return <main className="min-h-screen bg-slate-50">
    <header className="border-b border-slate-200 bg-white"><div className="container flex h-18 items-center justify-between py-5"><Link href="/" className="text-sm font-bold text-blue-600"><ArrowLeft className="mr-2 inline" size={15}/> Back home</Link><span className="font-black tracking-tight">OPEN EDUCATION</span></div></header>
    <section className="container py-16">
      <div className="eyebrow">Knowledge library</div><h1 className="mt-3 text-4xl font-black tracking-tight text-slate-950">Explore what you want to learn.</h1>
      <p className="mt-4 max-w-2xl leading-7 text-slate-500">Browse subjects and discover learning resources. This catalogue is an initial preview; course content will grow as the platform develops.</p>
      <div className="mt-8 flex max-w-xl items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-400"><Search size={18}/><span className="text-sm">Search subjects — coming soon</span></div>
      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{subjects.map((s,i)=><div key={s} className="rounded-2xl border border-slate-200 bg-white p-6"><div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600"><BookOpen size={19}/></div><h2 className="mt-5 font-bold text-slate-900">{s}</h2><p className="mt-2 text-xs leading-5 text-slate-500">Subject collection · In development</p><div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-400"><span>Coming soon</span><ArrowRight size={15}/></div></div>)}</div>
    </section>
  </main>;
}
