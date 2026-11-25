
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

    // 2. Fetch only active faculty belonging to this school.
    const faculty = await prisma.faculty.findMany({
      where: {
        schoolId: school.id,
        isActive: true,
      },
      orderBy: [
        { displayOrder: "asc" },
        { createdAt: "desc" },
      ],
      select: {
        id: true,
        name: true,
        nameNe: true,
        position: true,
        positionNe: true,
        qualification: true,
        biography: true,
        photo: true,
      },
    });

    // 3. Format faculty for the bilingual homepage.
    const formattedFaculty = faculty.map((member) => ({
      id: member.id,
      name: {
        en: member.name,
        ne: member.nameNe || member.name,
      },
      position: {
        en: member.position,
        ne: member.positionNe || member.position,
      },
      qualification: member.qualification || "",
      biography: member.biography || "",
      photo: member.photo || "",
    }));

    return NextResponse.json(formattedFaculty, {
      headers: {
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("Public faculty API error:", error);

    return NextResponse.json(
      { error: "Unable to load faculty members." },
      { status: 500 }
    );
  }
}
