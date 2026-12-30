import { redirect } from "next/navigation";
import { io } from "next/cache";
import { Suspense } from "react";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getAuthenticatedUser } from "@/lib/supabase/server";
import { KitchenLoader } from "@/components/kitchen-loader";
import { loginDestination } from "@/lib/login-destination";
import { AccountForm } from "./account-form";

export const metadata = { title: "Sign in | FridgeQuest" };

async function Account({ searchParams }: PageProps<"/login">) {
  // Auth cookies and the Supabase session clock are request-time work.
  await io();
  if (!isSupabaseConfigured()) {
    return (
      <>
        <h1 className="text-2xl font-bold">Sign-in unavailable</h1>
        <p className="mt-2">
          Accounts aren’t set up here. You can explore the kitchen, but you
          can’t save pantry items.
        </p>
      </>
    );
  }

  const params = await searchParams;
  const destination = loginDestination(params.next);
  if (await getAuthenticatedUser()) redirect(destination);

  return (
    <>
      {params.confirmation === "failed" && (
        <p role="alert" className="mb-3">
          That link didn’t sign you in. Try your password or open the latest
          link in the browser you used to sign up.
        </p>
      )}
      <AccountForm destination={destination} />
    </>
  );
}

export default function LoginPage(props: PageProps<"/login">) {
  return (
    <section className="mx-auto w-full max-w-md rounded-2xl border-4 border-border bg-card p-5 shadow-[4px_4px_0_var(--border)] sm:p-7">
      <svg
        aria-hidden="true"
        viewBox="0 0 20 10"
        className="mb-4 w-20"
        shapeRendering="crispEdges"
      >
        <path
          fill="currentColor"
          d="M2 0h6v1h1v1h1v1h9v1h1v5h-4V7h-1v2h-4V7h-1v1H9v1H8v1H2V9H1V8H0V2h1V1h1z"
        />
        <path
          fill="#ffcc63"
          d="M2 2h1V1h4v1h1v1h1v1h10v4h-2V6h-3v2h-2V6H9v1H8v1H7v1H3V8H2V7H1V3h1z"
        />
        <path fill="currentColor" d="M3 3h3v4H3z" />
        <path fill="var(--card)" d="M4 4h1v2H4zM10 4h8v1h-8z" />
      </svg>
      <Suspense fallback={<KitchenLoader label="Checking your account…" />}>
        <Account {...props} />
      </Suspense>
    </section>
  );
}
