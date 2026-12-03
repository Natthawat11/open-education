import Link from "next/link";
import { AuthForm } from "@/components/auth/auth-form";

export const metadata = {
  title: "Create account — OPEN EDUCATION",
  description: "Create a free account to save your learning progress.",
};

export default function RegisterPage() {
  return (
    <main className="auth-shell">
      <div className="w-full max-w-md">
        <Link href="/" className="inline-flex items-center gap-3 text-sm font-black tracking-tight text-slate-900">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-blue-600 text-white">OE</span>
          OPEN <span className="text-blue-600">EDUCATION</span>
        </Link>
        <section className="mt-8 rounded-3xl border border-slate-200 bg-white p-7 shadow-xl shadow-slate-200/50 sm:p-9">
          <p className="eyebrow">Free access to your learning space</p>
          <h1 className="mt-3 text-3xl font-black tracking-tight text-slate-950">Create your account.</h1>
          <p className="mt-3 text-sm leading-6 text-slate-500">Join Open Education to save courses, track progress, and use learning tools as they become available.</p>
          <AuthForm mode="register" />
        </section>
        <p className="mt-6 text-center text-xs leading-5 text-slate-400">Public learning resources remain accessible without an account.</p>
      </div>
    </main>
  );
}
