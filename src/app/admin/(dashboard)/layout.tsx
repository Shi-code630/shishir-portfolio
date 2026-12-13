import { AdminNav } from "@/components/admin/admin-nav";
import { requireAdmin } from "@/lib/auth-guard";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireAdmin();

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-950 md:grid md:grid-cols-[14rem_1fr]">
      <AdminNav />
      <main className="p-6 md:p-10">{children}</main>
    </div>
  );
}
