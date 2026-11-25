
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

    // 2. Fetch only published gallery items belonging to this school.
    const galleryItems = await prisma.galleryItem.findMany({
      where: {
        schoolId: school.id,
        isPublished: true,
      },
      orderBy: [
        { displayOrder: "asc" },
        { createdAt: "desc" },
      ],
      select: {
        id: true,
        title: true,
        titleNe: true,
        description: true,
        imageUrl: true,
        category: true,
      },
    });

    // 3. Format gallery items for the homepage.
    const formattedGallery = galleryItems.map((item) => ({
      id: item.id,
      title: {
        en: item.title || "",
        ne: item.titleNe || item.title || "",
      },
      description: item.description || "",
      imageUrl: item.imageUrl,
      category: item.category || "General",
    }));

    return NextResponse.json(formattedGallery, {
      headers: {
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("Public gallery API error:", error);

    return NextResponse.json(
      { error: "Unable to load gallery images." },
      { status: 500 }
    );
  }
}
