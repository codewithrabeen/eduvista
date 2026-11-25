
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { resolvePublicSchool } from "@/lib/public-school";

// Basic process-level rate limit.
// For production serverless deployment, replace with shared Redis-based limiting.
const RATE_LIMIT_WINDOW = 15 * 60 * 1000;
const MAX_REQUESTS = 5;

const rateLimitStore = new Map<
  string,
  { count: number; resetAt: number }
>();

function isRateLimited(key: string): boolean {
  const now = Date.now();

  // Remove expired entries.
  for (const [storedKey, value] of rateLimitStore.entries()) {
    if (value.resetAt <= now) {
      rateLimitStore.delete(storedKey);
    }
  }

  const current = rateLimitStore.get(key);

  if (!current || current.resetAt <= now) {
    rateLimitStore.set(key, {
      count: 1,
      resetAt: now + RATE_LIMIT_WINDOW,
    });
    return false;
  }

  if (current.count >= MAX_REQUESTS) {
    return true;
  }

  current.count += 1;
  return false;
}

function getString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

export async function POST(request: NextRequest) {
  try {
    // 1. Resolve the school from the incoming domain.
    const school = await resolvePublicSchool(request);

    if (!school || school.status !== "ACTIVE") {
      return NextResponse.json(
        { error: "Admissions are currently unavailable." },
        { status: 404 }
      );
    }

    // 2. Basic rate limiting, scoped to this school and IP.
    const forwardedFor = request.headers.get("x-forwarded-for");
    const ip =
      forwardedFor?.split(",")[0]?.trim() ||
      request.headers.get("x-real-ip") ||
      "unknown";

    const rateLimitKey = `${school.id}:${ip}`;

    if (isRateLimited(rateLimitKey)) {
      return NextResponse.json(
        { error: "Too many submissions. Please try again later." },
        {
          status: 429,
          headers: { "Retry-After": "900" },
        }
      );
    }

    // 3. Parse and validate JSON.
    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid request data." },
        { status: 400 }
      );
    }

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

    const data = body as Record<string, unknown>;

    // 4. Honeypot spam protection.
    // Real visitors should leave this field empty.
    if (getString(data.website)) {
      return NextResponse.json(
        {
          success: true,
          message: "Your admission enquiry has been submitted successfully.",
        },
        { status: 201 }
      );
    }

    // 5. Read form fields.
    const studentName = getString(data.studentName);
    const studentNameNe = getString(data.studentNameNe);
    const parentName = getString(data.parentName);
    const email = getString(data.email).toLowerCase();
    const phone = getString(data.phone);
    const grade = getString(data.grade);
    const message = getString(data.message);

    // 6. Validate required fields.
    if (
      !studentName ||
      !parentName ||
      !email ||
      !phone ||
      !grade
    ) {
      return NextResponse.json(
        { error: "Please complete all required fields." },
        { status: 400 }
      );
    }

    // 7. Validate field lengths.
    if (
      studentName.length > 100 ||
      studentNameNe.length > 100 ||
      parentName.length > 100 ||
      email.length > 254 ||
      phone.length > 30 ||
      grade.length > 50 ||
      message.length > 2000
    ) {
      return NextResponse.json(
        { error: "One or more fields exceed the allowed length." },
        { status: 400 }
      );
    }

    // 8. Validate email and phone.
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phoneRegex = /^[+()\d\s.-]{7,30}$/;

    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    if (!phoneRegex.test(phone)) {
      return NextResponse.json(
        { error: "Please enter a valid phone number." },
        { status: 400 }
      );
    }

    // 9. Save admission enquiry under the resolved school.
    await prisma.admissionInquiry.create({
      data: {
        studentName,
        studentNameNe: studentNameNe || null,
        parentName,
        email,
        phone,
        grade,
        message: message || null,
        schoolId: school.id,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Your admission enquiry has been submitted successfully.",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Public admissions API error:", error);

    return NextResponse.json(
      {
        error: "Unable to submit your admission enquiry. Please try again.",
      },
      { status: 500 }
    );
  }
}
