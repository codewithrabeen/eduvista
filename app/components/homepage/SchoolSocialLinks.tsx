"use client";

import { useEffect, useState } from "react";

type SocialLinks = {
  facebookUrl: string | null;
  instagramUrl: string | null;
  youtubeUrl: string | null;
  tiktokUrl: string | null;
};

type Props = { language: "en" | "ne" };

const emptyLinks: SocialLinks = {
  facebookUrl: null,
  instagramUrl: null,
  youtubeUrl: null,
  tiktokUrl: null,
};

function safeExternalUrl(value: string | null | undefined) {
  if (!value) return null;
  try {
    const url = new URL(value.trim());
    return url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}

export default function SchoolSocialLinks({ language }: Props) {
  const [links, setLinks] = useState<SocialLinks>(emptyLinks);

  useEffect(() => {
    let active = true;
    async function loadLinks() {
      try {
        const response = await fetch("/api/public/school-branding", { cache: "no-store" });
        if (!response.ok) return;
        const data = await response.json();
        if (active) {
          setLinks({
            facebookUrl: data.facebookUrl ?? null,
            instagramUrl: data.instagramUrl ?? null,
            youtubeUrl: data.youtubeUrl ?? null,
            tiktokUrl: data.tiktokUrl ?? null,
          });
        }
      } catch (error) {
        console.error("Unable to load school social links:", error);
      }
    }
    loadLinks();
    return () => { active = false; };
  }, []);

  const items = [
    { label: "Facebook", value: links.facebookUrl, mark: "f" },
    { label: "Instagram", value: links.instagramUrl, mark: "◎" },
    { label: "YouTube", value: links.youtubeUrl, mark: "▶" },
    { label: "TikTok", value: links.tiktokUrl, mark: "♪" },
  ].flatMap((item) => {
    const href = safeExternalUrl(item.value);
    return href ? [{ ...item, href }] : [];
  });

  if (items.length === 0) return null;

  return (
    <div className="mt-8">
      <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-white/55">
        {language === "en" ? "Connect with us" : "हामीसँग जोडिनुहोस्"}
      </p>
      <div className="flex flex-wrap gap-2">
        {items.map((item) => (
          <a
            key={item.label}
            href={item.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={item.label}
            className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-3.5 py-2 text-xs font-semibold text-white/80 transition hover:border-white/50 hover:bg-white/15 hover:text-white"
          >
            <span aria-hidden="true" className="text-sm font-bold">{item.mark}</span>
            {item.label}
          </a>
        ))}
      </div>
    </div>
  );
}
