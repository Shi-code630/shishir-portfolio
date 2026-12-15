import Link from "next/link";
import { signOut } from "@/lib/auth";

const links = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/projects", label: "Projects" },
  { href: "/admin/hero", label: "Hero" },
  { href: "/admin/services", label: "Services" },
  { href: "/admin/stats", label: "Stats" },
  { href: "/admin/partners", label: "Partners" },
  { href: "/admin/settings", label: "Settings" },
  { href: "/admin/inbox", label: "Inbox" },
  { href: "/admin/cv", label: "CV" },
] as const;

export function AdminNav() {
  return (
    <aside className="flex flex-col justify-between border-r border-zinc-200 bg-white p-6">
      <div>
        <Link href="/admin" className="text-lg font-semibold tracking-tight">
          Shishir Admin
        </Link>
        <p className="mt-1 text-xs text-zinc-500">Portfolio CMS</p>
        <nav aria-label="Admin navigation" className="mt-8 grid gap-1.5">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-lg px-3 py-2 text-sm font-medium text-zinc-700 transition hover:bg-zinc-100 hover:text-zinc-950"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
      <div className="mt-8 grid gap-3 border-t border-zinc-200 pt-5">
        <Link
          href="/"
          className="text-sm font-medium text-zinc-700 hover:text-zinc-950"
        >
          View live site →
        </Link>
        <form
          action={async () => {
            "use server";
            await signOut({ redirectTo: "/admin/login" });
          }}
        >
          <button
            type="submit"
            className="text-sm text-zinc-600 hover:text-red-600"
          >
            Sign out
          </button>
        </form>
      </div>
    </aside>
  );
}
