
import { prisma } from "@/lib/prisma";

export async function resolvePublicSchool(request: Request) {
  const rawHost = request.headers.get("host");

  if (!rawHost) {
    return null;
  }

  // Normalize the incoming hostname.
  const hostname = rawHost
    .split(",")[0]
    .trim()
    .toLowerCase()
    .replace(/:\d+$/, "")
    .replace(/^www\./, "");

  // Keep the demo website working locally during development.
  if (
    process.env.NODE_ENV !== "production" &&
    (hostname === "localhost" || hostname === "127.0.0.1")
  ) {
    return prisma.school.findUnique({
      where: { slug: "himalayan-crest-academy" },
      select: {
        id: true,
        status: true,
        name: true,
        nameNe: true,
        tagline: true,
        taglineNe: true,
        logo: true,
        favicon: true,
        primaryColor: true,
        secondaryColor: true,
        accentColor: true,

        // Social media links
        facebookUrl: true,
        instagramUrl: true,
        youtubeUrl: true,
        tiktokUrl: true,

        // Google Maps
        mapEmbedUrl: true,
      },
    });
  }

  // Match a school's custom domain.
  const conditions: {
  customDomain?: string;
  subdomain?: string;
  slug?: string;
}[] = [{ customDomain: hostname }];

// Route the Vercel production demo URL to Himalayan Crest Academy.
if (hostname === "eduvista-sage.vercel.app") {
  conditions.push({ slug: "himalayan-crest-academy" });
}

  // Match EduVista subdomains using the configured base domain.
  const baseDomain = process.env.EDUVISTA_BASE_DOMAIN
    ?.trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .replace(/\/.*$/, "");

  if (baseDomain && hostname.endsWith(`.${baseDomain}`)) {
    const subdomain = hostname.slice(0, -(baseDomain.length + 1));

    if (subdomain && !subdomain.includes(".")) {
      conditions.push({ subdomain });
    }
  }

  return prisma.school.findFirst({
    where: {
      OR: conditions,
    },
    select: {
      id: true,
      status: true,
      name: true,
      nameNe: true,
      tagline: true,
      taglineNe: true,
      logo: true,
      favicon: true,
      primaryColor: true,
      secondaryColor: true,
      accentColor: true,

      // Social media links
      facebookUrl: true,
      instagramUrl: true,
      youtubeUrl: true,
      tiktokUrl: true,

      // Google Maps
      mapEmbedUrl: true,
    },
  });
}
