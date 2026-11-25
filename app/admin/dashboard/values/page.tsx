
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import ValuesManager from "./values-manager";

export const instant = false;

export default async function ValuesPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/admin/login");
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
    !["SUPER_ADMIN", "SCHOOL_ADMIN", "EDITOR"].includes(user.role) ||
    !user.schoolId ||
    !user.school ||
    (user.school.status !== "ACTIVE" && user.role !== "SUPER_ADMIN")
  ) {
    redirect("/admin/dashboard");
  }

  const [school, values] = await Promise.all([
    prisma.school.findUnique({
      where: { id: user.schoolId },
      select: {
        valuesTitle: true,
        valuesTitleNe: true,
      },
    }),
    prisma.schoolValue.findMany({
      where: { schoolId: user.schoolId },
      orderBy: { displayOrder: "asc" },
    }),
  ]);

  return (
    <main className="min-h-screen bg-[#f5f7f6] p-5 sm:p-8">
      <div className="mx-auto max-w-6xl space-y-8">
        <div>
          <Link
            href="/admin/dashboard"
            className="mb-3 inline-flex items-center text-sm font-semibold text-[#14532D] hover:text-green-900"
          >
            ← Back to Dashboard
          </Link>

          <h1 className="text-3xl font-bold text-[#102A43]">
            School Values
          </h1>

          <p className="mt-2 text-sm text-slate-600">
            Manage your school's values section and the content displayed
            on your public website.
          </p>
        </div>

        <ValuesManager
          initialTitle={school?.valuesTitle ?? ""}
          initialTitleNe={school?.valuesTitleNe ?? ""}
          initialValues={values.map((value) => ({
            id: value.id,
            title: value.title,
            titleNe: value.titleNe ?? "",
            description: value.description ?? "",
            descriptionNe: value.descriptionNe ?? "",
            displayOrder: value.displayOrder,
          }))}
        />
      </div>
    </main>
  );
}
