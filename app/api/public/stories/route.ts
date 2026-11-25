
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { resolvePublicSchool } from "@/lib/public-school";

function isAllowedVideoUrl(value: string): boolean {
  try {
    const url = new URL(value);

    if (url.protocol !== "https:") {
      return false;
    }

    const hostname = url.hostname.toLowerCase();

    return (
      hostname === "youtube.com" ||
      hostname.endsWith(".youtube.com") ||
      hostname === "youtu.be" ||
      hostname === "vimeo.com" ||
      hostname.endsWith(".vimeo.com")
    );
  } catch {
    return false;
  }
}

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

    // 2. Fetch only published stories belonging to this school.
    const stories = await prisma.schoolStory.findMany({
      where: {
        schoolId: school.id,
        isPublished: true,
      },
      orderBy: {
        displayOrder: "asc",
      },
      select: {
        id: true,
        title: true,
        titleNe: true,
        description: true,
        descriptionNe: true,
        videoUrl: true,
        thumbnail: true,
        category: true,
      },
    });

    // 3. Format stories and expose only supported HTTPS video URLs.
    const formattedStories = stories.map((story) => ({
      id: story.id,
      title: {
        en: story.title,
        ne: story.titleNe || story.title,
      },
      description: {
        en: story.description || "",
        ne: story.descriptionNe || story.description || "",
      },
      videoUrl: isAllowedVideoUrl(story.videoUrl)
        ? story.videoUrl
        : "",
      thumbnail: story.thumbnail || "",
      category: story.category || "",
    }));

    return NextResponse.json(formattedStories, {
      headers: {
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("Public stories API error:", error);

    return NextResponse.json(
      { error: "Unable to load school stories." },
      { status: 500 }
    );
  }
}
