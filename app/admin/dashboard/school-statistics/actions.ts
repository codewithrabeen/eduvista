
"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdminSchool } from "@/lib/admin-auth";

export type StatisticFormState = {
  success: boolean;
  message: string;
};

const CONTENT_ROLES = [
  "SUPER_ADMIN",
  "SCHOOL_ADMIN",
  "EDITOR",
] as const;

function getStatisticData(formData: FormData) {
  const label = String(formData.get("label") ?? "").trim();
  const valueInput = String(formData.get("value") ?? "").trim();
  const displayOrderInput = String(
    formData.get("displayOrder") ?? ""
  ).trim();

  const value = Number(valueInput);
  const displayOrder =
    displayOrderInput === "" ? 0 : Number(displayOrderInput);

  if (!label) {
    throw new Error("Statistic label is required.");
  }

  if (
    valueInput === "" ||
    !Number.isInteger(value) ||
    value < 0
  ) {
    throw new Error("Value must be a valid non-negative integer.");
  }

  if (!Number.isInteger(displayOrder) || displayOrder < 0) {
    throw new Error("Display order must be a valid non-negative number.");
  }

  return {
    label,
    labelNe: String(formData.get("labelNe") ?? "").trim() || null,
    value,
    suffix: String(formData.get("suffix") ?? "").trim() || null,
    icon: String(formData.get("icon") ?? "").trim() || null,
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

export async function createStatistic(
  _prevState: StatisticFormState,
  formData: FormData
): Promise<StatisticFormState> {
  try {
    const { schoolId } = await requireAdminSchool(CONTENT_ROLES);
    const data = getStatisticData(formData);

    await prisma.schoolStatistic.create({
      data: {
        ...data,
        schoolId,
      },
    });

    revalidatePath("/admin/dashboard/school-statistics");
    revalidatePath("/");

    return {
      success: true,
      message: "Statistic created successfully.",
    };
  } catch (error) {
    return {
      success: false,
      message: getErrorMessage(error),
    };
  }
}

export async function updateStatistic(
  id: string,
  _prevState: StatisticFormState,
  formData: FormData
): Promise<StatisticFormState> {
  try {
    const { schoolId } = await requireAdminSchool(CONTENT_ROLES);

    if (!id) {
      throw new Error("Statistic ID is required.");
    }

    const data = getStatisticData(formData);

    const result = await prisma.schoolStatistic.updateMany({
      where: {
        id,
        schoolId,
      },
      data,
    });

    if (result.count !== 1) {
      throw new Error("Statistic not found or access denied.");
    }

    revalidatePath("/admin/dashboard/school-statistics");
    revalidatePath("/");

    return {
      success: true,
      message: "Statistic updated successfully.",
    };
  } catch (error) {
    return {
      success: false,
      message: getErrorMessage(error),
    };
  }
}

export async function deleteStatistic(id: string) {
  const { schoolId } = await requireAdminSchool(CONTENT_ROLES);

  const result = await prisma.schoolStatistic.deleteMany({
    where: {
      id,
      schoolId,
    },
  });

  if (result.count !== 1) {
    throw new Error("Statistic not found or access denied.");
  }

  revalidatePath("/admin/dashboard/school-statistics");
  revalidatePath("/");
}
