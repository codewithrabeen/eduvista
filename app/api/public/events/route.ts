
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { resolvePublicSchool } from "@/lib/public-school";

export async function GET(request: Request) {
  try {
    // 1. Resolve the school from the incoming domain.
    const school = await resolvePublicSchool(request);

    if (!school || school.status !== "ACTIVE") {
      return NextResponse.json([], {
        headers: {
          "Cache-Control": "no-store",
        },
      });
    }

    // 2. Fetch only published events belonging to this school.
    const events = await prisma.event.findMany({
      where: {
        schoolId: school.id,
        status: "PUBLISHED",
      },
      orderBy: {
        startDate: "asc",
      },
      take: 6,
      select: {
        id: true,
        title: true,
        titleNe: true,
        description: true,
        descriptionNe: true,
        location: true,
        image: true,
        startDate: true,
        endDate: true,
      },
    });

    // 3. Format events for the bilingual homepage.
    const formattedEvents = events.map((event) => ({
      id: event.id,
      title: {
        en: event.title,
        ne: event.titleNe || event.title,
      },
      description: {
        en: event.description || "",
        ne: event.descriptionNe || event.description || "",
      },
      location: event.location || "",
      image: event.image || "",
      startDate: event.startDate.toISOString(),
      endDate: event.endDate?.toISOString() || null,
    }));

    return NextResponse.json(formattedEvents, {
      headers: {
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("Public events API error:", error);

    return NextResponse.json(
      { error: "Unable to load events." },
      { status: 500 }
    );
  }
}
