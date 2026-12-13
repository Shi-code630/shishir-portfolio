import Image from "next/image";
import type { Project } from "@prisma/client";
import { Pill } from "@/components/ui/pill";
import { Reveal } from "@/components/ui/reveal";

type ProjectCardProps = {
  project: Project;
  index: number;
  onSelect: (project: Project) => void;
};

export function ProjectCard({ project, index, onSelect }: ProjectCardProps) {
  return (
    <Reveal delay={(index % 3) * 90}>
      <article className="project-card">
        <button
          type="button"
          className="project-card-trigger"
          onClick={() => onSelect(project)}
          aria-label={`View ${project.name} details`}
        >
          <div className="project-card-image">
            {project.imageUrl ? (
              <Image
                src={project.imageUrl}
                alt={project.name}
                fill
                sizes="(max-width: 700px) 100vw, 50vw"
                unoptimized
              />
            ) : (
              <div className="project-card-placeholder" aria-hidden="true" />
            )}
            <span className="project-card-badge">Inspect ↗</span>
          </div>
          <div className="project-card-meta">
            <span>{project.category}</span>
            <span>{project.year}</span>
          </div>
          <h3>{project.name}</h3>
          <p>{project.description}</p>
          <div className="project-card-tags">
            {project.tags.map((tag) => (
              <Pill key={tag}>{tag}</Pill>
            ))}
          </div>
        </button>
      </article>
    </Reveal>
  );
}
