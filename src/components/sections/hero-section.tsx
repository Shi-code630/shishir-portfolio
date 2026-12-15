"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { HeroSlide } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { DownloadCv } from "@/components/DownloadCv";
import { Eyebrow } from "@/components/ui/eyebrow";
import { useClock } from "@/lib/hooks/use-clock";
import { useLiquidReveal } from "@/lib/hooks/use-liquid-reveal";

type HeroSectionProps = {
  slides: HeroSlide[];
  settings: Record<string, string>;
  onRequest: () => void;
  loaderDone: boolean;
};

export function HeroSection({
  slides,
  settings,
  onRequest,
  loaderDone,
}: HeroSectionProps) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const now = useClock();
  const revealRef = useLiquidReveal<HTMLDivElement>(loaderDone);
  const visualRef = useRef<HTMLDivElement>(null);
  const remainingMsRef = useRef(6500);
  const startedAtRef = useRef(0);
  const prevIndexRef = useRef(index);

  useEffect(() => {
    if (prevIndexRef.current !== index) {
      prevIndexRef.current = index;
      remainingMsRef.current = 6500;
      startedAtRef.current = 0;
    }

    if (!loaderDone || slides.length < 2 || paused) {
      return;
    }

    startedAtRef.current = performance.now();
    const timer = window.setTimeout(() => {
      remainingMsRef.current = 6500;
      startedAtRef.current = 0;
      setIndex((current) => (current + 1) % slides.length);
    }, Math.max(0, remainingMsRef.current));

    return () => {
      window.clearTimeout(timer);
      if (startedAtRef.current > 0) {
        const elapsed = performance.now() - startedAtRef.current;
        remainingMsRef.current = Math.max(0, remainingMsRef.current - elapsed);
        startedAtRef.current = 0;
      }
    };
  }, [index, loaderDone, paused, slides.length]);

  useEffect(() => {
    if (index >= slides.length && slides.length > 0) {
      setIndex(0);
    }
  }, [index, slides.length]);

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (
      event.pointerType !== "mouse" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const visual = visualRef.current;
    if (!visual) {
      return;
    }

    const rect = visual.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    visual.style.setProperty("--parallax-x", `${(x * 14).toFixed(2)}px`);
    visual.style.setProperty("--parallax-y", `${(y * 14).toFixed(2)}px`);
  }

  function handlePointerLeave() {
    const visual = visualRef.current;
    if (!visual) {
      return;
    }
    visual.style.setProperty("--parallax-x", "0px");
    visual.style.setProperty("--parallax-y", "0px");
  }

  if (slides.length === 0) {
    return (
      <section className="lumora-section hero-empty" id="top">
        <div className="hero-copy">
          <Eyebrow>
            {settings.heroEyebrow || "Shishir Kumar Chaudhary"}
          </Eyebrow>
          <h1>
            {settings.heroTitle ||
              "Crafting fast, secure & expressive web products."}
          </h1>
          <p>
            {settings.heroDescription ||
              "Building full-stack Next.js applications, design systems, and fluid interactive interfaces."}
          </p>
          <div className="hero-actions">
            <Button type="button" onClick={onRequest}>
              {settings.heroCta || "Start a project"}
            </Button>
            <DownloadCv />
            <a href="#work">{settings.heroSecondaryCta || "Explore work"}</a>
          </div>
        </div>
      </section>
    );
  }

  const slide = slides[index % slides.length];
  const headline =
    index === 0 && settings.heroTitle ? settings.heroTitle : slide.title;
  const eyebrow =
    index === 0 && settings.heroEyebrow ? settings.heroEyebrow : slide.caption;
  const time = now
    ? now.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      })
    : "--:--";

  return (
    <section
      className="lumora-section hero-section"
      id="top"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <div
        ref={revealRef}
        className="hero-liquid"
        data-revealed={loaderDone ? "true" : "false"}
      >
        <div
          key={slide.id}
          className={`hero-copy ${loaderDone ? "hero-copy-animate" : ""}`}
        >
          <Eyebrow>{eyebrow}</Eyebrow>
          <h1>{headline}</h1>
          <p>{settings.heroDescription || slide.caption}</p>
          <div className="hero-actions">
            <Button type="button" onClick={onRequest}>
              {settings.heroCta || "Start a project"}
            </Button>
            <DownloadCv />
            <a href="#work">{settings.heroSecondaryCta || "Explore work"}</a>
          </div>
        </div>
        <div
          ref={visualRef}
          className="hero-visual"
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
        >
          <div
            key={slide.id}
            className={`hero-visual-media ${loaderDone ? "hero-visual-media-animate" : ""}`}
          >
            {slide.imageUrl ? (
              <Image
                src={slide.imageUrl}
                alt={slide.title}
                fill
                sizes="(max-width: 900px) 100vw, 52vw"
                priority
                unoptimized
              />
            ) : (
              <div className="hero-visual-placeholder" aria-hidden="true" />
            )}
          </div>
          <span className="hero-slide-caption">{slide.caption}</span>
          <span className="hero-time">{time}</span>
        </div>
      </div>
      {slides.length > 1 ? (
        <div className="hero-progress" aria-label="Hero slide controls">
          {slides.map((item, itemIndex) => (
            <button
              type="button"
              key={item.id}
              aria-label={`Show slide ${itemIndex + 1}: ${item.title}`}
              aria-current={itemIndex === index}
              data-paused={!loaderDone || paused ? "true" : "false"}
              onClick={() => {
                remainingMsRef.current = 6500;
                startedAtRef.current = 0;
                setIndex(itemIndex);
              }}
            >
              <span />
            </button>
          ))}
        </div>
      ) : null}
    </section>
  );
}
