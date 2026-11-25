
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireSuperAdmin } from "@/lib/require-super-admin";

type RouteContext = {
  params: Promise<{ id: string }>;
};

const DESIGN_PRESETS = [
  "premium-modern",
  "traditional-academic",
  "modern-vibrant",
  "international-school",
];

function errorResponse(error: unknown) {
  const message =
    error instanceof Error ? error.message : "Something went wrong.";

  if (message.startsWith("Unauthorized")) {
    return NextResponse.json({ error: message }, { status: 401 });
  }

  if (message.includes("permission")) {
    return NextResponse.json({ error: message }, { status: 403 });
  }

  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "P2002"
  ) {
    return NextResponse.json(
      { error: "This slug or domain is already being used." },
      { status: 409 }
    );
  }

  console.error("School details API error:", error);

  return NextResponse.json(
    { error: "Something went wrong while processing the request." },
    { status: 500 }
  );
}

// GET: View one school's details and administrators
export async function GET(
  _request: NextRequest,
  { params }: RouteContext
) {
  try {
    await requireSuperAdmin();

    const { id } = await params;

    const school = await prisma.school.findUnique({
      where: { id },
      include: {
        users: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
            createdAt: true,
          },
          orderBy: { createdAt: "desc" },
        },
        _count: {
          select: {
            users: true,
          },
        },
      },
    });

    if (!school) {
      return NextResponse.json(
        { error: "School not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ school });
  } catch (error) {
    return errorResponse(error);
  }
}

// PATCH: Update school information
export async function PATCH(
  request: NextRequest,
  { params }: RouteContext
) {
  try {
    await requireSuperAdmin();

    const { id } = await params;
    const body = await request.json();

    if (
      !body ||
      typeof body !== "object" ||
      Array.isArray(body)
    ) {
      return NextResponse.json(
        { error: "Invalid request data." },
        { status: 400 }
      );
    }

    const existingSchool = await prisma.school.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!existingSchool) {
      return NextResponse.json(
        { error: "School not found." },
        { status: 404 }
      );
    }

    // Validate school name
    if (
      body.name !== undefined &&
      (typeof body.name !== "string" || !body.name.trim())
    ) {
      return NextResponse.json(
        { error: "School name cannot be empty." },
        { status: 400 }
      );
    }

    // Validate school slug
    if (body.slug !== undefined) {
      if (
        typeof body.slug !== "string" ||
        !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(
          body.slug.trim().toLowerCase()
        ) ||
        body.slug.trim().length > 60
      ) {
        return NextResponse.json(
          { error: "Enter a valid school slug." },
          { status: 400 }
        );
      }
    }

    // Validate school email
    if (
      body.email !== undefined &&
      body.email !== null &&
      body.email !== "" &&
      (typeof body.email !== "string" ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email.trim()))
    ) {
      return NextResponse.json(
        { error: "Enter a valid school email." },
        { status: 400 }
      );
    }

    // Validate subdomain
    if (
      body.subdomain !== undefined &&
      body.subdomain !== null &&
      body.subdomain !== ""
    ) {
      if (
        typeof body.subdomain !== "string" ||
        !/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(
          body.subdomain.trim().toLowerCase()
        )
      ) {
        return NextResponse.json(
          { error: "Enter a valid subdomain." },
          { status: 400 }
        );
      }
    }

    // Validate custom domain
    if (
      body.customDomain !== undefined &&
      body.customDomain !== null &&
      body.customDomain !== ""
    ) {
      if (
        typeof body.customDomain !== "string" ||
        !/^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(
          body.customDomain.trim().toLowerCase()
        )
      ) {
        return NextResponse.json(
          {
            error:
              "Enter a valid custom domain without https:// or a path.",
          },
          { status: 400 }
        );
      }
    }

    // Validate website URL
    if (
      body.website !== undefined &&
      body.website !== null &&
      body.website !== ""
    ) {
      if (typeof body.website !== "string") {
        return NextResponse.json(
          { error: "Enter a valid website URL." },
          { status: 400 }
        );
      }

      try {
        const parsedWebsite = new URL(body.website.trim());

        if (
          parsedWebsite.protocol !== "http:" &&
          parsedWebsite.protocol !== "https:"
        ) {
          throw new Error("Invalid website protocol.");
        }
      } catch {
        return NextResponse.json(
          {
            error:
              "Enter a valid website URL starting with https:// or http://.",
          },
          { status: 400 }
        );
      }
    }

    // Validate branding colors
    const validHexColor = /^#[0-9a-fA-F]{6}$/;

    for (const colorField of [
      "primaryColor",
      "secondaryColor",
      "accentColor",
    ] as const) {
      if (
        body[colorField] !== undefined &&
        (typeof body[colorField] !== "string" ||
          !validHexColor.test(body[colorField].trim()))
      ) {
        return NextResponse.json(
          { error: "Enter valid branding colors." },
          { status: 400 }
        );
      }
    }

    // Validate homepage design
    if (
      body.designPreset !== undefined &&
      !DESIGN_PRESETS.includes(
        body.designPreset as (typeof DESIGN_PRESETS)[number]
      )
    ) {
      return NextResponse.json(
        { error: "Please select a valid homepage design." },
        { status: 400 }
      );
    }

    // Validate school status
    if (
      body.status !== undefined &&
      body.status !== "ACTIVE" &&
      body.status !== "INACTIVE"
    ) {
      return NextResponse.json(
        { error: "Invalid school status." },
        { status: 400 }
      );
    }

    // Prepare school update data
    const data = {
      name:
        typeof body.name === "string"
          ? body.name.trim()
          : undefined,

      nameNe:
        typeof body.nameNe === "string"
          ? body.nameNe.trim() || null
          : undefined,

      slug:
        typeof body.slug === "string"
          ? body.slug.trim().toLowerCase()
          : undefined,

      email:
        body.email === null || body.email === ""
          ? null
          : typeof body.email === "string"
            ? body.email.trim().toLowerCase()
            : undefined,

      phone:
        typeof body.phone === "string"
          ? body.phone.trim() || null
          : undefined,

      website:
        body.website === null || body.website === ""
          ? null
          : typeof body.website === "string"
            ? body.website.trim() || null
            : undefined,

      address:
        typeof body.address === "string"
          ? body.address.trim() || null
          : undefined,

      addressNe:
        typeof body.addressNe === "string"
          ? body.addressNe.trim() || null
          : undefined,

      tagline:
        typeof body.tagline === "string"
          ? body.tagline.trim() || null
          : undefined,

      taglineNe:
        typeof body.taglineNe === "string"
          ? body.taglineNe.trim() || null
          : undefined,

      description:
        typeof body.description === "string"
          ? body.description.trim() || null
          : undefined,

      descriptionNe:
        typeof body.descriptionNe === "string"
          ? body.descriptionNe.trim() || null
          : undefined,

      logo:
        typeof body.logo === "string"
          ? body.logo.trim() || null
          : undefined,

      primaryColor:
        typeof body.primaryColor === "string"
          ? body.primaryColor.trim()
          : undefined,

      secondaryColor:
        typeof body.secondaryColor === "string"
          ? body.secondaryColor.trim()
          : undefined,

      accentColor:
        typeof body.accentColor === "string"
          ? body.accentColor.trim()
          : undefined,

      // Homepage design configuration
      designPreset:
        body.designPreset !== undefined
          ? body.designPreset
          : undefined,

      // Domain configuration
      subdomain:
        body.subdomain === null || body.subdomain === ""
          ? null
          : typeof body.subdomain === "string"
            ? body.subdomain.trim().toLowerCase()
            : undefined,

      customDomain:
        body.customDomain === null || body.customDomain === ""
          ? null
          : typeof body.customDomain === "string"
            ? body.customDomain.trim().toLowerCase()
            : undefined,

      status:
        body.status === "ACTIVE" || body.status === "INACTIVE"
          ? body.status
          : undefined,
    };

    const school = await prisma.school.update({
      where: { id },
      data,
    });

    return NextResponse.json({
      success: true,
      message: "School information updated successfully.",
      school,
    });
  } catch (error) {
    return errorResponse(error);
  }
}
