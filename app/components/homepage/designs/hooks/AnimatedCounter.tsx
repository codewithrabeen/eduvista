"use client";

import { useEffect, useState } from "react";

import { useInView } from "./useInView";
import { usePrefersReducedMotion } from "./usePrefersReducedMotion";
interface AnimatedCounterProps {
  value: number;
  suffix?: string;
  locale?: string;
  duration?: number;
  className?: string;
}

// Counts from zero to `value` once it scrolls into view, using an eased curve.
// Reduced-motion visitors see the final figure immediately.
export default function AnimatedCounter({
  value,
  suffix = "",
  locale = "en-US",
  duration = 1800,
  className = "",
}: AnimatedCounterProps) {
  const reduced = usePrefersReducedMotion();
  const { ref, inView } = useInView<HTMLSpanElement>({ threshold: 0.5 });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (reduced) {
      setDisplay(value);
      return;
    }
    if (!inView) return;

    let frame = 0;
    const start = performance.now();

    const tick = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(value * eased));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inView, reduced, value, duration]);

  return (
    <span ref={ref} className={className}>
      {display.toLocaleString(locale)}
      {suffix}
    </span>
  );
}