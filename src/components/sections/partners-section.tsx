import type { Partner } from "@prisma/client";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Reveal } from "@/components/ui/reveal";

export function PartnersSection({
  partners,
  settings,
}: {
  partners: Partner[];
  settings: Record<string, string>;
}) {
  if (partners.length === 0) {
    return null;
  }

  return (
    <section className="lumora-section partner-section" aria-label="Technologies and partners">
      <Reveal>
        <Eyebrow>{settings.partnersEyebrow || "Trusted by & Built with"}</Eyebrow>
        <div className="partner-list">
          {partners.map((partner) => (
            <span key={partner.id}>{partner.name}</span>
          ))}
        </div>
      </Reveal>
    </section>
  );
}
