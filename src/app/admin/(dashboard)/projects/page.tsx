import { ProjectForm } from "@/features/projects/project-form";
import { ProjectList } from "@/features/projects/project-list";
import {
  getAllProjects,
  getProjectById,
} from "@/features/projects/queries";

export const dynamic = "force-dynamic";

type ProjectsPageProps = {
  searchParams: Promise<{ id?: string }>;
};

export default async function ProjectsPage({
  searchParams,
}: ProjectsPageProps) {
  const { id } = await searchParams;
  const [projects, project] = await Promise.all([
    getAllProjects(),
    id ? getProjectById(id) : Promise.resolve(null),
  ]);

  return (
    <div className="mx-auto max-w-5xl">
      <header className="mb-8">
        <p className="text-sm uppercase tracking-[0.2em] text-zinc-500">
          Content
        </p>
        <h1 className="mt-2 text-3xl font-semibold">
          {project ? "Edit project" : "Projects"}
        </h1>
      </header>
      <ProjectForm project={project ?? undefined} />
      <section className="mt-10">
        <h2 className="mb-4 text-xl font-semibold">All projects</h2>
        <ProjectList projects={projects} />
      </section>
    </div>
  );
}
