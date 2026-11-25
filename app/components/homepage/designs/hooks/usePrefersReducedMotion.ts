"use client";

import { useEffect, useState } from "react";

// Tracks the visitor's reduced-motion preference. Defaults to true on the server,
// so no motion is rendered before the preference is known.
export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(true);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  return reduced;
}