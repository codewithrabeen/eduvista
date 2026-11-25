
"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdminSchool } from "@/lib/admin-auth";

export type FacultyFormState = {
  success: boolean;
  message: string;
};

const CONTENT_ROLES = [
  "SUPER_ADMIN",
  "SCHOOL_ADMIN",
  "EDITOR",
] as const;

function getText(formData: FormData, field: string) {
  return String(formData.get(field) ?? "").trim();
}

function getFacultyData(formData: FormData) {
  const name = getText(formData, "name");
  const position = getText(formData, "position");
  const displayOrderValue = getText(formData, "displayOrder");
  const displayOrder =
    displayOrderValue === "" ? 0 : Number(displayOrderValue);

  if (!name || !position) {
    throw new Error("Name and position are required.");
  }

  if (!Number.isInteger(displayOrder) || displayOrder < 0) {
    throw new Error("Display order must be a valid non-negative number.");
  }

  return {
    name,
    nameNe: getText(formData, "nameNe") || null,
    position,
    positionNe: getText(formData, "positionNe") || null,
    qualification: getText(formData, "qualification") || null,
    biography: getText(formData, "biography") || null,
    photo: getText(formData, "photo") || null,
    displayOrder,
    isActive:
      formData.get("isActive") === "on" ||
      formData.get("isActive") === "true",
  };
}

function getErrorMessage(error: unknown) {
  return error instanceof Error
    ? error.message
    : "Something went wrong. Please try again.";
}

export async function createFaculty(
  _prevState: FacultyFormState,
  formData: FormData
): Promise<FacultyFormState> {
  try {
    const { schoolId } = await requireAdminSchool(CONTENT_ROLES);
    const data = getFacultyData(formData);

    await prisma.faculty.create({
      data: {
        ...data,
        schoolId,
      },
    });

    revalidatePath("/admin/dashboard/faculty");
    revalidatePath("/");

    return {
      success: true,
      message: "Faculty member added successfully.",
    };
  } catch (error) {
    return {
      success: false,
      message: getErrorMessage(error),
    };
  }
}

export async function updateFaculty(
  id: string,
  _prevState: FacultyFormState,
  formData: FormData
): Promise<FacultyFormState> {
  try {
    const { schoolId } = await requireAdminSchool(CONTENT_ROLES);

    if (!id) {
      throw new Error("Faculty member ID is required.");
    }

    const data = getFacultyData(formData);

    const result = await prisma.faculty.updateMany({
      where: { id, schoolId },
      data,
    });

    if (result.count !== 1) {
      throw new Error("Faculty member not found or access denied.");
    }

    revalidatePath("/admin/dashboard/faculty");
    revalidatePath("/");

    return {
      success: true,
      message: "Faculty details updated successfully.",
    };
  } catch (error) {
    return {
      success: false,
      message: getErrorMessage(error),
    };
  }
}

export async function deleteFaculty(id: string) {
  const { schoolId } = await requireAdminSchool(CONTENT_ROLES);

  const result = await prisma.faculty.deleteMany({
    where: { id, schoolId },
  });

  if (result.count !== 1) {
    throw new Error("Faculty member not found or access denied.");
  }

  revalidatePath("/admin/dashboard/faculty");
  revalidatePath("/");
}
