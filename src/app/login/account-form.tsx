"use client";

import { useActionState, useState } from "react";
import { authenticate, signOut } from "./actions";

const button =
  "pixel-frame min-h-12 w-full bg-[#ffad6b] px-4 py-2 font-bold disabled:opacity-70";
const input =
  "mt-1 min-h-12 w-full rounded-xl border-2 border-border bg-background px-3 font-normal focus:outline-3 focus:outline-offset-2 focus:outline-border";

export function AccountForm({ destination }: { destination: string }) {
  const [signup, setSignup] = useState(false);
  return (
    <CredentialsForm
      key={signup ? "signup" : "login"}
      signup={signup}
      destination={destination}
      switchMode={() => setSignup(!signup)}
    />
  );
}

function CredentialsForm({
  signup,
  destination,
  switchMode,
}: {
  signup: boolean;
  destination: string;
  switchMode: () => void;
}) {
  const [feedback, submit, pending] = useActionState(authenticate, null);

  if (feedback && "confirmation" in feedback) {
    return (
      <div role="status" className="space-y-3">
        <h1 className="text-2xl font-bold">Check your inbox</h1>
        <p>
          Open the confirmation link in this browser to finish signing up.
          Already have an account? Sign in with your password.
        </p>
        <button
          type="button"
          className="py-3 font-bold underline"
          onClick={switchMode}
        >
          Back to sign in
        </button>
      </div>
    );
  }

  return (
    <form action={submit} className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">
          {signup ? "Create an account" : "Sign in"}
        </h1>
      </div>
      <input type="hidden" name="next" value={destination} />
      <input type="hidden" name="intent" value={signup ? "signup" : "login"} />
      <label className="block font-semibold">
        Email
        <input
          className={input}
          type="email"
          name="email"
          autoComplete="email"
          required
        />
      </label>
      <label className="block font-semibold">
        Password
        {signup && <span className="font-normal"> (8+ characters)</span>}
        <input
          className={input}
          type="password"
          name="password"
          autoComplete={signup ? "new-password" : "current-password"}
          minLength={signup ? 8 : undefined}
          required
        />
      </label>
      {feedback && <p role="alert">{feedback.error}</p>}
      <button type="submit" className={button} disabled={pending}>
        {pending ? "One moment…" : signup ? "Create account" : "Sign in"}
      </button>
      <button
        type="button"
        className="min-h-11 w-full font-semibold underline underline-offset-4"
        onClick={switchMode}
        disabled={pending}
      >
        {signup ? "Back to sign in" : "Create an account"}
      </button>
    </form>
  );
}

export function SignOutForm() {
  const [error, submit, pending] = useActionState(signOut, null);
  return (
    <form action={submit} className="space-y-3">
      {error && <p role="alert">{error}</p>}
      <button className={button} type="submit" disabled={pending}>
        {pending ? "Signing out…" : "Sign out"}
      </button>
    </form>
  );
}
