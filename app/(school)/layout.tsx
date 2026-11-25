import type { Metadata } from "next";
import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";

export const instant = false;

function normalizeHost(host: string) {
  return host
    .split(",")[0]
    .trim()
    .replace(/:\d+$/, "")
    .replace(/^www\./, "")
    .toLowerCase();
}

function normalizeBaseDomain(domain: string) {
  return domain
    .replace(/^https?:\/\//, "")
    .split("/")[0]
    .replace(/^www\./, "")
    .toLowerCase();
}

export async function generateMetadata(): Promise<Metadata> {
  const headersList = await headers();
  const host = normalizeHost(headersList.get("host") ?? "");

  let school = null;

  if (
    process.env.NODE_ENV !== "production" &&
    (host === "localhost" || host === "127.0.0.1")
  ) {
    school = await prisma.school.findUnique({
     where: { slug: "himalayan-crest-academy" },
      select: {
        name: true,
        tagline: true,
        favicon: true,
      },
    });
  } else {
    const baseDomain = process.env.EDUVISTA_BASE_DOMAIN
      ? normalizeBaseDomain(process.env.EDUVISTA_BASE_DOMAIN)
      : "";

    school = await prisma.school.findFirst({
      where: {
        OR: [
          { customDomain: host },
          ...(baseDomain && host.endsWith(`.${baseDomain}`)
            ? [{ subdomain: host.replace(`.${baseDomain}`, "") }]
            : []),
        ],
      },
      select: {
        name: true,
        tagline: true,
        favicon: true,
      },
    });
  }

  if (!school) {
    return {
      title: "EduVista",
      description: "School websites powered by EduVista",
    };
  }

  return {
    title: school.name,
    description: school.tagline || `${school.name} official website`,
    icons: school.favicon
      ? {
          icon: school.favicon,
        }
      : undefined,
  };
}

export default function SchoolLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}