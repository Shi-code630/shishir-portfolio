import type { ContactRequest } from "@prisma/client";
import { ContactRequestRow } from "./contact-request-row";

export function ContactRequestList({
  requests,
}: {
  requests: ContactRequest[];
}) {
  if (requests.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-zinc-300 p-8 text-center text-zinc-500">
        The inbox is empty.
      </p>
    );
  }

  return (
    <div className="grid gap-4">
      {requests.map((request) => (
        <ContactRequestRow key={request.id} request={request} />
      ))}
    </div>
  );
}
