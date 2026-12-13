import { LumoraPage } from "@/components/sections/lumora-page";
import { getPublishedProjects } from "@/features/projects/queries";
import { getPublishedServices } from "@/features/services/queries";
import { getStats } from "@/features/stats/queries";
import { getPartners } from "@/features/partners/queries";
import { getActiveHeroSlides } from "@/features/hero/queries";
import { getSiteSettings } from "@/features/settings/queries";
import { createSettingsMap } from "@/lib/site-settings";
import { readPublicQuery } from "@/lib/public-query";

export const dynamic = "force-dynamic";

export default async function SitePage() {
  const [
    projects,
    services,
    stats,
    partners,
    heroSlides,
    siteSettings,
  ] = await Promise.all([
    readPublicQuery("projects", getPublishedProjects, []),
    readPublicQuery("services", getPublishedServices, []),
    readPublicQuery("stats", getStats, []),
    readPublicQuery("partners", getPartners, []),
    readPublicQuery("hero slides", getActiveHeroSlides, []),
    readPublicQuery("site settings", getSiteSettings, []),
  ]);

  return (
    <LumoraPage
      projects={projects}
      services={services}
      stats={stats}
      partners={partners}
      heroSlides={heroSlides}
      settings={createSettingsMap(siteSettings)}
    />
  );
}
