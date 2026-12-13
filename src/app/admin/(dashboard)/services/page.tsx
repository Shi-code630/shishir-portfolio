import { AdminEntityList } from "@/components/admin/admin-entity-list";
import { ServiceForm } from "@/features/services/service-form";
import {
  deleteService,
  moveService,
  toggleServicePublished,
} from "@/features/services/actions";
import {
  getAllServices,
  getServiceById,
} from "@/features/services/queries";

export const dynamic = "force-dynamic";

export default async function ServicesPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>;
}) {
  const { id } = await searchParams;
  const [services, service] = await Promise.all([
    getAllServices(),
    id ? getServiceById(id) : Promise.resolve(null),
  ]);

  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="mb-8 text-3xl font-semibold">
        {service ? "Edit service" : "Services"}
      </h1>
      <ServiceForm service={service ?? undefined} />
      <section className="mt-10">
        <h2 className="mb-4 text-xl font-semibold">All services</h2>
        <AdminEntityList
          items={services.map((item) => ({
            id: item.id,
            title: item.title,
            subtitle: `Order ${item.order}`,
            status: item.published ? "Published" : "Draft",
          }))}
          editHref={(itemId) => `/admin/services?id=${itemId}`}
          deleteAction={deleteService}
          toggleAction={toggleServicePublished}
          moveAction={moveService}
          emptyMessage="No services yet."
        />
      </section>
    </div>
  );
}
