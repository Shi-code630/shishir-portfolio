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
import type { Service } from "@prisma/client";
import { AdminField } from "@/components/admin/admin-field";
import { initialActionState } from "@/features/shared/action-state";
import { useActionToast } from "@/lib/hooks/use-action-toast";
import { upsertService } from "./actions";
import { parseServiceFormData, serviceSchema } from "./schema";

export function ServiceForm({ service }: { service?: Service }) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [state, formAction, pending] = useActionState(
    upsertService,
    initialActionState,
  );
  const [clientError, setClientError] = useState("");
  useActionToast(state);

  useEffect(() => {
    if (!state.ok) {
      return;
    }

    formRef.current?.reset();
    router.push("/admin/services");
    router.refresh();
  }, [router, state.ok]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setClientError("");
    const formData = new FormData(event.currentTarget);
    const parsed = serviceSchema.safeParse(parseServiceFormData(formData));

    if (!parsed.success) {
      setClientError(parsed.error.issues[0]?.message ?? "Check service details");
      return;
    }

    startTransition(() => formAction(formData));
  }

  return (
    <form
      key={service?.id ?? "new"}
      ref={formRef}
      className="grid gap-5 rounded-2xl border border-zinc-200 bg-white p-6"
      onSubmit={handleSubmit}
      noValidate
    >
      <input type="hidden" name="id" value={service?.id ?? ""} />
      <AdminField label="Title" name="title" defaultValue={service?.title} />
      <AdminField
        label="Description"
        name="description"
        defaultValue={service?.description}
        textarea
      />
      <AdminField
        label="Order"
        name="order"
        type="number"
        defaultValue={service?.order ?? 0}
      />
      <label className="flex items-center gap-3 text-sm font-medium">
        <input
          type="checkbox"
          name="published"
          defaultChecked={service?.published ?? true}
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
          {pending ? "Saving…" : service ? "Update service" : "Create service"}
        </button>
        {service ? (
          <Link
            href="/admin/services"
            className="rounded-lg border border-zinc-300 px-4 py-3 text-sm text-zinc-700 hover:bg-zinc-50"
          >
            Cancel edit
          </Link>
        ) : null}
      </div>
    </form>
  );
}
