"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import {
  confirmationDestinationCookie,
  confirmationPath,
  loginDestination,
} from "@/lib/login-destination";
import { createClient } from "@/lib/supabase/server";

type Feedback = { error: string } | { confirmation: true } | null;

const unavailable = "We couldn’t reach your account. Please try again.";

export async function authenticate(
  _previous: Feedback,
  form: FormData,
): Promise<Feedback> {
  const intent = form.get("intent");
  const email = form.get("email");
  const password = form.get("password");
  if (
    (intent !== "signup" && intent !== "login") ||
    typeof email !== "string" ||
    !email.trim() ||
    typeof password !== "string" ||
    !password
  ) {
    return { error: "Enter your email and password." };
  }

  const supabase = await createClient();
  if (!supabase) return { error: unavailable };

  const destination = loginDestination(form.get("next"));
  const credentials = { email: email.trim(), password };
  if (intent === "signup") {
    if (password.length < 8) {
      return { error: "Choose a password with at least 8 characters." };
    }
    const origin = (await headers()).get("origin");
    if (!origin || !URL.canParse(origin)) return { error: unavailable };

    const confirm = new URL(confirmationPath, origin);

    const { data, error } = await supabase.auth.signUp({
      ...credentials,
      options: { emailRedirectTo: confirm.href },
    });
    if (error) {
      return {
        error:
          error.code === "weak_password"
            ? "Try a stronger password with letters, numbers and symbols."
            : "Couldn’t create your account. Check your details or try signing in.",
      };
    }
    if (!data.session) {
      const store = await cookies();
      store.set(confirmationDestinationCookie, destination, {
        path: confirmationPath,
        maxAge: 60 * 60,
        httpOnly: true,
        sameSite: "lax",
        secure: confirm.protocol === "https:",
      });
      return { confirmation: true };
    }
  } else {
    const { error } = await supabase.auth.signInWithPassword(credentials);
    if (error) {
      return {
        error:
          error.code === "email_not_confirmed"
            ? "Confirm your email before signing in."
            : "Couldn’t sign in. Check your email and password and try again.",
      };
    }
  }

  redirect(destination);
}

export async function signOut() {
  const supabase = await createClient();
  if (!supabase) return unavailable;
  const { error } = await supabase.auth.signOut({ scope: "local" });
  if (error) return "Couldn’t sign out. Please try again.";
  redirect("/login");
}
