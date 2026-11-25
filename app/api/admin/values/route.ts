
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminSchool } from "@/lib/admin-auth";

const CONTENT_ROLES = ["SUPER_ADMIN", "SCHOOL_ADMIN", "EDITOR"] as const;

function getErrorResponse(error: unknown) {
  const message =
    error instanceof Error ? error.message : "Something went wrong.";

  const status = message.startsWith("Unauthorized") ? 401 : 403;

  return NextResponse.json({ error: message }, { status });
}

// GET: Load section heading and all values
export async function GET() {
  try {
    const { schoolId } = await requireAdminSchool(CONTENT_ROLES);

    const [school, values] = await Promise.all([
      prisma.school.findUnique({
        where: { id: schoolId },
        select: {
          valuesTitle: true,
          valuesTitleNe: true,
        },
      }),
      prisma.schoolValue.findMany({
        where: { schoolId },
        orderBy: { displayOrder: "asc" },
      }),
    ]);

    return NextResponse.json({
      title: school?.valuesTitle ?? "",
      titleNe: school?.valuesTitleNe ?? "",
      values,
    });
  } catch (error) {
    return getErrorResponse(error);
  }
}

// POST: Create a new value
export async function POST(request: NextRequest) {
  try {
    const { schoolId } = await requireAdminSchool(CONTENT_ROLES);
    const body = await request.json();

    const title = String(body.title ?? "").trim();

    if (!title) {
      return NextResponse.json(
        { error: "Value title is required." },
        { status: 400 }
      );
    }

    const lastValue = await prisma.schoolValue.findFirst({
      where: { schoolId },
      orderBy: { displayOrder: "desc" },
      select: { displayOrder: true },
    });

    const value = await prisma.schoolValue.create({
      data: {
        title,
        titleNe: String(body.titleNe ?? "").trim() || null,
        description: String(body.description ?? "").trim() || null,
        descriptionNe: String(body.descriptionNe ?? "").trim() || null,
        displayOrder: (lastValue?.displayOrder ?? -1) + 1,
        schoolId,
      },
    });

    return NextResponse.json({ value }, { status: 201 });
  } catch (error) {
    return getErrorResponse(error);
  }
}

// PUT: Update a value, section heading, or value order
export async function PUT(request: NextRequest) {
  try {
    const { schoolId } = await requireAdminSchool(CONTENT_ROLES);
    const body = await request.json();

    // Update section heading
    if (
      Object.prototype.hasOwnProperty.call(body, "sectionTitle") ||
      Object.prototype.hasOwnProperty.call(body, "sectionTitleNe")
    ) {
      await prisma.school.update({
        where: { id: schoolId },
        data: {
          ...(Object.prototype.hasOwnProperty.call(body, "sectionTitle")
            ? { valuesTitle: String(body.sectionTitle ?? "").trim() || null }
            : {}),
          ...(Object.prototype.hasOwnProperty.call(body, "sectionTitleNe")
            ? { valuesTitleNe: String(body.sectionTitleNe ?? "").trim() || null }
            : {}),
        },
      });

      return NextResponse.json({ success: true });
    }

    // Reorder values
    if (Array.isArray(body.orderedIds)) {
      const orderedIds = body.orderedIds;

      const existingValues = await prisma.schoolValue.findMany({
        where: { schoolId },
        select: { id: true },
      });

      const existingIds = new Set(existingValues.map((value) => value.id));

      if (
        orderedIds.length !== existingIds.size ||
        !orderedIds.every(
          (id: unknown) =>
            typeof id === "string" && existingIds.has(id)
        )
      ) {
        return NextResponse.json(
          { error: "Invalid value ordering." },
          { status: 400 }
        );
      }

      await prisma.$transaction(
        orderedIds.map((id: string, index: number) =>
          prisma.schoolValue.updateMany({
            where: { id, schoolId },
            data: { displayOrder: index },
          })
        )
      );

      return NextResponse.json({ success: true });
    }

    // Update an individual value
    if (!body.id || typeof body.id !== "string") {
      return NextResponse.json(
        { error: "Value ID is required." },
        { status: 400 }
      );
    }

    if (
      Object.prototype.hasOwnProperty.call(body, "title") &&
      !String(body.title ?? "").trim()
    ) {
      return NextResponse.json(
        { error: "Value title cannot be empty." },
        { status: 400 }
      );
    }

    const data = {
      ...(Object.prototype.hasOwnProperty.call(body, "title")
        ? { title: String(body.title).trim() }
        : {}),
      ...(Object.prototype.hasOwnProperty.call(body, "titleNe")
        ? { titleNe: String(body.titleNe ?? "").trim() || null }
        : {}),
      ...(Object.prototype.hasOwnProperty.call(body, "description")
        ? { description: String(body.description ?? "").trim() || null }
        : {}),
      ...(Object.prototype.hasOwnProperty.call(body, "descriptionNe")
        ? { descriptionNe: String(body.descriptionNe ?? "").trim() || null }
        : {}),
      ...(Object.prototype.hasOwnProperty.call(body, "isActive")
        ? { isActive: Boolean(body.isActive) }
        : {}),
    };

    const result = await prisma.schoolValue.updateMany({
      where: {
        id: body.id,
        schoolId,
      },
      data,
    });

    if (result.count === 0) {
      return NextResponse.json(
        { error: "Value not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    return getErrorResponse(error);
  }
}

// DELETE: Delete a value
export async function DELETE(request: NextRequest) {
  try {
    const { schoolId } = await requireAdminSchool(CONTENT_ROLES);
    const id = request.nextUrl.searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { error: "Value ID is required." },
        { status: 400 }
      );
    }

    const result = await prisma.schoolValue.deleteMany({
      where: {
        id,
        schoolId,
      },
    });

    if (result.count === 0) {
      return NextResponse.json(
        { error: "Value not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    return getErrorResponse(error);
  }
}
