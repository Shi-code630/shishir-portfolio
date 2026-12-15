"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { sanitizeMailto, sanitizeTel } from "@/lib/security";

type NavMenuProps = {
  open: boolean;
  onClose: () => void;
  onRequest: () => void;
  email: string;
  phone: string;
};

const links = [
  { href: "#work", label: "Work" },
  { href: "#services", label: "Services" },
  { href: "#about", label: "About" },
  { href: "#stats", label: "Impact" },
] as const;

export function NavMenu({
  open,
  onClose,
  onRequest,
  email,
  phone,
}: NavMenuProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const mailtoHref = sanitizeMailto(email);
  const telHref = sanitizeTel(phone);

  useEffect(() => {
    const el = containerRef.current;
    if (el) {
      if (open) {
        el.removeAttribute("inert");
      } else {
        el.setAttribute("inert", "");
      }
    }

    if (!open) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose, open]);

  return (
    <div
      ref={containerRef}
      className={`nav-menu ${open ? "nav-menu-open" : ""}`}
      aria-hidden={!open}
      data-lenis-prevent
    >
      <button
        ref={closeButtonRef}
        type="button"
        className="nav-menu-close"
        onClick={onClose}
        aria-label="Close navigation"
      >
        Close
      </button>
      <nav aria-label="Main navigation" className="nav-menu-links">
        {links.map((link, index) => (
          <a
            key={link.href}
            href={link.href}
            onClick={onClose}
            style={
              {
                "--stagger-delay": `${index * 65 + 120}ms`,
              } as CSSProperties
            }
          >
            {link.label}
          </a>
        ))}
        <button
          type="button"
          style={
            {
              "--stagger-delay": `${links.length * 65 + 120}ms`,
            } as CSSProperties
          }
          onClick={() => {
            onClose();
            onRequest();
          }}
        >
          Start a project
        </button>
      </nav>
      <div className="nav-menu-meta">
        {mailtoHref ? <a href={mailtoHref}>{email}</a> : null}
        {telHref ? <a href={telHref}>{phone}</a> : null}
      </div>
    </div>
  );
}
