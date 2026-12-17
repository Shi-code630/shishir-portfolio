import { Suspense } from "react";
import { redirect } from "next/navigation";
import { LoginForm } from "@/features/auth/login-form";
import { auth } from "@/lib/auth";
import { getVerifiedAdmin } from "@/lib/auth-guard";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  const session = await auth();

  if (session?.user?.id) {
    if (session.user.role === "ADMIN") {
      const admin = await getVerifiedAdmin();

      if (admin) {
        redirect("/admin");
      }
    } else {
      redirect("/");
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-6 py-12 text-slate-100">
      <section className="flex w-full max-w-lg flex-col items-center gap-8 rounded-2xl border border-slate-700 bg-slate-900 p-8 shadow-2xl">
        <div className="text-center">
          <p className="text-sm uppercase tracking-[0.2em] text-slate-400">
            Shishir Admin
          </p>
          <h1 className="mt-2 text-3xl font-semibold text-white">
            Welcome back
          </h1>
        </div>
        <Suspense fallback={<div className="h-48 w-full animate-pulse rounded-lg bg-slate-800" />}>
          <LoginForm />
        </Suspense>
      </section>
    </main>
  );
}
