
import { NextResponse } from "next/server";
import { resolvePublicSchool } from "@/lib/public-school";

export async function GET(request: Request) {
  try {
    // Resolve the school from the incoming domain.
    const school = await resolvePublicSchool(request);

    if (!school || school.status !== "ACTIVE") {
      return NextResponse.json([], {
        headers: {
          "Cache-Control": "no-store",
        },
      });
    }

    // Fetch only published notices belonging to this school.
    const notices = await (await import("@/lib/prisma")).prisma.notice.findMany({
      where: {
        schoolId: school.id,
        status: "PUBLISHED",
        publishedAt: {
          not: null,
        },
      },
      orderBy: {
        publishedAt: "desc",
      },
      take: 6,
      select: {
        id: true,
        title: true,
        titleNe: true,
        content: true,
        contentNe: true,
        category: true,
        categoryNe: true,
        image: true,
        attachmentUrl: true,
        attachmentName: true,
        publishedAt: true,
      },
    });

    // Format notices for the bilingual homepage.
    const formattedNotices = notices.map((notice) => ({
      id: notice.id,
      title: {
        en: notice.title,
        ne: notice.titleNe || notice.title,
      },
      description: {
        en: notice.content,
        ne: notice.contentNe || notice.content,
      },
      category: {
        en: notice.category || "School Update",
        ne: notice.categoryNe || "विद्यालय सूचना",
      },
      image: notice.image,
      attachmentUrl: notice.attachmentUrl,
      attachmentName: notice.attachmentName,
      date: notice.publishedAt!.toISOString().slice(0, 10),
    }));

    return NextResponse.json(formattedNotices, {
      headers: {
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("Public notices API error:", error);

    return NextResponse.json(
      { error: "Unable to load notices." },
      { status: 500 }
    );
  }
}
