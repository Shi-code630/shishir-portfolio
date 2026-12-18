"use client";

import { ArrowRight } from "lucide-react";
import { useEffect, useState } from "react";

type DownloadCvProps = {
  className?: string;
};

const fileName = "CV.pdf";

export function DownloadCv({ className = "" }: DownloadCvProps) {
  const [available, setAvailable] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function checkAvailability() {
      try {
        const response = await fetch("/api/cv", {
          method: "HEAD",
          signal: controller.signal,
          cache: "no-store",
        });
        setAvailable(response.ok);
      } catch {
        // Ignore abort/network errors so the button stays hidden cleanly.
      }
    }

    checkAvailability();
    return () => controller.abort();
  }, []);

  if (!available) {
    return null;
  }

  return (
    <a
      href="/api/cv"
      download={fileName}
      aria-label="Download CV"
      className={`lumora-cv-btn group inline-flex items-center justify-center rounded-full border border-[#171717] bg-[#171717] px-5 py-3 text-sm font-[650] tracking-tight text-[var(--paper)] no-underline transition-[background-color,color,transform] duration-[240ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none hover:bg-[#E5FF00] hover:text-[#171717] group-hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#171717] ${className}`.trim()}
    >
      <span className="inline-flex items-center">
        <ArrowRight
          aria-hidden="true"
          className="mr-0 w-0 -translate-x-2 opacity-0 transition-all duration-300 ease-out motion-reduce:transition-none group-hover:mr-2 group-hover:w-4 group-hover:translate-x-0 group-hover:opacity-100"
        />
        <span className="text-[var(--paper)] transition-[color,transform] duration-[240ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none group-hover:text-[#171717] group-hover:translate-x-1">
          Download CV
        </span>
      </span>
    </a>
  );
}
