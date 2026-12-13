"use client";

import { useCallback, useState } from "react";
import type {
  HeroSlide,
  Partner,
  Project,
  Service,
  Stat,
} from "@prisma/client";
import { NavMenu } from "@/components/overlays/nav-menu";
import { PageLoader } from "@/components/overlays/page-loader";
import { RequestModal } from "@/components/overlays/request-modal";
import { ScrollProgress } from "@/components/ui/scroll-progress";
import { AboutSection } from "./about-section";
import { FooterSection } from "./footer-section";
import { HeroSection } from "./hero-section";
import { LenisProvider } from "./lenis-provider";
import { PartnersSection } from "./partners-section";
import { PortfolioSection } from "./portfolio-section";
import { ServicesSection } from "./services-section";
import { StatsSection } from "./stats-section";

type LumoraPageProps = {
  projects: Project[];
  services: Service[];
  stats: Stat[];
  partners: Partner[];
  heroSlides: HeroSlide[];
  settings: Record<string, string>;
};

export function LumoraPage({
  projects,
  services,
  stats,
  partners,
  heroSlides,
  settings,
}: LumoraPageProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [requestOpen, setRequestOpen] = useState(false);
  const [loaderDone, setLoaderDone] = useState(false);

  const brandName = settings.brandName || "SHISHIR";
  const handleLoaderComplete = useCallback(() => setLoaderDone(true), []);

  return (
    <LenisProvider>
      <ScrollProgress />
      <PageLoader brandName={brandName} onComplete={handleLoaderComplete} />
      <header className="lumora-header">
        <a href="#top" className="lumora-logo">
          {brandName}
        </a>
        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          aria-label="Open navigation"
        >
          Menu
        </button>
      </header>
      <NavMenu
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        onRequest={() => setRequestOpen(true)}
        email={settings.contactEmail || ""}
        phone={settings.phone || ""}
      />
      <main>
        <HeroSection
          slides={heroSlides}
          settings={settings}
          onRequest={() => setRequestOpen(true)}
          loaderDone={loaderDone}
        />
        <AboutSection settings={settings} />
        <PortfolioSection
          projects={projects}
          settings={settings}
          onRequest={() => setRequestOpen(true)}
        />
        <ServicesSection services={services} settings={settings} />
        <StatsSection stats={stats} settings={settings} />
        <PartnersSection partners={partners} settings={settings} />
      </main>
      <FooterSection
        settings={settings}
        onRequest={() => setRequestOpen(true)}
      />
      <RequestModal
        open={requestOpen}
        onClose={() => setRequestOpen(false)}
        settings={settings}
      />
    </LenisProvider>
  );
}
