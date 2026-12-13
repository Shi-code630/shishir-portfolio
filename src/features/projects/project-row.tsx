import Link from "next/link";
import type { Project } from "@prisma/client";
import { DeleteConfirmButton } from "@/components/admin/delete-confirm-button";
import {
  deleteProject,
  moveProject,
  toggleProjectPublished,
} from "./actions";

export function ProjectRow({ project }: { project: Project }) {
  return (
    <article className="grid gap-4 rounded-xl border border-zinc-200 bg-white p-5 md:grid-cols-[1fr_auto]">
      <div>
        <div className="flex items-center gap-3">
          <h3 className="text-lg font-semibold">{project.name}</h3>
          <span
            className={`rounded-full px-2.5 py-1 text-xs ${
              project.published
                ? "bg-emerald-100 text-emerald-800"
                : "bg-zinc-100 text-zinc-600"
            }`}
          >
            {project.published ? "Published" : "Draft"}
          </span>
        </div>
        <p className="mt-2 text-sm text-zinc-600">
          {project.category} · {project.year} · Order {project.order}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Link
          href={`/admin/projects?id=${project.id}`}
          className="rounded-lg border border-zinc-300 px-3 py-2 text-sm hover:bg-zinc-50"
        >
          Edit
        </Link>
        <form action={toggleProjectPublished}>
          <input type="hidden" name="id" value={project.id} />
          <button
            type="submit"
            className="rounded-lg border border-zinc-300 px-3 py-2 text-sm hover:bg-zinc-50"
          >
            {project.published ? "Unpublish" : "Publish"}
          </button>
        </form>
        <form action={moveProject}>
          <input type="hidden" name="id" value={project.id} />
          <input type="hidden" name="direction" value="up" />
          <button
            type="submit"
            aria-label={`Move ${project.name} up`}
            className="rounded-lg border border-zinc-200 px-2.5 py-2 hover:bg-zinc-50"
          >
            ↑
          </button>
        </form>
        <form action={moveProject}>
          <input type="hidden" name="id" value={project.id} />
          <input type="hidden" name="direction" value="down" />
          <button
            type="submit"
            aria-label={`Move ${project.name} down`}
            className="rounded-lg border border-zinc-200 px-2.5 py-2 hover:bg-zinc-50"
          >
            ↓
          </button>
        </form>
        <form action={deleteProject}>
          <input type="hidden" name="id" value={project.id} />
          <DeleteConfirmButton />
        </form>
      </div>
    </article>
  );
}
