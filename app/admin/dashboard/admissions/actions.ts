
"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdminSchool } from "@/lib/admin-auth";

const ADMISSION_ROLES = [
  "SUPER_ADMIN",
  "SCHOOL_ADMIN",
] as const;

const allowedStatuses = [
  "NEW",
  "CONTACTED",
  "APPROVED",
  "REJECTED",
] as const;

type AdmissionStatus = (typeof allowedStatuses)[number];

export async function updateAdmissionStatus(
  id: string,
  formData: FormData
) {
  const { schoolId } = await requireAdminSchool(ADMISSION_ROLES);

  const status = String(formData.get("status") ?? "").trim();

  if (!id || !allowedStatuses.includes(status as AdmissionStatus)) {
    throw new Error("Invalid admission enquiry or status.");
  }

  const result = await prisma.admissionInquiry.updateMany({
    where: {
      id,
      schoolId,
    },
    data: {
      status: status as AdmissionStatus,
    },
  });

  if (result.count !== 1) {
    throw new Error("Admission enquiry not found or access denied.");
  }

  revalidatePath("/admin/dashboard/admissions");
}

export async function deleteAdmissionInquiry(id: string) {
  const { schoolId } = await requireAdminSchool(ADMISSION_ROLES);

  const result = await prisma.admissionInquiry.deleteMany({
    where: {
      id,
      schoolId,
    },
  });

  if (result.count !== 1) {
    throw new Error("Admission enquiry not found or access denied.");
  }

  revalidatePath("/admin/dashboard/admissions");
}
