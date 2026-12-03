"use server";

import { z } from "zod";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type AuthState = {
  error?: string;
  success?: string;
};

const loginSchema = z.object({
  email: z.string().trim().email().max(254),
  password: z.string().min(1).max(128),
});

const signupSchema = z.object({
  displayName: z.string().trim().min(2).max(60),
  email: z.string().trim().email().max(254),
  password: z.string().min(10).max(128),
});

function getString(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

export async function login(_previousState: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = loginSchema.safeParse({
    email: getString(formData, "email"),
    password: getString(formData, "password"),
  });

  if (!parsed.success) {
    return { error: "Enter a valid email address and your password." };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);

  if (error) {
    return { error: "We couldn't sign you in. Check your email and password, then try again." };
  }

  redirect("/dashboard");
}

export async function signup(_previousState: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = signupSchema.safeParse({
    displayName: getString(formData, "displayName"),
    email: getString(formData, "email"),
    password: getString(formData, "password"),
  });

  if (!parsed.success) {
    return { error: "Use a valid email, a name of 2–60 characters, and a password with at least 10 characters." };
  }

  const supabase = await createClient();
  const headerStore = await headers();
  const origin = process.env.NEXT_PUBLIC_SITE_URL
    ?? headerStore.get("origin")
    ?? (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000");

  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: { display_name: parsed.data.displayName },
      emailRedirectTo: `${origin}/auth/callback?next=/dashboard`,
    },
  });

  if (error) {
    return { error: "We couldn't create your account. Check the details or try signing in if you already registered." };
  }

  if (data.session) {
    redirect("/dashboard");
  }

  return { success: "Your account has been created. Check your email for a confirmation link before signing in." };
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}
