import Link from "next/link";
import { AuthForm } from "@/components/auth/auth-form";

export const metadata = {
  title: "Sign in — OPEN EDUCATION",
  description: "Sign in to continue your learning journey.",
};

export default function LoginPage() {
  return (
    <main className="auth-shell">
      <div className="w-full max-w-md">
        <Link href="/" className="inline-flex items-center gap-3 text-sm font-black tracking-tight text-slate-900">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-blue-600 text-white">OE</span>
          OPEN <span className="text-blue-600">EDUCATION</span>
        </Link>
        <section className="mt-8 rounded-3xl border border-slate-200 bg-white p-7 shadow-xl shadow-slate-200/50 sm:p-9">
          <p className="eyebrow">Welcome back</p>
          <h1 className="mt-3 text-3xl font-black tracking-tight text-slate-950">Sign in to learn.</h1>
          <p className="mt-3 text-sm leading-6 text-slate-500">Continue exploring knowledge and keep your learning progress in one place.</p>
          <AuthForm mode="login" />
        </section>
        <p className="mt-6 text-center text-xs leading-5 text-slate-400">By continuing, you agree to use this platform respectfully and in accordance with its community and learning policies.</p>
      </div>
    </main>
  );
}
