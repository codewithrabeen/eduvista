import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import StatusSelect from "./status-select";
import {
  updateAdmissionStatus,
  deleteAdmissionInquiry,
} from "./actions";

export const instant = false;

type AdmissionStatus = "NEW" | "CONTACTED" | "APPROVED" | "REJECTED";

const statusStyles: Record<AdmissionStatus, string> = {
  NEW: "bg-blue-50 text-blue-700 border-blue-200",
  CONTACTED: "bg-amber-50 text-amber-700 border-amber-200",
  APPROVED: "bg-green-50 text-green-700 border-green-200",
  REJECTED: "bg-red-50 text-red-700 border-red-200",
};

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("en-NP", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function StatCard({
  label,
  value,
  color,
}: {
  label: string;
  value: number;
  color: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-sm font-medium text-slate-500">{label}</p>
      <p className={`mt-2 text-3xl font-bold ${color}`}>{value}</p>
    </div>
  );
}

export default async function AdmissionsPage({
  searchParams,
}: {
  searchParams: Promise<{
    search?: string;
    status?: string;
  }>;
}) {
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
    },
  });

  // Only SUPER_ADMIN and SCHOOL_ADMIN can access private admission data.
  if (
    !user ||
    !["SUPER_ADMIN", "SCHOOL_ADMIN"].includes(user.role) ||
    !user.schoolId
  ) {
    redirect("/admin/dashboard");
  }

  const school = await prisma.school.findUnique({
    where: { id: user.schoolId },
    select: { status: true },
  });

  if (!school) {
    redirect("/admin/dashboard");
  }

  // SUPER_ADMIN can still access an inactive school's records.
  if (school.status !== "ACTIVE" && user.role !== "SUPER_ADMIN") {
    redirect("/admin/dashboard");
  }

  const params = await searchParams;
  const search = params.search?.trim() ?? "";
  const selectedStatus = params.status ?? "ALL";

  const validStatuses: AdmissionStatus[] = [
    "NEW",
    "CONTACTED",
    "APPROVED",
    "REJECTED",
  ];

  const where = {
    schoolId: user.schoolId,
    ...(validStatuses.includes(selectedStatus as AdmissionStatus)
      ? { status: selectedStatus as AdmissionStatus }
      : {}),
    ...(search
      ? {
          OR: [
            {
              studentName: {
                contains: search,
                mode: "insensitive" as const,
              },
            },
            {
              parentName: {
                contains: search,
                mode: "insensitive" as const,
              },
            },
            {
              email: {
                contains: search,
                mode: "insensitive" as const,
              },
            },
            {
              phone: {
                contains: search,
                mode: "insensitive" as const,
              },
            },
          ],
        }
      : {}),
  };

  const [
    inquiries,
    total,
    newCount,
    contactedCount,
    approvedCount,
    rejectedCount,
  ] = await Promise.all([
    prisma.admissionInquiry.findMany({
      where,
      orderBy: { createdAt: "desc" },
    }),
    prisma.admissionInquiry.count({
      where: { schoolId: user.schoolId },
    }),
    prisma.admissionInquiry.count({
      where: { schoolId: user.schoolId, status: "NEW" },
    }),
    prisma.admissionInquiry.count({
      where: { schoolId: user.schoolId, status: "CONTACTED" },
    }),
    prisma.admissionInquiry.count({
      where: { schoolId: user.schoolId, status: "APPROVED" },
    }),
    prisma.admissionInquiry.count({
      where: { schoolId: user.schoolId, status: "REJECTED" },
    }),
  ]);

  return (
    <main className="min-h-screen bg-[#f5f7f6] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-8">
        <div>
          <Link
            href="/admin/dashboard"
            className="mb-3 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-[#14532D]"
          >
            <span aria-hidden="true">←</span>
            Back to Dashboard
          </Link>

          <h1 className="text-3xl font-bold tracking-tight text-[#102A43]">
            Admissions Management
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Review student admission enquiries and manage their application
            progress.
          </p>
        </div>

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <StatCard label="Total Applications" value={total} color="text-[#102A43]" />
          <StatCard label="New" value={newCount} color="text-blue-700" />
          <StatCard label="Contacted" value={contactedCount} color="text-amber-600" />
          <StatCard label="Approved" value={approvedCount} color="text-green-700" />
          <StatCard label="Rejected" value={rejectedCount} color="text-red-600" />
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <form method="GET" className="flex flex-col gap-4 md:flex-row">
            <div className="flex-1">
              <label
                htmlFor="search"
                className="mb-2 block text-sm font-semibold text-[#102A43]"
              >
                Search Applications
              </label>
              <input
                id="search"
                name="search"
                type="search"
                defaultValue={search}
                placeholder="Student name, parent, email or phone..."
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#14532D] focus:ring-2 focus:ring-[#14532D]/10"
              />
            </div>

            <div className="w-full md:w-64">
              <label
                htmlFor="status"
                className="mb-2 block text-sm font-semibold text-[#102A43]"
              >
                Filter by Status
              </label>
              <select
                id="status"
                name="status"
                defaultValue={selectedStatus}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#14532D] focus:ring-2 focus:ring-[#14532D]/10"
              >
                <option value="ALL">All Applications</option>
                <option value="NEW">New</option>
                <option value="CONTACTED">Contacted</option>
                <option value="APPROVED">Approved</option>
                <option value="REJECTED">Rejected</option>
              </select>
            </div>

            <div className="flex items-end gap-2">
              <button
                type="submit"
                className="rounded-xl bg-[#14532D] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#166534]"
              >
                Search
              </button>
              <Link
                href="/admin/dashboard/admissions"
                className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
              >
                Reset
              </Link>
            </div>
          </form>
        </section>

        <section className="space-y-5">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-xl font-bold text-[#102A43]">
                Admission Enquiries
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                {inquiries.length}{" "}
                {inquiries.length === 1 ? "application" : "applications"} found
              </p>
            </div>
          </div>

          {inquiries.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-16 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-green-50 text-2xl">
                🎓
              </div>
              <h3 className="mt-4 text-lg font-semibold text-[#102A43]">
                No admission enquiries found
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
                New applications submitted through your school's public
                admission form will appear here.
              </p>
            </div>
          ) : (
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[950px] text-left">
                  <thead className="bg-slate-50">
                    <tr className="border-b border-slate-200">
                      {[
                        "Student",
                        "Parent / Guardian",
                        "Contact",
                        "Applying Grade",
                        "Submitted",
                        "Status",
                        "Actions",
                      ].map((heading) => (
                        <th
                          key={heading}
                          className="px-5 py-4 text-xs font-bold uppercase tracking-wider text-slate-500"
                        >
                          {heading}
                        </th>
                      ))}
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {inquiries.map((inquiry) => (
                      <tr
                        key={inquiry.id}
                        className="transition hover:bg-slate-50/70"
                      >
                        <td className="px-5 py-4">
                          <p className="font-semibold text-[#102A43]">
                            {inquiry.studentName}
                          </p>
                          {inquiry.studentNameNe && (
                            <p className="mt-1 text-xs text-slate-500">
                              {inquiry.studentNameNe}
                            </p>
                          )}
                        </td>

                        <td className="px-5 py-4 text-sm text-slate-700">
                          {inquiry.parentName}
                        </td>

                        <td className="px-5 py-4">
                          <p className="text-sm text-slate-700">{inquiry.phone}</p>
                          <p className="mt-1 text-xs text-slate-500">
                            {inquiry.email}
                          </p>
                        </td>

                        <td className="px-5 py-4 text-sm font-medium text-slate-700">
                          {inquiry.grade}
                        </td>

                        <td className="px-5 py-4 text-xs text-slate-500">
                          {formatDate(inquiry.createdAt)}
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${
                              statusStyles[inquiry.status as AdmissionStatus]
                            }`}
                          >
                            {inquiry.status}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2">
                            <details className="group relative">
                              <summary className="cursor-pointer list-none rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-[#14532D] transition hover:bg-green-50">
                                Details
                              </summary>

                              <div className="absolute right-0 z-20 mt-2 w-80 rounded-xl border border-slate-200 bg-white p-4 shadow-xl">
                                <h3 className="font-bold text-[#102A43]">
                                  Application Details
                                </h3>

                                <div className="mt-4 space-y-3 text-sm">
                                  {[
                                    ["Student Name", inquiry.studentName],
                                    ["Nepali Name", inquiry.studentNameNe],
                                    ["Parent / Guardian", inquiry.parentName],
                                    ["Email", inquiry.email],
                                    ["Phone", inquiry.phone],
                                    ["Applying Grade", inquiry.grade],
                                    ["Message", inquiry.message || "No message provided."],
                                    ["Submitted", formatDate(inquiry.createdAt)],
                                  ].map(([label, value]) =>
                                    value ? (
                                      <div key={label}>
                                        <p className="text-xs font-semibold text-slate-400">
                                          {label}
                                        </p>
                                        <p className="mt-1 whitespace-pre-wrap break-words text-slate-800">
                                          {value}
                                        </p>
                                      </div>
                                    ) : null
                                  )}
                                </div>
                              </div>
                            </details>

                            <StatusSelect
                              action={updateAdmissionStatus.bind(null, inquiry.id)}
                              currentStatus={inquiry.status as AdmissionStatus}
                              studentName={inquiry.studentName}
                            />

                            <form
                              action={deleteAdmissionInquiry.bind(null, inquiry.id)}
                            >
                              <button
                                type="submit"
                                className="rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50"
                              >
                                Delete
                              </button>
                            </form>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}