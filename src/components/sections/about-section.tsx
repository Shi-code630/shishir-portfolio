import { Eyebrow } from "@/components/ui/eyebrow";
import { Reveal } from "@/components/ui/reveal";

export function AboutSection({
  settings,
}: {
  settings: Record<string, string>;
}) {
  const eyebrow = settings.aboutEyebrow || "About Shishir";
  const title = settings.aboutTitle;
  const body = settings.aboutBody;

  if (!title && !body) {
    return (
      <section className="lumora-section" id="about">
        <p className="empty-state">About content is not configured.</p>
      </section>
    );
  }

  return (
    <section className="lumora-section about-section" id="about">
      <Reveal>
        <Eyebrow>{eyebrow}</Eyebrow>
        <h2>{title}</h2>
        <p>{body}</p>
      </Reveal>
    </section>
  );
}
