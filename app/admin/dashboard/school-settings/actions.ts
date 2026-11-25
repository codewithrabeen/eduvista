
"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdminSchool } from "@/lib/admin-auth";

export type SettingsState = {
  success: boolean;
  message: string;
};

const SETTINGS_ROLES = [
  "SUPER_ADMIN",
  "SCHOOL_ADMIN",
] as const;

function getText(formData: FormData, field: string) {
  return String(formData.get(field) ?? "").trim();
}

export async function updateSchoolSettings(
  _prevState: SettingsState,
  formData: FormData
): Promise<SettingsState> {
  try {
    const { schoolId } = await requireAdminSchool(SETTINGS_ROLES);

    const name = getText(formData, "name");

    if (!name) {
      return {
        success: false,
        message: "School name is required.",
      };
    }

    const primaryColor = getText(formData, "primaryColor") || "#14532D";
    const secondaryColor = getText(formData, "secondaryColor") || "#FFFFFF";
    const accentColor = getText(formData, "accentColor") || "#FACC15";

    const validColor = /^#[0-9A-Fa-f]{6}$/;

    if (
      !validColor.test(primaryColor) ||
      !validColor.test(secondaryColor) ||
      !validColor.test(accentColor)
    ) {
      return {
        success: false,
        message: "Please enter valid website colors.",
      };
    }

    const result = await prisma.school.updateMany({
      where: { id: schoolId },
      data: {
        name,
        nameNe: getText(formData, "nameNe") || null,
        tagline: getText(formData, "tagline") || null,
        taglineNe: getText(formData, "taglineNe") || null,
        description: getText(formData, "description") || null,
        descriptionNe: getText(formData, "descriptionNe") || null,

        // Footer content
        footerDescription: getText(formData, "footerDescription") || null,
        footerDescriptionNe: getText(formData, "footerDescriptionNe") || null,

        logo: getText(formData, "logo") || "/school-logo.png",
        favicon: getText(formData, "favicon") || null,

        heroImage: getText(formData, "heroImage") || null,
aboutImage: getText(formData, "aboutImage") || null,
campusLifeImage: getText(formData, "campusLifeImage") || null,

        primaryColor,
        secondaryColor,
        accentColor,

        address: getText(formData, "address") || null,
        addressNe: getText(formData, "addressNe") || null,
        phone: getText(formData, "phone") || null,
        email: getText(formData, "email") || null,
        website: getText(formData, "website") || null,

        facebookUrl: getText(formData, "facebookUrl") || null,
        instagramUrl: getText(formData, "instagramUrl") || null,
        youtubeUrl: getText(formData, "youtubeUrl") || null,
        tiktokUrl: getText(formData, "tiktokUrl") || null,

        mapEmbedUrl: getText(formData, "mapEmbedUrl") || null,
        seoTitle: getText(formData, "seoTitle") || null,
        seoDescription: getText(formData, "seoDescription") || null,
      },
    });

    if (result.count !== 1) {
      throw new Error("School not found.");
    }

    revalidatePath("/admin/dashboard/school-settings");
    revalidatePath("/admin/dashboard");
    revalidatePath("/");

    return {
      success: true,
      message: "Settings saved successfully!",
    };
  } catch (error) {
    console.error("School settings update failed:", error);

    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Something went wrong while saving settings.",
    };
  }
}
