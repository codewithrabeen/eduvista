
"use client";

import { useEffect, useState } from "react";

import PremiumModern from "./components/homepage/designs/PremiumModern";
import TraditionalAcademic from "./components/homepage/designs/TraditionalAcademic";
import ModernVibrant from "./components/homepage/designs/ModernVibrant";
import InternationalSchool from "./components/homepage/designs/InternationalSchool";

type DesignPreset =
  | "premium-modern"
  | "traditional-academic"
  | "modern-vibrant"
  | "international-school";

export default function HomeClient() {
  const [designPreset, setDesignPreset] =
    useState<DesignPreset>("premium-modern");

  useEffect(() => {
    let isActive = true;

    async function loadDesignPreset() {
      try {
        const response = await fetch("/api/public/school", {
          cache: "no-store",
        });

        if (!response.ok) return;

        const data = await response.json();

        const preset =
          data?.config?.designPreset ??
          data?.school?.designPreset ??
          data?.designPreset;

        const validPresets: DesignPreset[] = [
          "premium-modern",
          "traditional-academic",
          "modern-vibrant",
          "international-school",
        ];

        if (isActive && validPresets.includes(preset)) {
          setDesignPreset(preset);
        }
      } catch (error) {
        console.error("Failed to load homepage design:", error);
      }
    }

    loadDesignPreset();

    return () => {
      isActive = false;
    };
  }, []);

  switch (designPreset) {
    case "traditional-academic":
      return <TraditionalAcademic />;

    case "modern-vibrant":
      return <ModernVibrant />;

    case "international-school":
      return <InternationalSchool />;

    case "premium-modern":
    default:
      return <PremiumModern />;
  }
}
