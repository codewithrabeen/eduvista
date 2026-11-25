import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

type AdminRole = "SUPER_ADMIN" | "SCHOOL_ADMIN" | "EDITOR";

export async function requireAdminSchool(
  allowedRoles: readonly AdminRole[]
) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    throw new Error("Unauthorized. Please log in.");
  }

  const admin = await prisma.user.findUnique({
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

  if (!admin || !allowedRoles.includes(admin.role as AdminRole)) {
    throw new Error("You do not have permission to perform this action.");
  }

  if (!admin.schoolId || !admin.school) {
    throw new Error("Your account is not assigned to a school.");
  }

  if (
    admin.school.status !== "ACTIVE" &&
    admin.role !== "SUPER_ADMIN"
  ) {
    throw new Error("This school account is currently inactive.");
  }

  return {
    schoolId: admin.schoolId,
    role: admin.role as AdminRole,
  };
}