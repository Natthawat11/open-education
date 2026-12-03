import Link from "next/link";
import { ArrowLeft, Globe2 } from "lucide-react";
import SubjectExplorer from "./subject-explorer";

export default function ExplorePage() {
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
        <p className="mt-4 max-w-2xl leading-7 text-slate-500">Discover subject areas and the ideas within them. Search by discipline or topic, then follow your curiosity across fields of knowledge.</p>
        <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700"><Globe2 size={14} /> Open directory · Content is being developed</div>
        <SubjectExplorer />
        <div className="mt-14 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
          <p className="text-xs font-bold uppercase tracking-widest text-blue-600">An open knowledge project</p>
          <h2 className="mt-3 text-xl font-extrabold text-slate-900">Help shape what comes next.</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">Open Education is being built as a global learning platform. Structured courses, reviewed learning resources, community contributions, and AI-assisted teaching will be introduced in stages.</p>
        </div>
      </section>
    </main>
  );
}
