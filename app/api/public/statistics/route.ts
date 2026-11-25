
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

    // 2. Fetch only active statistics belonging to this school.
    const statistics = await prisma.schoolStatistic.findMany({
      where: {
        schoolId: school.id,
        isActive: true,
      },
      orderBy: {
        displayOrder: "asc",
      },
      select: {
        id: true,
        label: true,
        labelNe: true,
        value: true,
        suffix: true,
        icon: true,
      },
    });

    // 3. Format statistics for the bilingual homepage.
    const formattedStatistics = statistics.map((item) => ({
      id: item.id,
      label: {
        en: item.label,
        ne: item.labelNe || item.label,
      },
      value: item.value,
      suffix: item.suffix || "",
      icon: item.icon || "📊",
    }));

    return NextResponse.json(formattedStatistics, {
      headers: {
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("Public statistics API error:", error);

    return NextResponse.json(
      { error: "Unable to load school statistics." },
      { status: 500 }
    );
  }
}
