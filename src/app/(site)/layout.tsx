import type { Metadata } from "next";
import { getSiteSettings } from "@/features/settings/queries";
import { createSettingsMap } from "@/lib/site-settings";
import { readPublicQuery } from "@/lib/public-query";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const siteSettings = await readPublicQuery(
    "metadata settings",
    getSiteSettings,
    [],
  );
  const settings = createSettingsMap(siteSettings);

  return {
    title:
      settings.siteTitle ||
      "Shishir Kumar Chaudhary — Full-Stack Developer & Designer",
    description:
      settings.siteDescription ||
      "Portfolio of Shishir Kumar Chaudhary — Next.js, Tailwind CSS, JavaScript, and secure web engineering.",
    openGraph: {
      title:
        settings.siteTitle ||
        "Shishir Kumar Chaudhary — Full-Stack Developer & Designer",
      description:
        settings.siteDescription ||
        "Portfolio of Shishir Kumar Chaudhary — Next.js, Tailwind CSS, JavaScript, and secure web engineering.",
      type: "website",
    },
  };
}

export default function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
