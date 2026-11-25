
"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdminSchool } from "@/lib/admin-auth";

export type StoryFormState = {
  success: boolean;
  message: string;
};

const CONTENT_ROLES = [
  "SUPER_ADMIN",
  "SCHOOL_ADMIN",
  "EDITOR",
] as const;

function getStoryData(formData: FormData) {
  const title = String(formData.get("title") ?? "").trim();
  const videoUrl = String(formData.get("videoUrl") ?? "").trim();
  const displayOrderInput = String(
    formData.get("displayOrder") ?? ""
  ).trim();

  const displayOrder =
    displayOrderInput === "" ? 0 : Number(displayOrderInput);

  if (!title) {
    throw new Error("Story title is required.");
  }

  if (!videoUrl) {
    throw new Error("Video URL is required.");
  }

  if (!Number.isInteger(displayOrder) || displayOrder < 0) {
    throw new Error("Display order must be a valid non-negative number.");
  }

  return {
    title,
    titleNe: String(formData.get("titleNe") ?? "").trim() || null,
    description:
      String(formData.get("description") ?? "").trim() || null,
    descriptionNe:
      String(formData.get("descriptionNe") ?? "").trim() || null,
    videoUrl,
    thumbnail: String(formData.get("thumbnail") ?? "").trim() || null,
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

export async function createStory(
  _prevState: StoryFormState,
  formData: FormData
): Promise<StoryFormState> {
  try {
    const { schoolId } = await requireAdminSchool(CONTENT_ROLES);
    const data = getStoryData(formData);

    await prisma.schoolStory.create({
      data: {
        ...data,
        schoolId,
      },
    });

    revalidatePath("/admin/dashboard/stories");
    revalidatePath("/");

    return {
      success: true,
      message: "Story created successfully.",
    };
  } catch (error) {
    return {
      success: false,
      message: getErrorMessage(error),
    };
  }
}

export async function updateStory(
  id: string,
  _prevState: StoryFormState,
  formData: FormData
): Promise<StoryFormState> {
  try {
    const { schoolId } = await requireAdminSchool(CONTENT_ROLES);

    if (!id) {
      throw new Error("Story ID is required.");
    }

    const data = getStoryData(formData);

    const result = await prisma.schoolStory.updateMany({
      where: { id, schoolId },
      data,
    });

    if (result.count !== 1) {
      throw new Error("Story not found or access denied.");
    }

    revalidatePath("/admin/dashboard/stories");
    revalidatePath("/");

    return {
      success: true,
      message: "Story updated successfully.",
    };
  } catch (error) {
    return {
      success: false,
      message: getErrorMessage(error),
    };
  }
}

export async function deleteStory(id: string) {
  const { schoolId } = await requireAdminSchool(CONTENT_ROLES);

  const result = await prisma.schoolStory.deleteMany({
    where: { id, schoolId },
  });

  if (result.count !== 1) {
    throw new Error("Story not found or access denied.");
  }

  revalidatePath("/admin/dashboard/stories");
  revalidatePath("/");
}
