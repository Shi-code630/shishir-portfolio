import type { Service } from "@prisma/client";
import { Reveal } from "@/components/ui/reveal";

export function ServiceCard({
  service,
  index,
}: {
  service: Service;
  index: number;
}) {
  return (
    <Reveal delay={(index % 4) * 80}>
      <article className="service-card">
        <span>{String(index + 1).padStart(2, "0")}</span>
        <h3>{service.title}</h3>
        <p>{service.description}</p>
      </article>
    </Reveal>
  );
}
