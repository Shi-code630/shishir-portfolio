import { Eyebrow } from "@/components/ui/eyebrow";
import { Reveal } from "@/components/ui/reveal";
import { sanitizeMailto, sanitizeTel } from "@/lib/security";

export function FooterSection({
  settings,
  onRequest,
}: {
  settings: Record<string, string>;
  onRequest: () => void;
}) {
  const mailtoHref = sanitizeMailto(settings.contactEmail);
  const telHref = sanitizeTel(settings.phone);

  return (
    <footer className="lumora-section footer-section" id="contact">
      <Reveal>
        <Eyebrow>{settings.footerEyebrow || "Start a conversation"}</Eyebrow>
        <h2>{settings.footerTitle || "Let's build something remarkable."}</h2>
        <button type="button" className="footer-cta" onClick={onRequest}>
          {settings.footerCta || "Request a project"}
        </button>
      </Reveal>
      <div className="footer-meta">
        <span>{settings.footerText || "Shishir Kumar Chaudhary — 2026"}</span>
        <div className="footer-links">
          {settings.address ? <span>{settings.address}</span> : null}
          {telHref ? <a href={telHref}>{settings.phone}</a> : null}
          {mailtoHref ? (
            <a href={mailtoHref}>{settings.contactEmail}</a>
          ) : null}
        </div>
      </div>
    </footer>
  );
}
