
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireSuperAdmin } from "@/lib/require-super-admin";
import { provisioningAuth } from "@/lib/provisioning-auth";

const DESIGN_PRESETS = [
  "premium-modern",
  "traditional-academic",
  "modern-vibrant",
] as const;

function getErrorResponse(error: unknown) {
  const message =
    error instanceof Error ? error.message : "Something went wrong.";

  if (message.startsWith("Unauthorized")) {
    return NextResponse.json({ error: message }, { status: 401 });
  }

  if (message.toLowerCase().includes("permission")) {
    return NextResponse.json({ error: message }, { status: 403 });
  }

  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "P2002"
  ) {
    return NextResponse.json(
      {
        error:
          "A school with this slug, domain, or email already exists.",
      },
      { status: 409 }
    );
  }

  console.error("School API error:", error);

  return NextResponse.json(
    {
      error: "Something went wrong while processing the request.",
    },
    { status: 500 }
  );
}

// GET: List all schools
export async function GET() {
  try {
    await requireSuperAdmin();

    const schools = await prisma.school.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        nameNe: true,
        slug: true,
        subdomain: true,
        customDomain: true,
        email: true,
        phone: true,
        status: true,
        createdAt: true,
        _count: {
          select: {
            users: true,
          },
        },
      },
    });

    return NextResponse.json({
      schools,
      total: schools.length,
    });
  } catch (error) {
    return getErrorResponse(error);
  }
}

