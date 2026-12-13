import { AdminEntityList } from "@/components/admin/admin-entity-list";
import { PartnerForm } from "@/features/partners/partner-form";
import { deletePartner, movePartner } from "@/features/partners/actions";
import {
  getAllPartners,
  getPartnerById,
} from "@/features/partners/queries";

export const dynamic = "force-dynamic";

export default async function PartnersPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>;
}) {
  const { id } = await searchParams;
  const [partners, partner] = await Promise.all([
    getAllPartners(),
    id ? getPartnerById(id) : Promise.resolve(null),
  ]);

  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="mb-8 text-3xl font-semibold">
        {partner ? "Edit partner" : "Partners"}
      </h1>
      <PartnerForm partner={partner ?? undefined} />
      <section className="mt-10">
        <h2 className="mb-4 text-xl font-semibold">All partners</h2>
        <AdminEntityList
          items={partners.map((item) => ({
            id: item.id,
            title: item.name,
            subtitle: `Order ${item.order}`,
          }))}
          editHref={(itemId) => `/admin/partners?id=${itemId}`}
          deleteAction={deletePartner}
          moveAction={movePartner}
          emptyMessage="No partners yet."
        />
      </section>
    </div>
  );
}
