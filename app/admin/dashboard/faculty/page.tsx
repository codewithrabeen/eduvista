
import ImageUpload from "../gallery/image-upload";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  createFaculty,
  updateFaculty,
  deleteFaculty,
} from "./actions";
import Link from "next/link";
import FacultyForm from "./faculty-form";
import FacultyPhotoViewer from "./faculty-photo-viewer";

export const instant = false;

const fieldClass =
  "w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-[#14532D] focus:ring-2 focus:ring-green-100";

const labelClass =
  "mb-2 block text-sm font-semibold text-[#102A43]";

export default async function FacultyPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) redirect("/admin/login");

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { schoolId: true, role: true },
  });

  if (
    !user?.schoolId ||
    !["SUPER_ADMIN", "SCHOOL_ADMIN", "EDITOR"].includes(user.role)
  ) {
    redirect("/admin/dashboard");
  }

  const faculty = await prisma.faculty.findMany({
    where: { schoolId: user.schoolId },
    orderBy: [{ displayOrder: "asc" }, { createdAt: "desc" }],
  });

  const activeCount = faculty.filter(
    (member) => member.isActive
  ).length;

  const inactiveCount = faculty.length - activeCount;

  return (
    <main className="min-h-screen bg-[#f5f7f6] p-5 sm:p-8">
      <div className="mx-auto max-w-6xl space-y-8">

        {/* Page Header */}
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              href="/admin/dashboard"
              className="text-sm font-medium text-[#14532D] transition hover:underline"
            >
              ← Back to Dashboard
            </Link>

            <h1 className="mt-3 text-3xl font-bold text-[#102A43]">
              Faculty Management
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Manage your school teachers and faculty members.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white px-5 py-3 shadow-sm">
            <p className="text-xs font-medium text-slate-500">
              Total Faculty
            </p>
            <p className="text-2xl font-bold text-[#102A43]">
              {faculty.length}
            </p>
          </div>
        </header>

        {/* Statistics */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-slate-500">
              Total Faculty
            </p>
            <p className="mt-2 text-3xl font-bold text-[#102A43]">
              {faculty.length}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-slate-500">
              Active Members
            </p>
            <p className="mt-2 text-3xl font-bold text-[#14532D]">
              {activeCount}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-slate-500">
              Inactive Members
            </p>
            <p className="mt-2 text-3xl font-bold text-slate-400">
              {inactiveCount}
            </p>
          </div>
        </section>

        {/* Create Faculty */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold text-[#102A43]">
            Add New Faculty Member
          </h2>

          <p className="mb-6 mt-1 text-sm text-slate-500">
            Add teacher details, profile photo and biography.
          </p>

          <FacultyForm
            action={createFaculty}
            buttonLabel="+ Add Faculty Member"
          >
            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label className={labelClass}>
                  Full Name *
                </label>
                <input
                  name="name"
                  required
                  maxLength={150}
                  placeholder="e.g. Ramesh Sharma"
                  className={fieldClass}
                />
              </div>

              <div>
                <label className={labelClass}>
                  Name in Nepali
                </label>
                <input
                  name="nameNe"
                  maxLength={150}
                  placeholder="नेपाली नाम"
                  className={fieldClass}
                />
              </div>

              <div>
                <label className={labelClass}>
                  Position *
                </label>
                <input
                  name="position"
                  required
                  maxLength={150}
                  placeholder="e.g. Mathematics Teacher"
                  className={fieldClass}
                />
              </div>

              <div>
                <label className={labelClass}>
                  Position in Nepali
                </label>
                <input
                  name="positionNe"
                  maxLength={150}
                  placeholder="गणित शिक्षक"
                  className={fieldClass}
                />
              </div>

              <div>
                <label className={labelClass}>
                  Qualification
                </label>
                <input
                  name="qualification"
                  maxLength={150}
                  placeholder="e.g. M.Ed."
                  className={fieldClass}
                />
              </div>

              <div>
                <ImageUpload
                  name="photo"
                  label="Faculty Photo"
                />
              </div>

              <div>
                <label className={labelClass}>
                  Display Order
                </label>
                <input
                  name="displayOrder"
                  type="number"
                  min="0"
                  defaultValue="0"
                  className={fieldClass}
                />
              </div>

              <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                <input
                  id="new-is-active"
                  type="checkbox"
                  name="isActive"
                  defaultChecked
                  className="h-4 w-4 accent-[#14532D]"
                />
                <label
                  htmlFor="new-is-active"
                  className="text-sm font-medium text-[#102A43]"
                >
                  Active on website
                </label>
              </div>

              <div className="md:col-span-2">
                <label className={labelClass}>
                  Biography
                </label>
                <textarea
                  name="biography"
                  rows={4}
                  maxLength={5000}
                  placeholder="Write a short biography..."
                  className={fieldClass}
                />
              </div>
            </div>
          </FacultyForm>
        </section>

        {/* Existing Faculty */}
        <section className="space-y-4">
          <div>
            <h2 className="text-xl font-bold text-[#102A43]">
              Existing Faculty Members ({faculty.length})
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              View, edit and manage your school faculty.
            </p>
          </div>

          {faculty.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
              <p className="text-lg font-semibold text-slate-700">
                No faculty members added yet.
              </p>
              <p className="mt-2 text-sm text-slate-500">
                Use the form above to add your first faculty member.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {faculty.map((member) => (
                <article
                  key={member.id}
                  className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="flex flex-wrap items-start gap-4">
                      {member.photo ? (
                        <FacultyPhotoViewer
                          photo={member.photo}
                          name={member.name}
                        />
                      ) : (
                        <div className="mb-5 flex h-32 w-32 items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50 text-sm text-slate-400">
                          No Photo
                        </div>
                      )}

                      <div>
                        <h3 className="text-lg font-bold text-[#102A43]">
                          {member.name}
                        </h3>

                        {member.nameNe && (
                          <p className="mt-1 text-sm text-slate-500">
                            {member.nameNe}
                          </p>
                        )}

                        <p className="mt-2 text-sm font-medium text-[#14532D]">
                          {member.position}
                        </p>

                        {member.qualification && (
                          <p className="mt-1 text-sm text-slate-500">
                            {member.qualification}
                          </p>
                        )}
                      </div>
                    </div>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        member.isActive
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {member.isActive ? "Active" : "Inactive"}
                    </span>
                  </div>

                  <details className="mt-3 border-t border-slate-100 pt-4">
                    <summary className="cursor-pointer text-sm font-semibold text-[#14532D]">
                      Edit faculty details
                    </summary>

                    <div className="mt-5">
                      <FacultyForm
                        action={updateFaculty.bind(null, member.id)}
                        buttonLabel="Save Changes"
                      >
                        <div className="grid gap-5 md:grid-cols-2">
                          <div>
                            <label className={labelClass}>
                              Full Name *
                            </label>
                            <input
                              name="name"
                              required
                              maxLength={150}
                              defaultValue={member.name}
                              placeholder="Full name"
                              className={fieldClass}
                            />
                          </div>

                          <div>
                            <label className={labelClass}>
                              Name in Nepali
                            </label>
                            <input
                              name="nameNe"
                              maxLength={150}
                              defaultValue={member.nameNe ?? ""}
                              placeholder="नेपाली नाम"
                              className={fieldClass}
                            />
                          </div>

                          <div>
                            <label className={labelClass}>
                              Position *
                            </label>
                            <input
                              name="position"
                              required
                              maxLength={150}
                              defaultValue={member.position}
                              placeholder="Position"
                              className={fieldClass}
                            />
                          </div>

                          <div>
                            <label className={labelClass}>
                              Position in Nepali
                            </label>
                            <input
                              name="positionNe"
                              maxLength={150}
                              defaultValue={member.positionNe ?? ""}
                              placeholder="नेपाली पद"
                              className={fieldClass}
                            />
                          </div>

                          <div>
                            <label className={labelClass}>
                              Qualification
                            </label>
                            <input
                              name="qualification"
                              maxLength={150}
                              defaultValue={member.qualification ?? ""}
                              placeholder="Qualification"
                              className={fieldClass}
                            />
                          </div>

                          <div>
                            <ImageUpload
                              name="photo"
                              label="Faculty Photo"
                              defaultValue={member.photo ?? ""}
                            />
                          </div>

                          <div>
                            <label className={labelClass}>
                              Display Order
                            </label>
                            <input
                              name="displayOrder"
                              type="number"
                              min="0"
                              defaultValue={member.displayOrder}
                              className={fieldClass}
                            />
                          </div>

                          <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                            <input
                              id={`active-${member.id}`}
                              type="checkbox"
                              name="isActive"
                              defaultChecked={member.isActive}
                              className="h-4 w-4 accent-[#14532D]"
                            />
                            <label
                              htmlFor={`active-${member.id}`}
                              className="text-sm font-medium text-[#102A43]"
                            >
                              Active on website
                            </label>
                          </div>

                          <div className="md:col-span-2">
                            <label className={labelClass}>
                              Biography
                            </label>
                            <textarea
                              name="biography"
                              rows={4}
                              maxLength={5000}
                              defaultValue={member.biography ?? ""}
                              placeholder="Write a short biography..."
                              className={fieldClass}
                            />
                          </div>
                        </div>
                      </FacultyForm>
                    </div>
                  </details>

                  {/* Delete Faculty */}
                  <form
                    action={deleteFaculty.bind(null, member.id)}
                    className="mt-4 border-t border-slate-100 pt-4"
                  >
                    <button
                      type="submit"
                      className="text-sm font-semibold text-red-600 transition hover:text-red-800"
                    >
                      Delete Faculty Member
                    </button>
                  </form>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
