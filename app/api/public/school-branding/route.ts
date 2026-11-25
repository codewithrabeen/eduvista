
import { NextResponse } from "next/server";
import { resolvePublicSchool } from "@/lib/public-school";

export async function GET(request: Request) {
  try {
    const school = await resolvePublicSchool(request);

    if (!school || school.status !== "ACTIVE") {
      return NextResponse.json(
        { error: "School not found or inactive." },
        {
          status: 404,
          headers: { "Cache-Control": "no-store" },
        }
      );
    }

    return NextResponse.json(
      {
        id: school.id,
        name: school.name,
        nameNe: school.nameNe,
        tagline: school.tagline,
        taglineNe: school.taglineNe,
        logo: school.logo,
        favicon: school.favicon,
        primaryColor: school.primaryColor,
        secondaryColor: school.secondaryColor,
        accentColor: school.accentColor,

        // Social media links
        facebookUrl: school.facebookUrl,
        instagramUrl: school.instagramUrl,
        youtubeUrl: school.youtubeUrl,
        tiktokUrl: school.tiktokUrl,

        // Google Maps
        mapEmbedUrl: school.mapEmbedUrl,
      },
      {
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  } catch (error) {
    console.error("School branding API error:", error);

    return NextResponse.json(
      { error: "Unable to load school branding." },
      { status: 500 }
    );
  }
}
