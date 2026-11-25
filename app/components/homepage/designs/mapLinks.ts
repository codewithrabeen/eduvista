// Shared, dependency-free helpers for public homepage links.
// Independent of any homepage design: no React, no Next.js imports.

const GOOGLE_MAPS_HOSTS = ["google.com", "www.google.com", "maps.google.com"];

// Accepts only https URLs. Returns the normalised URL string, or null for anything
// else (http, javascript:, data:, malformed input, or empty values).
export function safeHttpsUrl(value: string | null | undefined): string | null {
  if (!value) return null;
  try {
    const url = new URL(value.trim());
    return url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}

// Reads a location string from a Google Maps embed URL, for example
// https://www.google.com/maps?q=<location>&output=embed, and returns a standard
// Google Maps search link. Returns null when no readable location text exists
// (for example a pb= embed token), so callers can hide the link instead of
// pointing somewhere wrong. Never invents a location.
export function getCampusMapLink(
  embedUrl: string | null | undefined
): string | null {
  const safe = safeHttpsUrl(embedUrl);
  if (!safe) return null;

  const url = new URL(safe);
  if (!GOOGLE_MAPS_HOSTS.includes(url.hostname.toLowerCase())) return null;
  if (!url.pathname.startsWith("/maps")) return null;

  const query = url.searchParams.get("q")?.trim();
  if (!query) return null;

  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

// Returns a configured founding year only when it is a whole number between
// 1800 and the current year. Returns null otherwise, so the badge is removed
// rather than showing an invented or current-year value.
export function getValidFoundingYear(value: unknown): number | null {
  const year =
    typeof value === "number"
      ? value
      : typeof value === "string" && /^\d{4}$/.test(value.trim())
        ? Number(value.trim())
        : null;

  if (year === null || !Number.isInteger(year)) return null;
  const currentYear = new Date().getFullYear();
  return year >= 1800 && year <= currentYear ? year : null;
}