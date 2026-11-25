"use client";

import { useEffect, useState } from "react";

type Props = { language: "en" | "ne" };

function safeGoogleMapsEmbed(value: string | null | undefined) {
  if (!value) return null;
  try {
    const url = new URL(value.trim());
    const allowedHosts = ["google.com", "www.google.com", "maps.google.com"];
    if (
      url.protocol !== "https:" ||
      !allowedHosts.includes(url.hostname.toLowerCase()) ||
      !url.pathname.startsWith("/maps/embed")
    ) return null;
    return url.toString();
  } catch {
    return null;
  }
}

export default function SchoolMapSection({ language }: Props) {
  const [mapUrl, setMapUrl] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function loadMap() {
      try {
        const response = await fetch("/api/public/school-branding", { cache: "no-store" });
        if (!response.ok) return;
        const data = await response.json();
        const safeUrl = safeGoogleMapsEmbed(data.mapEmbedUrl);
        if (active) setMapUrl(safeUrl);
      } catch (error) {
        console.error("Unable to load school map:", error);
      }
    }
    loadMap();
    return () => { active = false; };
  }, []);

  if (!mapUrl) return null;

  return (
    <section aria-labelledby="school-location-heading" className="bg-slate-50 px-5 py-16 sm:px-8 sm:py-20">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 text-center">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--school-primary)]">
            {language === "en" ? "Find us" : "हामीलाई भेट्नुहोस्"}
          </p>
          <h2 id="school-location-heading" className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            {language === "en" ? "Our Location" : "हाम्रो स्थान"}
          </h2>
          <p className="mt-3 text-sm text-slate-500">
            {language === "en" ? "Visit our campus. We'd be happy to welcome you." : "हाम्रो विद्यालयमा आउनुहोस्, हामी तपाईंलाई स्वागत गर्न पाउँदा खुसी हुनेछौँ।"}
          </p>
        </div>
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <iframe
            title={language === "en" ? "School location on Google Maps" : "गुगल नक्सामा विद्यालयको स्थान"}
            src={mapUrl}
            width="100%"
            height="420"
            style={{ border: 0 }}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        </div>
      </div>
    </section>
  );
}
