"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import type { Project } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Pill } from "@/components/ui/pill";
import { Reveal } from "@/components/ui/reveal";
import { ProjectCard } from "./project-card";

type PortfolioSectionProps = {
  projects: Project[];
  settings: Record<string, string>;
  onRequest: () => void;
};

export function PortfolioSection({
  projects,
  settings,
  onRequest,
}: PortfolioSectionProps) {
  const [activeCategory, setActiveCategory] = useState("All");
  const [selected, setSelected] = useState<Project | null>(null);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(projects.map((p) => p.category)));
    return ["All", ...unique];
  }, [projects]);

  const filtered = useMemo(() => {
    if (activeCategory === "All") {
      return projects;
    }
    return projects.filter((p) => p.category === activeCategory);
  }, [activeCategory, projects]);

  useEffect(() => {
    if (!selected) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setSelected(null);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selected]);

  if (projects.length === 0) {
    return (
      <section className="lumora-section" id="work">
        <p className="empty-state">No published projects yet.</p>
      </section>
    );
  }

  return (
    <section className="lumora-section" id="work">
      <div className="portfolio-header">
        <Reveal>
          <Eyebrow>{settings.workEyebrow || "Selected work"}</Eyebrow>
          <h2>{settings.workTitle || "Projects built with craft & precision."}</h2>
        </Reveal>
        {categories.length > 2 ? (
          <div className="portfolio-filters" role="tablist" aria-label="Filter projects">
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={activeCategory === category}
                className={`portfolio-filter-btn ${
                  activeCategory === category ? "is-active" : ""
                }`}
                onClick={() => setActiveCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      <div className="project-grid">
        {filtered.map((project, index) => (
          <ProjectCard
            key={project.id}
            project={project}
            index={index}
            onSelect={setSelected}
          />
        ))}
      </div>

      {selected ? (
        <div
          className="request-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
          data-lenis-prevent
        >
          <button
            type="button"
            className="request-modal-backdrop"
            onClick={() => setSelected(null)}
            aria-label="Close project details"
          />
          <article className="request-modal-panel project-modal-panel">
            <button
              type="button"
              className="request-modal-close"
              onClick={() => setSelected(null)}
              aria-label="Close project details"
            >
              Close
            </button>
            <div className="project-modal-image">
              {selected.imageUrl ? (
                <Image
                  src={selected.imageUrl}
                  alt={selected.name}
                  fill
                  sizes="(max-width: 700px) 100vw, 36rem"
                  unoptimized
                />
              ) : (
                <div className="project-card-placeholder" aria-hidden="true" />
              )}
            </div>
            <div className="project-card-meta">
              <span>{selected.category}</span>
              <span>{selected.year}</span>
            </div>
            <h2 id="project-modal-title">{selected.name}</h2>
            <p className="project-modal-body">{selected.description}</p>
            <div className="project-card-tags">
              {selected.tags.map((tag) => (
                <Pill key={tag}>{tag}</Pill>
              ))}
            </div>
            <div className="project-modal-actions">
              <Button
                type="button"
                onClick={() => {
                  setSelected(null);
                  onRequest();
                }}
              >
                Start a similar project
              </Button>
            </div>
          </article>
        </div>
      ) : null}
    </section>
  );
}
