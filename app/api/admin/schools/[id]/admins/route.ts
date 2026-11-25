
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireSuperAdmin } from "@/lib/require-super-admin";
import { provisioningAuth } from "@/lib/provisioning-auth";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function POST(
  request: NextRequest,
  { params }: RouteContext
) {
  try {
    await requireSuperAdmin();

    const { id } = await params;
    const body = await request.json();

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { error: "Invalid request data." },
        { status: 400 }
      );
    }

    const name =
      typeof body.name === "string" ? body.name.trim() : "";

    const email =
      typeof body.email === "string"
        ? body.email.trim().toLowerCase()
        : "";

    const password =
      typeof body.password === "string" ? body.password : "";

      const role =
  body.role === "EDITOR" ? "EDITOR" : "SCHOOL_ADMIN";

    if (!name) {
      return NextResponse.json(
        { error: "Administrator name is required." },
        { status: 400 }
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Enter a valid email address." },
        { status: 400 }
      );
    }

    if (password.length < 12) {
      return NextResponse.json(
        { error: "Password must be at least 12 characters." },
        { status: 400 }
      );
    }

    const school = await prisma.school.findUnique({
      where: { id },
      select: { id: true, name: true },
    });

    if (!school) {
      return NextResponse.json(
        { error: "School not found." },
        { status: 404 }
      );
    }

    const existingUser = await prisma.user.findUnique({
      where: { email },
      select: { id: true },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    // Create the account through the private provisioning instance.
    await provisioningAuth.api.signUpEmail({
      body: {
        name,
        email,
        password,
      },
    });

    // Connect the new account to this school.
    const administrator = await prisma.user.update({
      where: { email },
      data: {
        role,
        schoolId: school.id,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "School administrator created successfully.",
        administrator,
      },
      { status: 201 }
    );
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "";

    if (message.startsWith("Unauthorized")) {
      return NextResponse.json(
        { error: message },
        { status: 401 }
      );
    }

    if (message.toLowerCase().includes("permission")) {
      return NextResponse.json(
        { error: message },
        { status: 403 }
      );
    }

    console.error("Create school administrator error:", error);

    return NextResponse.json(
      {
        error:
          "Something went wrong while creating the administrator.",
      },
      { status: 500 }
    );
  }
}
