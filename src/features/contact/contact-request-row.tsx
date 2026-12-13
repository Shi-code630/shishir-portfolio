import type { ContactRequest } from "@prisma/client";
import { DeleteConfirmButton } from "@/components/admin/delete-confirm-button";
import { sanitizeMailto } from "@/lib/security";
import { deleteContactRequest, updateContactStatus } from "./actions";

export function ContactRequestRow({
  request,
}: {
  request: ContactRequest;
}) {
  const mailtoHref = sanitizeMailto(request.email);

  return (
    <article className="rounded-xl border border-zinc-200 bg-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold">{request.name}</h2>
          {mailtoHref ? (
            <a className="text-sm text-zinc-600 underline" href={mailtoHref}>
              {request.email}
            </a>
          ) : (
            <span className="text-sm text-zinc-600">{request.email}</span>
          )}
        </div>
        <span
          className={`rounded-full px-3 py-1 text-xs font-medium ${
            request.status === "NEW"
              ? "bg-amber-100 text-amber-800"
              : request.status === "REPLIED"
                ? "bg-emerald-100 text-emerald-800"
                : "bg-zinc-100 text-zinc-700"
          }`}
        >
          {request.status}
        </span>
      </div>
      <p className="mt-5 whitespace-pre-wrap text-sm leading-6 text-zinc-700">
        {request.message}
      </p>
      <div className="mt-5 flex flex-wrap items-center gap-2">
        {request.status !== "READ" && request.status !== "REPLIED" ? (
          <form action={updateContactStatus}>
            <input type="hidden" name="id" value={request.id} />
            <input type="hidden" name="status" value="READ" />
            <button
              type="submit"
              className="rounded-lg border border-zinc-300 px-3 py-2 text-sm hover:bg-zinc-50"
            >
              Mark read
            </button>
          </form>
        ) : null}
        {request.status !== "REPLIED" ? (
          <form action={updateContactStatus}>
            <input type="hidden" name="id" value={request.id} />
            <input type="hidden" name="status" value="REPLIED" />
            <button
              type="submit"
              className="rounded-lg border border-zinc-300 px-3 py-2 text-sm hover:bg-zinc-50"
            >
              Mark replied
            </button>
          </form>
        ) : null}
        <form action={deleteContactRequest} className="ml-auto">
          <input type="hidden" name="id" value={request.id} />
          <DeleteConfirmButton />
        </form>
      </div>
    </article>
  );
}