// POST: Create a school and its first administrator
export async function POST(request: NextRequest) {
  let schoolId: string | null = null;
  let adminId: string | null = null;

  try {
    await requireSuperAdmin();

    const body = await request.json();

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { error: "Invalid request data." },
        { status: 400 }
      );
    }

    // Basic school information
    const name = String(body.name ?? "").trim();
    const nameNe = String(body.nameNe ?? "").trim() || null;
    const slug = String(body.slug ?? "").trim().toLowerCase();

    const tagline = String(body.tagline ?? "").trim() || null;
    const taglineNe = String(body.taglineNe ?? "").trim() || null;

    // Contact information
    const schoolEmail =
      String(body.schoolEmail ?? "").trim().toLowerCase() || null;

    const phone = String(body.phone ?? "").trim() || null;
    const website = String(body.website ?? "").trim() || null;
    const address = String(body.address ?? "").trim() || null;
    const addressNe = String(body.addressNe ?? "").trim() || null;

    // Branding information
    const logo = String(body.logo ?? "").trim() || null;
    const favicon = String(body.favicon ?? "").trim() || null;

    const primaryColor = String(
      body.primaryColor ?? "#14532D"
    ).trim();

    const secondaryColor = String(
      body.secondaryColor ?? "#FFFFFF"
    ).trim();

    const accentColor = String(
      body.accentColor ?? "#FACC15"
    ).trim();

    // Homepage design
    const designPreset = String(
      body.designPreset ?? "premium-modern"
    ).trim();

    const designSettings = body.designSettings ?? null;

    // Domain configuration
    const subdomain =
      String(body.subdomain ?? "").trim().toLowerCase() || null;

    const customDomain =
      String(body.customDomain ?? "").trim().toLowerCase() || null;

    // First administrator information
    const adminName = String(body.adminName ?? "").trim();

    const adminEmail = String(body.adminEmail ?? "")
      .trim()
      .toLowerCase();

    const adminPassword = String(body.adminPassword ?? "");

    // Validate school name
    if (!name) {
      return NextResponse.json(
        { error: "School name is required." },
        { status: 400 }
      );
    }

    // Validate slug
    if (
      !slug ||
      slug.length > 60 ||
      !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)
    ) {
      return NextResponse.json(
        {
          error:
            "Enter a valid URL slug using lowercase letters, numbers and hyphens.",
        },
        { status: 400 }
      );
    }

    // Validate selected homepage design
    if (
      !DESIGN_PRESETS.includes(
        designPreset as (typeof DESIGN_PRESETS)[number]
      )
    ) {
      return NextResponse.json(
        { error: "Please select a valid homepage design." },
        { status: 400 }
      );
    }

    // Validate design settings
    if (
      designSettings !== null &&
      (typeof designSettings !== "object" ||
        Array.isArray(designSettings))
    ) {
      return NextResponse.json(
        { error: "Invalid homepage design settings." },
        { status: 400 }
      );
    }

    // Validate subdomain
    if (
      subdomain &&
      !/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(subdomain)
    ) {
      return NextResponse.json(
        { error: "Enter a valid subdomain." },
        { status: 400 }
      );
    }

    // Validate custom domain
    if (
      customDomain &&
      !/^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(
        customDomain
      )
    ) {
      return NextResponse.json(
        {
          error:
            "Enter a valid custom domain, without https:// or a path.",
        },
        { status: 400 }
      );
    }

    // Validate school email
    if (
      schoolEmail &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(schoolEmail)
    ) {
      return NextResponse.json(
        { error: "Enter a valid school contact email." },
        { status: 400 }
      );
    }

    // Validate website URL
    if (website) {
      try {
        const parsedWebsite = new URL(website);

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

    // Validate logo and favicon URLs
    for (const [fieldName, fieldValue] of [
      ["Logo", logo],
      ["Favicon", favicon],
    ] as const) {
      if (fieldValue) {
        try {
          const parsedUrl = new URL(fieldValue);

          if (
            parsedUrl.protocol !== "http:" &&
            parsedUrl.protocol !== "https:"
          ) {
            throw new Error("Invalid URL protocol.");
          }
        } catch {
          return NextResponse.json(
            {
              error: `${fieldName} must be a valid URL starting with https:// or http://.`,
            },
            { status: 400 }
          );
        }
      }
    }

    // Validate branding colors
    const validHexColor = /^#[0-9a-fA-F]{6}$/;

    if (
      !validHexColor.test(primaryColor) ||
      !validHexColor.test(secondaryColor) ||
      !validHexColor.test(accentColor)
    ) {
      return NextResponse.json(
        { error: "Enter valid branding colors." },
        { status: 400 }
      );
    }

    // Validate administrator information
    if (!adminName) {
      return NextResponse.json(
        { error: "Administrator name is required." },
        { status: 400 }
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(adminEmail)) {
      return NextResponse.json(
        { error: "Enter a valid administrator email." },
        { status: 400 }
      );
    }

    if (adminPassword.length < 12) {
      return NextResponse.json(
        {
          error:
            "Administrator password must contain at least 12 characters.",
        },
        { status: 400 }
      );
    }

    // Check whether administrator email is already registered
    const existingUser = await prisma.user.findUnique({
      where: { email: adminEmail },
      select: { id: true },
    });

    if (existingUser) {
      return NextResponse.json(
        {
          error:
            "This administrator email is already registered.",
        },
        { status: 409 }
      );
    }

    // Create the school with all submitted information
    const school = await prisma.school.create({
      data: {
        name,
        nameNe,
        slug,

        tagline,
        taglineNe,

        email: schoolEmail,
        phone,
        website,
        address,
        addressNe,

        logo,
        favicon,

        primaryColor,
        secondaryColor,
        accentColor,

        designPreset,
        designSettings,

        subdomain,
        customDomain,
      },
      select: {
        id: true,
        name: true,
        nameNe: true,
        slug: true,
        subdomain: true,
        customDomain: true,
        email: true,
        phone: true,
        website: true,
        address: true,
        addressNe: true,
        tagline: true,
        taglineNe: true,
        logo: true,
        favicon: true,
        primaryColor: true,
        secondaryColor: true,
        accentColor: true,
        designPreset: true,
        designSettings: true,
        status: true,
      },
    });

    schoolId = school.id;

    // Create the first administrator through Better Auth
    const result = await provisioningAuth.api.signUpEmail({
      body: {
        name: adminName,
        email: adminEmail,
        password: adminPassword,
      },
    });

    if (!result.user) {
      throw new Error("Administrator account creation failed.");
    }

    adminId = result.user.id;

    // Connect administrator to the newly created school
    await prisma.user.update({
      where: { id: adminId },
      data: {
        role: "SCHOOL_ADMIN",
        schoolId: school.id,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "School and administrator created successfully.",
        school,
        administrator: {
          id: adminId,
          name: adminName,
          email: adminEmail,
          role: "SCHOOL_ADMIN",
        },
      },
      { status: 201 }
    );
  } catch (error) {
    // Clean up created records if onboarding fails
    try {
      if (adminId) {
        await prisma.user.deleteMany({
          where: { id: adminId },
        });
      }

      if (schoolId) {
        await prisma.school.deleteMany({
          where: { id: schoolId },
        });
      }
    } catch (cleanupError) {
      console.error(
        "School onboarding cleanup failed:",
        cleanupError
      );
    }

    return getErrorResponse(error);
  }
}
