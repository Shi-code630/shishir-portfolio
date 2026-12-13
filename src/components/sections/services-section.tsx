import type { Service } from "@prisma/client";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Reveal } from "@/components/ui/reveal";
import { ServiceCard } from "./service-card";

export function ServicesSection({
  services,
  settings,
}: {
  services: Service[];
  settings: Record<string, string>;
}) {
  if (services.length === 0) {
    return (
      <section className="lumora-section" id="services">
        <p className="empty-state">No published services yet.</p>
      </section>
    );
  }

  return (
    <section className="lumora-section" id="services">
      <Reveal>
        <Eyebrow>{settings.servicesEyebrow || "Capabilities"}</Eyebrow>
        <h2>{settings.servicesTitle || "From architecture to motion."}</h2>
      </Reveal>
      <div className="service-grid">
        {services.map((service, index) => (
          <ServiceCard key={service.id} service={service} index={index} />
        ))}
      </div>
    </section>
  );
}
