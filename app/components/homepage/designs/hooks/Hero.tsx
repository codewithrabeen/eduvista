"use client";

import Image from "next/image";
import type { KeyboardEvent as ReactKeyboardEvent, ReactNode } from "react";
import { useEffect, useState } from "react";
import { usePrefersReducedMotion } from "./usePrefersReducedMotion";

export interface HeroSlide {
  image: string | null;
  title: string;
  body: string;
}

export interface HeroSocial {
  label: string;
  href: string;
  icon: ReactNode;
}

export interface HeroProps {
  language: "en" | "ne";
  eyebrow: string;
  slides: HeroSlide[];
  primaryLabel: string;
  primaryHref: string;
  secondaryLabel: string;
  secondaryHref: string;
  socials: HeroSocial[];
  followLabel: string;
  schoolName: string;
}

const SLIDE_MS = 6500;

// Splits a headline into words so each word can animate in with a small delay.
function Words({ text, startIndex = 0 }: { text: string; startIndex?: number }) {
  return (
    <>
      {text.split(" ").map((word, index) => (
        <span
          key={`${word}-${index}`}
          className="edu-word inline-block"
          style={{ animationDelay: `${(startIndex + index) * 70}ms` }}
        >
          {word}
          {index < text.split(" ").length - 1 ? "\u00A0" : ""}
        </span>
      ))}
    </>
  );
}

