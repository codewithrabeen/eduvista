
"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdminSchool } from "@/lib/admin-auth";

export type GalleryFormState = {
  success: boolean;
  message: string;
};

const CONTENT_ROLES = [
  "SUPER_ADMIN",
  "SCHOOL_ADMIN",
  "EDITOR",
] as const;

function getGalleryData(formData: FormData) {
  const imageUrl = String(formData.get("imageUrl") ?? "").trim();
  const displayOrderValue = String(
    formData.get("displayOrder") ?? ""
  ).trim();

  const displayOrder =
    displayOrderValue === "" ? 0 : Number(displayOrderValue);

  if (!imageUrl) {
    throw new Error("Please upload an image before saving.");
  }

  if (!Number.isInteger(displayOrder) || displayOrder < 0) {
    throw new Error("Display order must be a valid non-negative number.");
  }

  return {
    title: String(formData.get("title") ?? "").trim() || null,
    titleNe: String(formData.get("titleNe") ?? "").trim() || null,
    description: String(formData.get("description") ?? "").trim() || null,
    imageUrl,
    category: String(formData.get("category") ?? "").trim() || null,
    displayOrder,
    isPublished:
      formData.get("isPublished") === "on" ||
      formData.get("isPublished") === "true",
  };
}

function getErrorMessage(error: unknown) {
  return error instanceof Error
    ? error.message
    : "Something went wrong. Please try again.";
}

export async function createGalleryItem(
  _previousState: GalleryFormState,
  formData: FormData
): Promise<GalleryFormState> {
  try {
    const { schoolId } = await requireAdminSchool(CONTENT_ROLES);
    const data = getGalleryData(formData);

    await prisma.galleryItem.create({
      data: {
        ...data,
        schoolId,
      },
    });

    revalidatePath("/admin/dashboard/gallery");
    revalidatePath("/");

    return {
      success: true,
      message: "Gallery image added successfully.",
    };
  } catch (error) {
    console.error("Gallery creation error:", error);

    return {
      success: false,
      message: getErrorMessage(error),
    };
  }
}

export async function updateGalleryItem(
  id: string,
  _previousState: GalleryFormState,
  formData: FormData
): Promise<GalleryFormState> {
  try {
    const { schoolId } = await requireAdminSchool(CONTENT_ROLES);

    if (!id) {
      throw new Error("Gallery item ID is required.");
    }

    const data = getGalleryData(formData);

    const result = await prisma.galleryItem.updateMany({
      where: { id, schoolId },
      data,
    });

    if (result.count !== 1) {
      throw new Error("Gallery item not found or access denied.");
    }

    revalidatePath("/admin/dashboard/gallery");
    revalidatePath("/");

    return {
      success: true,
      message: "Gallery image updated successfully.",
    };
  } catch (error) {
    console.error("Gallery update error:", error);

    return {
      success: false,
      message: getErrorMessage(error),
    };
  }
}

export async function deleteGalleryItem(id: string) {
  const { schoolId } = await requireAdminSchool(CONTENT_ROLES);

  const result = await prisma.galleryItem.deleteMany({
    where: { id, schoolId },
  });

  if (result.count !== 1) {
    throw new Error("Gallery item not found or access denied.");
  }

  revalidatePath("/admin/dashboard/gallery");
  revalidatePath("/");
}
