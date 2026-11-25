
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireSuperAdmin } from "@/lib/require-super-admin";

type BrandingUpdate = {
  logo?: string | null;
  favicon?: string | null;
};

function isValidCloudinaryUrl(value: unknown): value is string {
  if (typeof value !== "string" || value.length > 2048) {
    return false;
  }

  try {
    const url = new URL(value);

    return (
      url.protocol === "https:" &&
      url.hostname === "res.cloudinary.com"
    );
  } catch {
    return false;
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireSuperAdmin();

    const { id } = await params;

    if (!id) {
      return NextResponse.json(
        { error: "School ID is required." },
        { status: 400 }
      );
    }

    const body = (await request.json()) as BrandingUpdate;

    const hasLogo = Object.prototype.hasOwnProperty.call(body, "logo");
    const hasFavicon = Object.prototype.hasOwnProperty.call(body, "favicon");

    if (!hasLogo && !hasFavicon) {
      return NextResponse.json(
        { error: "No branding fields were provided." },
        { status: 400 }
      );
    }

    if (
      (hasLogo && body.logo !== null && !isValidCloudinaryUrl(body.logo)) ||
      (hasFavicon &&
        body.favicon !== null &&
        !isValidCloudinaryUrl(body.favicon))
    ) {
      return NextResponse.json(
        { error: "Please provide valid Cloudinary image URLs." },
        { status: 400 }
      );
    }

    const school = await prisma.school.update({
      where: { id },
      data: {
        ...(hasLogo ? { logo: body.logo } : {}),
        ...(hasFavicon ? { favicon: body.favicon } : {}),
      },
      select: {
        id: true,
        name: true,
        logo: true,
        favicon: true,
      },
    });

    return NextResponse.json({
      success: true,
      school,
    });
  } catch (error) {
    console.error("School branding update error:", error);

    return NextResponse.json(
      { error: "Failed to update school branding." },
      { status: 500 }
    );
  }
}
