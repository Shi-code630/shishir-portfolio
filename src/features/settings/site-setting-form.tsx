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
import type { SiteSetting } from "@prisma/client";
import { AdminField } from "@/components/admin/admin-field";
import { initialActionState } from "@/features/shared/action-state";
import { useActionToast } from "@/lib/hooks/use-action-toast";
import { upsertSiteSetting } from "./actions";
import {
  parseSiteSettingFormData,
  siteSettingSchema,
} from "./schema";

export function SiteSettingForm({ setting }: { setting?: SiteSetting }) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [state, formAction, pending] = useActionState(
    upsertSiteSetting,
    initialActionState,
  );
  const [clientError, setClientError] = useState("");
  useActionToast(state);

  useEffect(() => {
    if (!state.ok) {
      return;
    }

    formRef.current?.reset();
    router.push("/admin/settings");
    router.refresh();
  }, [router, state.ok]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setClientError("");
    const formData = new FormData(event.currentTarget);
    const parsed = siteSettingSchema.safeParse(
      parseSiteSettingFormData(formData),
    );

    if (!parsed.success) {
      setClientError(parsed.error.issues[0]?.message ?? "Check setting details");
      return;
    }

    startTransition(() => formAction(formData));
  }

  const defaultValue = setting
    ? JSON.stringify(setting.value, null, 2)
    : "";

  return (
    <form
      key={setting?.key ?? "new"}
      ref={formRef}
      className="grid gap-5 rounded-2xl border border-zinc-200 bg-white p-6"
      onSubmit={handleSubmit}
      noValidate
    >
      <AdminField
        label="Key"
        name="key"
        defaultValue={setting?.key}
        required={!setting}
        readOnly={Boolean(setting)}
      />
      <AdminField
        label="Value (plain text or JSON)"
        name="value"
        defaultValue={defaultValue}
        textarea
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
          {pending ? "Saving…" : setting ? "Update setting" : "Create setting"}
        </button>
        {setting ? (
          <Link
            href="/admin/settings"
            className="rounded-lg border border-zinc-300 px-4 py-3 text-sm text-zinc-700 hover:bg-zinc-50"
          >
            Cancel edit
          </Link>
        ) : null}
      </div>
    </form>
  );
}
