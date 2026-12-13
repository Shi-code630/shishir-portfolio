import type { Project } from "@prisma/client";
import { ProjectRow } from "./project-row";

export function ProjectList({ projects }: { projects: Project[] }) {
  if (projects.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-zinc-300 p-8 text-center text-zinc-500">
        No projects yet. Create the first project above.
      </p>
    );
  }

  return (
    <div className="grid gap-3">
      {projects.map((project) => (
        <ProjectRow key={project.id} project={project} />
      ))}
    </div>
  );
}
