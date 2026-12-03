import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { logout } from "@/app/actions/auth";
import { ArrowRight, BookOpen, BrainCircuit, Compass, Globe2, GraduationCap, Layers3, Sparkles } from "lucide-react";

const areas = [
  { title: "Mathematics", detail: "Build foundations, explore ideas, and solve problems.", icon: "∑", count: "Foundations to advanced" },
  { title: "Physics", detail: "Understand the principles behind our universe.", icon: "⌁", count: "Theory and application" },
  { title: "Computer Science", detail: "Learn computation, software, and intelligent systems.", icon: "</>", count: "Concepts and practice" },
  { title: "Engineering", detail: "Turn scientific principles into useful solutions.", icon: "⌘", count: "Design and systems" },
];

const steps = [
  ["01", "Explore freely", "Start with any subject or question. You do not need a fixed goal or a chosen specialization."],
  ["02", "Choose how to learn", "Refresh foundations across subjects, follow a guided course, or move between topics at your own pace."],
  ["03", "Learn with support", "Ask questions, request explanations, and practise with tools that help you understand."],
];

export default async function Home() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const displayName = typeof user?.user_metadata?.display_name === "string"
    ? user.user_metadata.display_name
    : user?.email;

  return (
    <main className="overflow-hidden">
      <header className="border-b border-slate-100 bg-white/90">
        <div className="container flex h-[76px] items-center justify-between">
          <Link href="/" className="flex items-center gap-3" aria-label="Open Education home">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-blue-600 text-white"><GraduationCap size={23}/></span>
            <span className="text-[15px] font-black tracking-tight">OPEN <span className="text-blue-600">EDUCATION</span></span>
          </Link>
          <nav className="hidden items-center gap-8 md:flex" aria-label="Main navigation">
            <a className="nav-link" href="#explore">Explore</a><Link className="nav-link" href="/try-learning">Try a lesson</Link>
            <Link className="nav-link" href="/courses">Courses</Link><a className="nav-link" href="#how-it-works">How it works</a>
            <a className="nav-link" href="#about">About</a>
          </nav>
          <div className="flex items-center gap-2 sm:gap-3">
            {user ? (
              <>
                <span className="hidden max-w-[180px] truncate text-sm font-medium text-slate-500 sm:inline" title={user.email ?? undefined}>
                  {displayName ? `Hi, ${displayName}` : "Signed in"}
                </span>
                <Link href="/dashboard" className="rounded-full bg-blue-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700 sm:px-5">Dashboard <ArrowRight className="ml-1 inline" size={15}/></Link>
                <form action={logout}>
                  <button type="submit" className="rounded-full px-3 py-2.5 text-sm font-semibold text-slate-600 transition hover:text-blue-600">Sign out</button>
                </form>
              </>
            ) : (
              <>
                <Link href="/login" className="rounded-full px-3 py-2.5 text-sm font-semibold text-slate-600 transition hover:text-blue-600">Sign in</Link>
                <Link href="/register" className="rounded-full bg-blue-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700 sm:px-5">Join free <ArrowRight className="ml-1 inline" size={15}/></Link>
              </>
            )}
          </div>
        </div>
      </header>

      <section className="hero-grid relative">
        <div className="container grid min-h-[590px] items-center gap-12 py-20 lg:grid-cols-[1.08fr_.92fr]">
          <div className="relative z-10">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white px-4 py-2 text-xs font-bold text-blue-700 shadow-sm"><Sparkles size={14}/> A world of knowledge, open to everyone</div>
            <h1 className="max-w-[720px] text-5xl leading-[1.08] font-black tracking-[-.055em] text-slate-950 sm:text-6xl lg:text-[68px]">Learning has no <span className="text-blue-600">boundaries.</span></h1>
            <p className="mt-7 max-w-[570px] text-lg leading-8 text-slate-600">Explore freely, strengthen your foundations across subjects, or follow a guided path. You do not need a final destination to begin learning.</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link href="/explore" className="rounded-full bg-blue-600 px-7 py-4 text-sm font-bold text-white shadow-lg shadow-blue-200 transition hover:-translate-y-0.5 hover:bg-blue-700">Explore the platform <ArrowRight className="ml-2 inline" size={16}/></Link>
              <Link href="/try-learning" className="rounded-full border border-slate-200 bg-white px-7 py-4 text-sm font-bold text-slate-700 transition hover:border-blue-200">Try a sample lesson <ArrowRight className="ml-2 inline" size={16}/></Link>
            </div>
            <div className="mt-12 flex flex-wrap gap-x-7 gap-y-3 text-xs font-semibold text-slate-500">
              <span className="flex items-center gap-2"><Globe2 size={15} className="text-blue-600"/> Global by design</span>
              <span className="flex items-center gap-2"><BookOpen size={15} className="text-blue-600"/> Open knowledge</span>
              <span className="flex items-center gap-2"><BrainCircuit size={15} className="text-blue-600"/> AI-assisted learning</span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[480px]">
            <div className="absolute -inset-8 rounded-full bg-blue-100/70 blur-3xl"/>
            <div className="relative rounded-[28px] border border-white bg-white/90 p-5 shadow-2xl shadow-blue-100 backdrop-blur">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div><div className="text-xs font-bold text-slate-400">YOUR LEARNING SPACE</div><div className="mt-1 font-bold text-slate-900">A universe of ideas</div></div>
                <span className="rounded-full bg-green-50 px-3 py-1 text-[10px] font-bold text-green-700">OPEN ACCESS</span>
              </div>
              <div className="my-5 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 p-6 text-white">
                <div className="flex items-center justify-between"><span className="text-xs font-semibold text-blue-100">AI TUTOR</span><Sparkles size={18}/></div>
                <div className="mt-5 text-xl leading-snug font-bold">Understand the idea.<br/>Then make it your own.</div>
                <div className="mt-5 rounded-xl bg-white/15 p-3 text-sm leading-6 text-blue-50">“Can you explain this concept in a simpler way, and show me an example?”</div>
                <div className="mt-4 flex items-center gap-2 text-xs font-semibold"><span className="h-2 w-2 rounded-full bg-green-300"/> Ready to learn with you</div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-slate-100 p-4"><div className="text-2xl font-black text-slate-900">∞</div><div className="mt-1 text-xs font-semibold text-slate-500">Ways to explore</div></div>
                <div className="rounded-2xl border border-slate-100 p-4"><div className="text-2xl font-black text-slate-900">1</div><div className="mt-1 text-xs font-semibold text-slate-500">Curiosity to begin</div></div>
              </div>
            </div>
            <div className="absolute -right-5 top-20 hidden rounded-2xl border border-slate-100 bg-white p-3 shadow-lg sm:block"><Compass className="text-blue-600" size={22}/></div>
            <div className="absolute -bottom-5 -left-5 hidden rounded-2xl border border-slate-100 bg-white p-3 shadow-lg sm:block"><Layers3 className="text-indigo-600" size={22}/></div>
          </div>
        </div>
      </section>

      <section id="explore" className="container py-24">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div><div className="eyebrow">Explore the world of knowledge</div><h2 className="mt-3 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">Start with what interests you.</h2><p className="mt-3 max-w-xl text-slate-500">A growing library of subjects, connected by ideas and designed for discovery.</p></div>
          <Link href="/explore" className="text-sm font-bold text-blue-600 hover:text-blue-700">View all subjects <ArrowRight className="ml-1 inline" size={15}/></Link>
        </div>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {areas.map((area) => <Link href="/explore" key={area.title} className="soft-card group p-6 transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl hover:shadow-blue-50">
            <div className="grid h-12 w-12 place-items-center rounded-2xl bg-blue-50 text-lg font-black text-blue-700">{area.icon}</div>
            <h3 className="mt-6 text-lg font-extrabold text-slate-900">{area.title}</h3>
            <p className="mt-2 min-h-[48px] text-sm leading-6 text-slate-500">{area.detail}</p>
            <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs font-semibold text-slate-400"><span>{area.count}</span><ArrowRight size={15} className="text-blue-600 transition group-hover:translate-x-1"/></div>
          </Link>)}
        </div>
      </section>

      <section id="how-it-works" className="bg-slate-50 py-24">
        <div className="container">
          <div className="mx-auto max-w-2xl text-center"><div className="eyebrow">A different way to learn</div><h2 className="mt-3 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">Your curiosity sets the direction.</h2><p className="mt-4 leading-7 text-slate-500">Structure when you need it. Freedom when you want it. Support whenever you get stuck.</p></div>
          <div className="mt-14 grid gap-8 md:grid-cols-3">
            {steps.map(([number,title,detail]) => <div key={number} className="relative rounded-2xl bg-white p-7 shadow-sm"><div className="text-sm font-black tracking-widest text-blue-600">{number}</div><h3 className="mt-5 text-xl font-extrabold text-slate-900">{title}</h3><p className="mt-3 leading-7 text-slate-500">{detail}</p></div>)}
          </div>
        </div>
      </section>

      <section id="about" className="container py-24">
        <div className="overflow-hidden rounded-[28px] bg-slate-950 px-8 py-14 text-center text-white sm:px-16">
          <div className="eyebrow !text-blue-300">Knowledge without boundaries</div>
          <h2 className="mx-auto mt-4 max-w-2xl text-3xl leading-tight font-black tracking-tight sm:text-4xl">Education should expand what people can do.</h2>
          <p className="mx-auto mt-5 max-w-xl leading-7 text-slate-300">We are building an open platform where knowledge can be explored, shared, questioned, and understood by anyone.</p>
          <Link href="/explore" className="mt-8 inline-flex items-center rounded-full bg-white px-7 py-3.5 text-sm font-bold text-slate-950 transition hover:bg-blue-50">Explore Open Education <ArrowRight className="ml-2" size={16}/></Link>
        </div>
      </section>

      <footer className="border-t border-slate-100 py-8">
        <div className="container flex flex-col items-center justify-between gap-3 text-xs text-slate-400 sm:flex-row"><div className="font-black tracking-wide text-slate-600">OPEN EDUCATION</div><div>Knowledge Without Boundaries · Built for curious minds everywhere.</div><div>© {new Date().getFullYear()} Open Education</div></div>
      </footer>
    </main>
  );
}
