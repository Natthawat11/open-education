import Link from "next/link";
import { redirect } from "next/navigation";
import { BookOpen, Compass, GraduationCap, Sparkles, Bookmark } from "lucide-react";
import { logout } from "@/app/actions/auth";
import { createClient } from "@/lib/supabase/server";

export const metadata = {
  title: "My learning — OPEN EDUCATION",
  description: "Your personal learning dashboard.",
};

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();

  if (error || !user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("display_name, locale")
    .eq("user_id", user.id)
    .maybeSingle();

  const displayName = profile?.display_name || user.email?.split("@")[0] || "Learner";

  return (
    <main className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="container flex h-18 items-center justify-between py-4">
          <Link href="/" className="text-sm font-black tracking-tight text-slate-900">OPEN <span className="text-blue-600">EDUCATION</span></Link>
          <form action={logout}><button className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:border-blue-200 hover:text-blue-700">Sign out</button></form>
        </div>
      </header>
      <section className="container py-12">
        <p className="eyebrow">Your learning space</p>
        <h1 className="mt-3 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">Welcome, {displayName}.</h1>
        <p className="mt-3 max-w-2xl text-slate-500">Your learning journey starts here. Explore a subject, choose a course, and build your own path through knowledge.</p>

        <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Link href="/explore" className="soft-card group p-6 transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg">
            <div className="grid h-12 w-12 place-items-center rounded-2xl bg-blue-50 text-blue-700"><Compass size={22}/></div>
            <h2 className="mt-5 font-extrabold text-slate-900">Explore knowledge</h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">Discover subjects and find something new to learn.</p>
            <span className="mt-5 inline-block text-sm font-bold text-blue-600">Explore subjects →</span>
          </Link>
          <Link href="/courses" className="soft-card group p-6 transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg">
            <div className="grid h-12 w-12 place-items-center rounded-2xl bg-indigo-50 text-indigo-700"><BookOpen size={22}/></div>
            <h2 className="mt-5 font-extrabold text-slate-900">Browse courses</h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">Follow a structured learning path at your own pace.</p>
            <span className="mt-5 inline-block text-sm font-bold text-blue-600">View courses →</span>
          </Link>
          <Link href="/dashboard/collections" className="soft-card group p-6 transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg">
            <div className="grid h-12 w-12 place-items-center rounded-2xl bg-emerald-50 text-emerald-700"><Bookmark size={22}/></div>
            <h2 className="mt-5 font-extrabold text-slate-900">Learning Collections</h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">Gather resources across subjects and organise your own learning library.</p>
            <span className="mt-5 inline-block text-sm font-bold text-blue-600">Manage collections →</span>
          </Link>
          <div className="soft-card p-6">
            <div className="grid h-12 w-12 place-items-center rounded-2xl bg-amber-50 text-amber-700"><Sparkles size={22}/></div>
            <h2 className="mt-5 font-extrabold text-slate-900">AI learning tutor</h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">Teacher and assistant modes are being prepared with source-grounded answers.</p>
            <span className="mt-5 inline-block text-xs font-bold text-slate-400">Coming in a future release</span>
          </div>
        </div>

        <div className="mt-8 rounded-2xl border border-blue-100 bg-blue-50/70 p-6">
          <div className="flex items-center gap-3"><GraduationCap className="text-blue-700" size={22}/><h2 className="font-bold text-slate-900">A note about your account</h2></div>
          <p className="mt-2 text-sm leading-6 text-slate-600">Your account is ready. Course enrolment and progress tracking will appear here once the learning workspace is connected to the course catalogue.</p>
          <p className="mt-3 text-xs text-slate-500">Signed in as {user.email}</p>
        </div>
      </section>
    </main>
  );
}
