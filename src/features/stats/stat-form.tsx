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
import type { Stat } from "@prisma/client";
import { AdminField } from "@/components/admin/admin-field";
import { initialActionState } from "@/features/shared/action-state";
import { useActionToast } from "@/lib/hooks/use-action-toast";
import { upsertStat } from "./actions";
import { parseStatFormData, statSchema } from "./schema";

export function StatForm({ stat }: { stat?: Stat }) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [state, formAction, pending] = useActionState(
    upsertStat,
    initialActionState,
  );
  const [clientError, setClientError] = useState("");
  useActionToast(state);

  useEffect(() => {
    if (!state.ok) {
      return;
    }

    formRef.current?.reset();
    router.push("/admin/stats");
    router.refresh();
  }, [router, state.ok]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setClientError("");
    const formData = new FormData(event.currentTarget);
    const parsed = statSchema.safeParse(parseStatFormData(formData));

    if (!parsed.success) {
      setClientError(parsed.error.issues[0]?.message ?? "Check stat details");
      return;
    }

    startTransition(() => formAction(formData));
  }

  return (
    <form
      key={stat?.id ?? "new"}
      ref={formRef}
      className="grid gap-5 rounded-2xl border border-zinc-200 bg-white p-6"
      onSubmit={handleSubmit}
      noValidate
    >
      <input type="hidden" name="id" value={stat?.id ?? ""} />
      <AdminField label="Label" name="label" defaultValue={stat?.label} />
      <AdminField
        label="Value"
        name="value"
        type="number"
        defaultValue={stat?.value}
      />
      <AdminField
        label="Suffix"
        name="suffix"
        defaultValue={stat?.suffix ?? ""}
        required={false}
      />
      <AdminField
        label="Order"
        name="order"
        type="number"
        defaultValue={stat?.order ?? 0}
      />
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
          {pending ? "Saving…" : stat ? "Update stat" : "Create stat"}
        </button>
        {stat ? (
          <Link
            href="/admin/stats"
            className="rounded-lg border border-zinc-300 px-4 py-3 text-sm text-zinc-700 hover:bg-zinc-50"
          >
            Cancel edit
          </Link>
        ) : null}
      </div>
    </form>
  );
}
