"use client";

import { useEffect, useState } from "react";
import { ProductArt } from "@/components/product-art";
import type { ArtKind } from "@/lib/catalog";

export type BannerSlide = {
  href: string;
  title: string;
  tone: string;
  ink: string;
  kind: ArtKind;
};

export function HomeBanner({ slides }: { slides: BannerSlide[] }) {
  const items = slides.slice(0, 4);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (items.length < 2) return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (media.matches) return;
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % items.length);
    }, 3000);
    return () => window.clearInterval(timer);
  }, [items.length]);

  if (items.length === 0) return null;

  return (
    <div className="relative h-40 min-w-0 flex-1 overflow-hidden sm:h-48" aria-roledescription="carousel">
      {items.map((slide, slideIndex) => (
        <a
          key={slide.href}
          href={slide.href}
          aria-hidden={slideIndex !== index}
          tabIndex={slideIndex === index ? 0 : -1}
          className={`absolute inset-0 block transition-opacity duration-700 ${slideIndex === index ? "opacity-100" : "pointer-events-none opacity-0"}`}
        >
          <ProductArt tone={slide.tone} ink={slide.ink} kind={slide.kind} label={slide.title} />
          <span className="absolute inset-x-0 bottom-0 bg-ink/40 px-2 py-1 text-start text-xs font-semibold text-ivory">{slide.title}</span>
        </a>
      ))}
      <div className="absolute bottom-7 flex w-full justify-center gap-1.5">
        {items.map((slide, slideIndex) => (
          <button
            key={slide.href}
            type="button"
            aria-label={slide.title}
            onClick={() => setIndex(slideIndex)}
            className={`h-1.5 w-1.5 rounded-full ${slideIndex === index ? "bg-ivory" : "bg-ivory/50"}`}
          />
        ))}
      </div>
    </div>
  );
}
