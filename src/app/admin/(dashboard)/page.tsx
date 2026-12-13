import Link from "next/link";
import { getAllHeroSlides } from "@/features/hero/queries";
import { getAllProjects } from "@/features/projects/queries";
import { getAllServices } from "@/features/services/queries";
import { getAllStats } from "@/features/stats/queries";
import { getAllPartners } from "@/features/partners/queries";
import { getContactRequests } from "@/features/contact/queries";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const [projects, services, stats, partners, slides, requests] =
    await Promise.all([
      getAllProjects(),
      getAllServices(),
      getAllStats(),
      getAllPartners(),
      getAllHeroSlides(),
      getContactRequests(),
    ]);

  const unreadRequests = requests.filter((item) => item.status === "NEW").length;
  const publishedProjects = projects.filter((item) => item.published).length;
  const activeSlides = slides.filter((item) => item.active).length;

  const cards = [
    {
      label: "Projects",
      value: `${publishedProjects} / ${projects.length}`,
      detail: "Published / Total",
      href: "/admin/projects",
    },
    {
      label: "Hero Slides",
      value: `${activeSlides} / ${slides.length}`,
      detail: "Active / Total",
      href: "/admin/hero",
    },
    {
      label: "Services",
      value: String(services.length),
      detail: "Configured capabilities",
      href: "/admin/services",
    },
    {
      label: "Stats & Partners",
      value: `${stats.length} · ${partners.length}`,
      detail: "Metrics · Partners",
      href: "/admin/stats",
    },
    {
      label: "Inbox",
      value: String(unreadRequests),
      detail: `${requests.length} total inquiries`,
      href: "/admin/inbox",
    },
    {
      label: "Site Settings",
      value: "Live",
      detail: "Brand, bio, contact & copy",
      href: "/admin/settings",
    },
  ];

  return (
    <div className="mx-auto max-w-5xl">
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm uppercase tracking-[0.2em] text-zinc-500">
            Dashboard
          </p>
          <h1 className="mt-2 text-3xl font-semibold">
            Portfolio Control Center
          </h1>
        </div>
        <Link
          href="/"
          className="rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-medium hover:bg-zinc-100"
        >
          View live portfolio →
        </Link>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => (
          <Link
            key={card.href}
            href={card.href}
            className="rounded-2xl border border-zinc-200 bg-white p-6 transition hover:border-zinc-950"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-zinc-500">
              {card.label}
            </p>
            <p className="mt-3 text-3xl font-semibold tracking-tight">
              {card.value}
            </p>
            <p className="mt-2 text-sm text-zinc-600">{card.detail}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
