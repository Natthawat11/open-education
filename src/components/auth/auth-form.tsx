"use client";

import Link from "next/link";
import { useActionState } from "react";
import { login, signup, type AuthState } from "@/app/actions/auth";

const initialState: AuthState = {};

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const action = mode === "login" ? login : signup;
  const [state, formAction, pending] = useActionState(action, initialState);
  const isRegister = mode === "register";

  return (
    <form action={formAction} className="mt-8 space-y-5" noValidate>
      {isRegister && (
        <div>
          <label htmlFor="displayName" className="mb-2 block text-sm font-semibold text-slate-700">Your name</label>
          <input id="displayName" name="displayName" type="text" autoComplete="name" required minLength={2} maxLength={60}
            placeholder="How should we address you?"
            className="auth-input" />
        </div>
      )}
      <div>
        <label htmlFor="email" className="mb-2 block text-sm font-semibold text-slate-700">Email address</label>
        <input id="email" name="email" type="email" autoComplete="email" required maxLength={254}
          placeholder="you@example.com" className="auth-input" />
      </div>
      <div>
        <label htmlFor="password" className="mb-2 block text-sm font-semibold text-slate-700">Password</label>
        <input id="password" name="password" type="password" autoComplete={isRegister ? "new-password" : "current-password"}
          required minLength={isRegister ? 10 : 1} maxLength={128}
          placeholder={isRegister ? "At least 10 characters" : "Enter your password"} className="auth-input" />
        {isRegister && <p className="mt-2 text-xs text-slate-500">Use at least 10 characters. A longer, unique passphrase is recommended.</p>}
      </div>

      {state.error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{state.error}</p>}
      {state.success && <p role="status" className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm leading-6 text-green-800">{state.success}</p>}

      <button type="submit" disabled={pending}
        className="flex w-full items-center justify-center rounded-full bg-blue-600 px-6 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60">
        {pending ? "Please wait…" : isRegister ? "Create account" : "Sign in"}
      </button>

      <p className="text-center text-sm text-slate-500">
        {isRegister ? "Already have an account?" : "New to Open Education?"}{" "}
        <Link href={isRegister ? "/login" : "/register"} className="font-bold text-blue-600 hover:text-blue-700">
          {isRegister ? "Sign in" : "Create an account"}
        </Link>
      </p>
    </form>
  );
}
