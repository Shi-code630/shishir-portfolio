"use client";

import {
  startTransition,
  useActionState,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { Button } from "@/components/ui/button";
import { createContactRequest } from "@/features/contact/actions";
import {
  contactSchema,
  parseContactFormData,
} from "@/features/contact/schema";
import { initialActionState } from "@/features/shared/action-state";
import { useActionToast } from "@/lib/hooks/use-action-toast";

type RequestModalProps = {
  open: boolean;
  onClose: () => void;
  settings: Record<string, string>;
};

export function RequestModal({
  open,
  onClose,
  settings,
}: RequestModalProps) {
  const [state, formAction, pending] = useActionState(
    createContactRequest,
    initialActionState,
  );
  const [clientError, setClientError] = useState("");
  const formRef = useRef<HTMLFormElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  useActionToast(state);

  useEffect(() => {
    if (state.ok) {
      formRef.current?.reset();
      onClose();
    }
  }, [onClose, state.ok]);

  useEffect(() => {
    if (!open) {
      setClientError("");
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose, open]);

  if (!open) {
    return null;
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setClientError("");
    const formData = new FormData(event.currentTarget);
    const parsed = contactSchema.safeParse(parseContactFormData(formData));

    if (!parsed.success) {
      setClientError(parsed.error.issues[0]?.message ?? "Check request details");
      return;
    }

    startTransition(() => formAction(formData));
  }

  return (
    <div
      className="request-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="request-title"
      data-lenis-prevent
    >
      <button
        type="button"
        className="request-modal-backdrop"
        onClick={onClose}
        aria-label="Close request form"
      />
      <section className="request-modal-panel" data-lenis-prevent>
        <button
          ref={closeButtonRef}
          type="button"
          className="request-modal-close"
          onClick={onClose}
          aria-label="Close request form"
        >
          Close
        </button>
        <p className="lumora-eyebrow">New project</p>
        <h2 id="request-title">
          {settings.requestTitle || "Tell me what you are building"}
        </h2>
        <p>
          {settings.requestDescription ||
            "Share the essentials and I will get back to you."}
        </p>
        <form ref={formRef} onSubmit={handleSubmit} noValidate>
          <div className="sr-only" aria-hidden="true">
            <label htmlFor="request-website">Website</label>
            <input
              id="request-website"
              name="website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
            />
          </div>
          <label htmlFor="request-name">Name</label>
          <input id="request-name" name="name" type="text" required />
          <label htmlFor="request-email">Email</label>
          <input id="request-email" name="email" type="email" required />
          <label htmlFor="request-message">Project details</label>
          <textarea id="request-message" name="message" rows={3} required />
          {(clientError || (!state.ok && state.message)) && (
            <p role="alert">{clientError || state.message}</p>
          )}
          <Button type="submit" disabled={pending}>
            {pending ? "Sending…" : "Send request"}
          </Button>
        </form>
      </section>
    </div>
  );
}
