"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  startTransition,
  useActionState,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import type { Project } from "@prisma/client";
import { ImageUploadField } from "@/components/admin/image-upload-field";
import { initialActionState } from "@/features/shared/action-state";
import { useActionToast } from "@/lib/hooks/use-action-toast";
import { upsertProject } from "./actions";
import { parseProjectFormData, projectSchema } from "./schema";

type ProjectFormProps = {
  project?: Project;
};

export function ProjectForm({ project }: ProjectFormProps) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [state, formAction, pending] = useActionState(
    upsertProject,
    initialActionState,
  );
  const [clientError, setClientError] = useState("");
  useActionToast(state);

  useEffect(() => {
    if (!state.ok) {
      return;
    }

    formRef.current?.reset();
    router.push("/admin/projects");
    router.refresh();
  }, [router, state.ok]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setClientError("");

    const formData = new FormData(event.currentTarget);
    const parsed = projectSchema.safeParse(parseProjectFormData(formData));

    if (!parsed.success) {
      setClientError(
        parsed.error.issues[0]?.message ?? "Please check the project details.",
      );
      return;
    }

    startTransition(() => formAction(formData));
  }

  return (
    <form
      key={project?.id ?? "new"}
      ref={formRef}
      className="grid gap-5 rounded-2xl border border-zinc-200 bg-white p-6"
      onSubmit={handleSubmit}
      noValidate
    >
      <input type="hidden" name="id" value={project?.id ?? ""} />
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Name" name="name" defaultValue={project?.name} />
        <Field label="Slug" name="slug" defaultValue={project?.slug} />
        <Field
          label="Category"
          name="category"
          defaultValue={project?.category}
        />
        <Field
          label="Year"
          name="year"
          type="number"
          defaultValue={project?.year ?? new Date().getFullYear()}
        />
        <Field
          label="Order"
          name="order"
          type="number"
          defaultValue={project?.order ?? 0}
        />
      </div>
      <ImageUploadField
        name="imageUrl"
        label="Cover image"
        defaultValue={project?.imageUrl ?? ""}
      />
      <Field
        label="Description"
        name="description"
        defaultValue={project?.description}
        textarea
      />
      <Field
        label="Tags (comma-separated)"
        name="tags"
        defaultValue={project?.tags.join(", ") ?? ""}
      />
      <label className="flex items-center gap-3 text-sm font-medium">
        <input
          type="checkbox"
          name="published"
          defaultChecked={project?.published ?? false}
        />
        Published
      </label>
      {(clientError || (!state.ok && state.message)) && (
        <p role="alert" className="text-sm text-red-600">
          {clientError || state.message}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-zinc-950 px-5 py-3 text-sm font-medium text-white disabled:opacity-60"
        >
          {pending ? "Saving…" : project ? "Update project" : "Create project"}
        </button>
        {project ? (
          <Link
            href="/admin/projects"
            className="rounded-lg border border-zinc-300 px-4 py-3 text-sm text-zinc-700 hover:bg-zinc-50"
          >
            Cancel edit
          </Link>
        ) : null}
      </div>
    </form>
  );
}

type FieldProps = {
  label: string;
  name: string;
  defaultValue?: string | number;
  type?: string;
  textarea?: boolean;
};

function Field({
  label,
  name,
  defaultValue,
  type = "text",
  textarea = false,
}: FieldProps) {
  const inputProps = {
    id: name,
    name,
    defaultValue,
    required: true,
    className:
      "rounded-lg border border-zinc-300 px-4 py-3 text-zinc-950 outline-none focus:border-zinc-950",
  };

  return (
    <label className="flex flex-col gap-2 text-sm font-medium" htmlFor={name}>
      {label}
      {textarea ? (
        <textarea {...inputProps} rows={4} />
      ) : (
        <input {...inputProps} type={type} />
      )}
    </label>
  );
}
