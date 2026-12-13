import { ContactRequestList } from "@/features/contact/contact-request-list";
import { getContactRequests } from "@/features/contact/queries";

export const dynamic = "force-dynamic";

export default async function InboxPage() {
  const requests = await getContactRequests();

  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="mb-8 text-3xl font-semibold">Inbox</h1>
      <ContactRequestList requests={requests} />
    </div>
  );
}
