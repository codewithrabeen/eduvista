"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdminSchool } from "@/lib/admin-auth";

export type NoticeFormState = {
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

function getErrorMessage(error: unknown) {
  return error instanceof Error
    ? error.message
    : "Something went wrong. Please try again.";
}

export async function createNotice(
  _prevState: NoticeFormState,
  formData: FormData
): Promise<NoticeFormState> {
  try {
    const { schoolId } = await requireAdminSchool(CONTENT_ROLES);

    const title = getText(formData, "title");
    const content = getText(formData, "content");
    const titleNe = getText(formData, "titleNe");
    const contentNe = getText(formData, "contentNe");
    const category = getText(formData, "category");
    const categoryNe = getText(formData, "categoryNe");
    const image = getText(formData, "image");
    const attachmentUrl = getText(formData, "attachmentUrl");
    const attachmentName = getText(formData, "attachmentName");
    const status = getText(formData, "status");

    if (!title || !content) {
      return {
        success: false,
        message: "Notice title and content are required.",
      };
    }

    if (!["DRAFT", "PUBLISHED"].includes(status)) {
      return {
        success: false,
        message: "Invalid notice status.",
      };
    }

    await prisma.notice.create({
      data: {
        title,
        content,
        titleNe: titleNe || null,
        contentNe: contentNe || null,
        category: category || null,
        categoryNe: categoryNe || null,
        image: image || null,
        attachmentUrl: attachmentUrl || null,
        attachmentName: attachmentName || null,
        status: status as "DRAFT" | "PUBLISHED",
        publishedAt: status === "PUBLISHED" ? new Date() : null,
        schoolId,
      },
    });

    revalidatePath("/admin/dashboard/notices");
    revalidatePath("/");

    return {
      success: true,
      message: "Notice created successfully!",
    };
  } catch (error) {
    console.error("Create notice failed:", error);

    return {
      success: false,
      message: getErrorMessage(error),
    };
  }
}

export async function updateNotice(
  id: string,
  _prevState: NoticeFormState,
  formData: FormData
): Promise<NoticeFormState> {
  try {
    const { schoolId } = await requireAdminSchool(CONTENT_ROLES);

    const title = getText(formData, "title");
    const content = getText(formData, "content");
    const titleNe = getText(formData, "titleNe");
    const contentNe = getText(formData, "contentNe");
    const category = getText(formData, "category");
    const categoryNe = getText(formData, "categoryNe");
    const image = getText(formData, "image");
    const attachmentUrl = getText(formData, "attachmentUrl");
    const attachmentName = getText(formData, "attachmentName");
    const status = getText(formData, "status");

    if (!id || !title || !content) {
      return {
        success: false,
        message: "Notice ID, title and content are required.",
      };
    }

    if (!["DRAFT", "PUBLISHED"].includes(status)) {
      return {
        success: false,
        message: "Invalid notice status.",
      };
    }

    const existing = await prisma.notice.findFirst({
      where: { id, schoolId },
      select: { publishedAt: true },
    });

    if (!existing) {
      return {
        success: false,
        message: "Notice not found or access denied.",
      };
    }

    const result = await prisma.notice.updateMany({
      where: { id, schoolId },
      data: {
        title,
        content,
        titleNe: titleNe || null,
        contentNe: contentNe || null,
        category: category || null,
        categoryNe: categoryNe || null,
        image: image || null,
        attachmentUrl: attachmentUrl || null,
        attachmentName: attachmentName || null,
        status: status as "DRAFT" | "PUBLISHED",
        publishedAt:
          status === "PUBLISHED"
            ? existing.publishedAt ?? new Date()
            : null,
      },
    });

    if (result.count !== 1) {
      return {
        success: false,
        message: "Notice not found or access denied.",
      };
    }

    revalidatePath("/admin/dashboard/notices");
    revalidatePath("/");

    return {
      success: true,
      message: "Notice updated successfully!",
    };
  } catch (error) {
    console.error("Update notice failed:", error);

    return {
      success: false,
      message: getErrorMessage(error),
    };
  }
}

export async function deleteNotice(id: string) {
  const { schoolId } = await requireAdminSchool(CONTENT_ROLES);

  const result = await prisma.notice.deleteMany({
    where: { id, schoolId },
  });

  if (result.count !== 1) {
    throw new Error("Notice not found or access denied.");
  }

  revalidatePath("/admin/dashboard/notices");
  revalidatePath("/");
}