export default function Hero({
  language,
  eyebrow,
  slides,
  primaryLabel,
  primaryHref,
  secondaryLabel,
  secondaryHref,
  socials,
  followLabel,
  schoolName,
}: HeroProps) {
  const reduced = usePrefersReducedMotion();
  const [slide, setSlide] = useState(0);
  const [playing, setPlaying] = useState(true);
  const count = slides.length;
  const current = slides[slide];
  const pad = (n: number) => String(n).padStart(2, "0");

  // Autoplay advances the slide. Paused by the visitor, or never started under reduced motion.
  useEffect(() => {
    if (!playing || reduced || count < 2) return;
    const timer = window.setInterval(() => setSlide((c) => (c + 1) % count), SLIDE_MS);
    return () => window.clearInterval(timer);
  }, [playing, reduced, count]);

  // Closes nothing; arrow keys move between slides while the hero has focus.
  function onKeyDown(event: ReactKeyboardEvent<HTMLElement>) {
    if (event.key === "ArrowRight") setSlide((c) => (c + 1) % count);
    if (event.key === "ArrowLeft") setSlide((c) => (c - 1 + count) % count);
  }

  const labels = {
    previous: language === "en" ? "Previous slide" : "अघिल्लो स्लाइड",
    next: language === "en" ? "Next slide" : "अर्को स्लाइड",
    pause: language === "en" ? "Pause slideshow" : "स्लाइडशो रोक्नुहोस्",
    play: language === "en" ? "Play slideshow" : "स्लाइडशो चलाउनुहोस्",
    choose: language === "en" ? "Choose slide" : "स्लाइड छान्नुहोस्",
    slide: language === "en" ? "Slide" : "स्लाइड",
  };

  return (
    <section
      id="home"
      aria-roledescription="carousel"
      aria-label={language === "en" ? "Featured highlights" : "मुख्य झलकहरू"}
      onKeyDown={onKeyDown}
      className="hero-root relative isolate min-h-[92svh] overflow-hidden bg-[var(--school-primary)] lg:min-h-[100svh]"
    >
      <style>{`
        @keyframes heroWordIn { from { opacity: 0; transform: translate3d(0, 0.45em, 0); filter: blur(6px); } to { opacity: 1; transform: none; filter: blur(0); } }
        @keyframes heroProgress { from { transform: scaleX(0); } to { transform: scaleX(1); } }
        @keyframes heroFrame { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
        .edu-word { animation: heroWordIn 900ms cubic-bezier(.2,.7,.2,1) both; }
        .hero-progress { animation: heroProgress ${SLIDE_MS}ms linear both; transform-origin: left; }
        .hero-frame { animation: heroFrame 2200ms ease-out both; }
        @media (prefers-reduced-motion: reduce) {
          .edu-word, .hero-progress, .hero-frame { animation: none; }
        }
      `}</style>

      {/* SLIDE LAYERS */}
      {slides.map((item, index) => (
        <div
          key={index}
          aria-hidden={index !== slide}
          role="group"
          aria-roledescription="slide"
          aria-label={`${index + 1} / ${count}`}
          className={`absolute inset-0 transition-opacity duration-[1400ms] ease-out ${
            index === slide ? "opacity-100" : "pointer-events-none opacity-0"
          }`}
        >
          {item.image && (
            <Image
              src={item.image}
              alt=""
              fill
              priority={index === 0}
              sizes="100vw"
              className={`object-cover object-center ${index === slide && !reduced ? "edu-settle" : ""}`}
            />
          )}
        </div>
      ))}

      {/* LEGIBILITY LAYERS */}
      <div aria-hidden="true" className="absolute inset-0 bg-[var(--school-primary)]/55" />
      <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[var(--school-primary)]/90 via-transparent to-transparent" />

      {/* DECORATIVE FRAME: a thin line drawn around the photograph on load */}
      <svg aria-hidden="true" className="pointer-events-none absolute inset-6 hidden h-[calc(100%-3rem)] w-[calc(100%-3rem)] lg:block" preserveAspectRatio="none">
        <rect
          x="0.5"
          y="0.5"
          width="99%"
          height="99%"
          fill="none"
          stroke="rgba(255,255,255,0.25)"
          strokeWidth="1"
          pathLength={1}
          strokeDasharray={1}
          className="hero-frame"
        />
      </svg>

      {/* CAPTION */}
      <div className="relative mx-auto flex min-h-[92svh] max-w-7xl flex-col justify-end px-5 pb-32 pt-40 sm:px-8 lg:min-h-[100svh] lg:px-8 lg:pb-36">
        <div className="max-w-4xl">
          <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-[var(--school-text-on-primary)]">
            {eyebrow}
          </p>

          <h1 key={`title-${slide}`} className="mt-5 text-[2.6rem] font-bold leading-[1.02] tracking-[-0.035em] text-white sm:text-6xl lg:text-7xl">
            <Words text={current.title} />
          </h1>

          <p key={`body-${slide}`} className="edu-word mt-6 max-w-2xl text-base leading-8 text-white/90 sm:text-lg">
            {current.body}
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-6">
            <a
              href={primaryHref}
              className="group inline-flex items-center gap-3 bg-[var(--school-accent)] px-7 py-4 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--school-primary)] transition hover:bg-white"
            >
              {primaryLabel}
              <span aria-hidden="true" className="transition-transform duration-500 group-hover:translate-x-1">→</span>
            </a>
            <a
              href={secondaryHref}
              className="text-xs font-semibold uppercase tracking-[0.18em] text-white underline decoration-white/40 underline-offset-8 transition hover:decoration-[var(--school-accent)]"
            >
              {secondaryLabel}
            </a>
          </div>
        </div>
      </div>

      {/* CONTROLS */}
      {count > 1 && (
        <div className="absolute bottom-0 left-0 right-0 z-20 border-t border-white/15">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-5 sm:px-8 lg:px-8">
            <div className="flex items-center gap-3" role="group" aria-label={labels.choose}>
              {slides.map((_, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => setSlide(index)}
                  aria-label={`${labels.slide} ${index + 1}`}
                  aria-current={index === slide}
                  className="relative h-6 w-10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
                >
                  <span className={`absolute left-0 top-1/2 h-[2px] w-full -translate-y-1/2 transition-colors duration-500 ${index === slide ? "bg-white/30" : "bg-white/25 hover:bg-white/60"}`} />
                  {index === slide && (
                    <span
                      key={`progress-${slide}-${playing}`}
                      aria-hidden="true"
                      className={`hero-progress absolute left-0 top-1/2 h-[2px] w-full -translate-y-1/2 bg-[var(--school-accent)] ${playing ? "" : "[animation-play-state:paused]"}`}
                    />
                  )}
                </button>
              ))}
              <span aria-hidden="true" className="ml-3 hidden text-[11px] font-semibold tracking-[0.2em] text-white/80 sm:block">
                {pad(slide + 1)} / {pad(count)}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPlaying((value) => !value)}
                aria-pressed={!playing}
                aria-label={playing ? labels.pause : labels.play}
                className="flex h-11 w-11 items-center justify-center border border-white/40 text-xs text-white transition hover:bg-white hover:text-[var(--school-primary)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
              >
                <span aria-hidden="true">{playing ? "❚❚" : "▶"}</span>
              </button>
              <button
                type="button"
                onClick={() => setSlide((c) => (c - 1 + count) % count)}
                aria-label={labels.previous}
                className="flex h-11 w-11 items-center justify-center border border-white/40 text-lg text-white transition hover:bg-white hover:text-[var(--school-primary)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
              >
                <span aria-hidden="true">‹</span>
              </button>
              <button
                type="button"
                onClick={() => setSlide((c) => (c + 1) % count)}
                aria-label={labels.next}
                className="flex h-11 w-11 items-center justify-center border border-white/40 text-lg text-white transition hover:bg-white hover:text-[var(--school-primary)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
              >
                <span aria-hidden="true">›</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SOCIAL RAIL (desktop) */}
      {socials.length > 0 && (
        <div role="group" aria-label={followLabel} className="absolute right-6 top-1/2 z-20 hidden -translate-y-1/2 flex-col gap-3 lg:flex">
          {socials.map((item) => (
            <a
              key={item.label}
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={item.label}
              title={item.label}
              className="flex h-10 w-10 items-center justify-center border border-white/35 text-white transition hover:bg-[var(--school-accent)] hover:text-[var(--school-primary)]"
            >
              {item.icon}
            </a>
          ))}
        </div>
      )}
    </section>
  );
}