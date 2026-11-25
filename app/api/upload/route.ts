
import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { cloudinary } from "@/lib/cloudinary";

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
];

const ALLOWED_TYPES = [...ALLOWED_IMAGE_TYPES, "application/pdf"];

export async function POST(request: Request) {
  try {
    // 1. Verify the logged-in user
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user) {
      return NextResponse.json(
        { error: "Unauthorized. Please log in." },
        { status: 401 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        role: true,
        schoolId: true,
        school: {
          select: {
            status: true,
          },
        },
      },
    });

    if (
      !user ||
      !["SUPER_ADMIN", "SCHOOL_ADMIN", "EDITOR"].includes(user.role)
    ) {
      return NextResponse.json(
        { error: "You do not have permission to upload files." },
        { status: 403 }
      );
    }

    // 2. Read the upload request
    const formData = await request.formData();
    const file = formData.get("file");
    const requestedSchoolId = formData.get("schoolId");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Please select a file." },
        { status: 400 }
      );
    }

    // 3. Determine the destination school
    let targetSchoolId: string;

    if (user.role === "SUPER_ADMIN") {
      if (
        typeof requestedSchoolId !== "string" ||
        !requestedSchoolId.trim()
      ) {
        return NextResponse.json(
          { error: "Please specify the school for this upload." },
          { status: 400 }
        );
      }

      targetSchoolId = requestedSchoolId.trim();

      const targetSchool = await prisma.school.findUnique({
        where: { id: targetSchoolId },
        select: { id: true },
      });

      if (!targetSchool) {
        return NextResponse.json(
          { error: "The selected school does not exist." },
          { status: 404 }
        );
      }
    } else {
      if (!user.schoolId || !user.school) {
        return NextResponse.json(
          { error: "No school is assigned to this account." },
          { status: 403 }
        );
      }

      if (user.school.status !== "ACTIVE") {
        return NextResponse.json(
          { error: "This school account is currently inactive." },
          { status: 403 }
        );
      }

      // School users cannot choose another school's folder.
      targetSchoolId = user.schoolId;
    }

    // 4. Validate file type and size
    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json(
        {
          error: "Only JPG, PNG, WEBP, GIF, and PDF files are allowed.",
        },
        { status: 400 }
      );
    }

    if (file.size === 0 || file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: "File must be smaller than 5 MB." },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());

    // 5. Verify the actual file signature
    const isPdf = file.type === "application/pdf";

    const validPdf =
      isPdf && buffer.subarray(0, 5).toString() === "%PDF-";

    const validJpeg =
      file.type === "image/jpeg" &&
      buffer[0] === 0xff &&
      buffer[1] === 0xd8 &&
      buffer[2] === 0xff;

    const validPng =
      file.type === "image/png" &&
      buffer.subarray(0, 8).equals(
        Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
      );

    const validWebp =
      file.type === "image/webp" &&
      buffer.toString("ascii", 0, 4) === "RIFF" &&
      buffer.toString("ascii", 8, 12) === "WEBP";

    const validGif =
      file.type === "image/gif" &&
      ["GIF87a", "GIF89a"].includes(
        buffer.toString("ascii", 0, 6)
      );

    if (
      !validPdf &&
      !validJpeg &&
      !validPng &&
      !validWebp &&
      !validGif
    ) {
      return NextResponse.json(
        { error: "The selected file is not a valid supported file." },
        { status: 400 }
      );
    }

    // 6. Upload into the correct school's Cloudinary folder
    const schoolFolder = `eduvista/schools/${targetSchoolId}`;

    const result = await new Promise<{
      secure_url: string;
      public_id: string;
    }>((resolve, reject) => {
      const uploadOptions = isPdf
        ? {
            folder: schoolFolder,
            public_id: `document-${randomUUID()}.pdf`,
            resource_type: "raw" as const,
          }
        : {
            folder: schoolFolder,
            resource_type: "image" as const,
          };

      const uploadStream = cloudinary.uploader.upload_stream(
        uploadOptions,
        (
          error: Error | undefined,
          result: { secure_url: string; public_id: string } | undefined
        ) => {
          if (error || !result) {
            reject(error || new Error("Cloudinary upload failed."));
            return;
          }

          resolve({
            secure_url: result.secure_url,
            public_id: result.public_id,
          });
        }
      );

      uploadStream.end(buffer);
    });

    // 7. Return uploaded file details
    return NextResponse.json({
      message: "File uploaded successfully.",
      url: result.secure_url,
      publicId: result.public_id,
      fileName: file.name,
      fileType: isPdf ? "pdf" : "image",
    });
  } catch (error) {
    console.error("Cloudinary upload error:", error);

    return NextResponse.json(
      { error: "Unable to upload file. Please try again." },
      { status: 500 }
    );
  }
}
