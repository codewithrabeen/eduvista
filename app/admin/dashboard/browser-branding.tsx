"use client";

import { useEffect } from "react";

type BrowserBrandingProps = {
  title: string;
  favicon: string | null;
};

export default function BrowserBranding({
  title,
  favicon,
}: BrowserBrandingProps) {
  useEffect(() => {
    document.title = title;

    if (!favicon) {
      return;
    }

    let faviconLink = document.querySelector<HTMLLinkElement>(
      "link[rel~='icon']"
    );

    if (!faviconLink) {
      faviconLink = document.createElement("link");
      faviconLink.rel = "icon";
      document.head.appendChild(faviconLink);
    }

    faviconLink.href = favicon;
  }, [title, favicon]);

  return null;
}
