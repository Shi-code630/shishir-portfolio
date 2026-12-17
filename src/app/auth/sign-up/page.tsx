import { Suspense } from "react";
import { neonAuth } from "@/lib/neon-auth/server";
import { SignUpForm } from "./signup-form";

async function SessionStatus() {
  const { data: session } = await neonAuth.getSession();

  if (!session?.user) {
    return null;
  }

  return (
    <p className="text-sm text-emerald-300">
      Signed up as {session.user.name || session.user.email}
    </p>
  );
}

export default function SignUpPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-6 py-12 text-slate-100">
      <section className="flex w-full max-w-lg flex-col items-center gap-8 rounded-2xl border border-slate-700 bg-slate-900 p-8 shadow-2xl">
        <div className="text-center">
          <p className="text-sm uppercase tracking-[0.2em] text-slate-400">
            Neon Auth
          </p>
          <h1 className="mt-2 text-3xl font-semibold text-white">
            Create an account
          </h1>
        </div>
        <Suspense fallback={<p className="text-sm text-slate-400">Loading session…</p>}>
          <SessionStatus />
        </Suspense>
        <SignUpForm />
      </section>
    </main>
  );
}
