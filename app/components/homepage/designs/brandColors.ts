// Shared, dependency-free colour helpers for school branding.
// Independent of any homepage design.

export const INK = "#1C1F2A";
export const WHITE = "#FFFFFF";

// Accepts #rgb or #rrggbb (case-insensitive). Returns [r, g, b] or null.
function hexToRgb(hex: string): [number, number, number] | null {
  const value = hex.trim();
  const short = /^#([0-9a-f])([0-9a-f])([0-9a-f])$/i.exec(value);
  if (short) {
    return [
      parseInt(short[1] + short[1], 16),
      parseInt(short[2] + short[2], 16),
      parseInt(short[3] + short[3], 16),
    ];
  }
  const full = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(value);
  if (full) {
    return [
      parseInt(full[1], 16),
      parseInt(full[2], 16),
      parseInt(full[3], 16),
    ];
  }
  return null;
}

export function isValidHexColor(value: unknown): value is string {
  return typeof value === "string" && hexToRgb(value) !== null;
}

// Returns the configured colour when it is a valid hex colour, otherwise the fallback.
export function resolveBrandColor(
  value: string | null | undefined,
  fallback: string
): string {
  return isValidHexColor(value) ? value.trim() : fallback;
}

// WCAG 2.x relative luminance.
function relativeLuminance(hex: string): number {
  const rgb = hexToRgb(hex);
  if (!rgb) return 0;
  const [r, g, b] = rgb.map((channel) => {
    const c = channel / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

// WCAG 2.x contrast ratio between two hex colours (1 to 21).
export function contrastRatio(a: string, b: string): number {
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  const lighter = Math.max(la, lb);
  const darker = Math.min(la, lb);
  return (lighter + 0.05) / (darker + 0.05);
}

// WCAG AA threshold for normal-size text.
export const AA_NORMAL_TEXT = 4.5;

// Returns `candidate` when it meets WCAG AA against `background`.
// Otherwise returns whichever of white or ink gives the higher contrast.
// Use this for any small text that sits on a branded background.
export function readableTextOn(
  background: string,
  candidate: string
): string {
  if (contrastRatio(candidate, background) >= AA_NORMAL_TEXT) {
    return candidate;
  }
  return contrastRatio(WHITE, background) >= contrastRatio(INK, background)
    ? WHITE
    : INK;
}