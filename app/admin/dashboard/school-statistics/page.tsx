import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

import {
  createStatistic,
  updateStatistic,
  deleteStatistic,
} from "./actions";

import StatisticForm from "./statistic-form";

export const instant = false;

const fieldClass =
  "w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-[#14532D] focus:ring-2 focus:ring-green-100";

export default async function StatisticsPage() {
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

  if (
    !user ||
    !["SUPER_ADMIN", "SCHOOL_ADMIN", "EDITOR"].includes(user.role) ||
    !user.schoolId
  ) {
    redirect("/admin/dashboard");
  }

  const statistics = await prisma.schoolStatistic.findMany({
    where: {
      schoolId: user.schoolId,
    },
    orderBy: [
      { displayOrder: "asc" },
      { createdAt: "desc" },
    ],
  });

  const activeCount = statistics.filter(
    (item) => item.isActive
  ).length;

  const inactiveCount = statistics.length - activeCount;

  return (
    <main className="min-h-screen bg-[#f5f7f6] p-5 sm:p-8">
      <div className="mx-auto max-w-6xl space-y-8">

        {/* PAGE HEADER */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Link
              href="/admin/dashboard"
              className="mb-3 inline-flex items-center text-sm font-semibold text-[#14532D] hover:text-green-900"
            >
              ← Back to Dashboard
            </Link>

            <h1 className="text-3xl font-bold tracking-tight text-[#102A43]">
              School Statistics
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Manage the important numbers and achievements displayed on
              your school&apos;s website.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white px-5 py-3 shadow-sm">
            <p className="text-sm font-medium text-slate-500">
              Total Statistics
            </p>
            <p className="text-2xl font-bold text-[#102A43]">
              {statistics.length}
            </p>
          </div>
        </div>

        {/* STATISTICS OVERVIEW */}
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-sm font-medium text-slate-500">
              Total Statistics
            </p>
            <p className="mt-2 text-3xl font-bold text-[#102A43]">
              {statistics.length}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-sm font-medium text-slate-500">
              Active
            </p>
            <p className="mt-2 text-3xl font-bold text-green-700">
              {activeCount}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-sm font-medium text-slate-500">
              Inactive
            </p>
            <p className="mt-2 text-3xl font-bold text-amber-600">
              {inactiveCount}
            </p>
          </div>
        </div>

        {/* ADD STATISTIC */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-6">
            <h2 className="text-xl font-bold text-[#102A43]">
              Add New Statistic
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Add a number that highlights your school&apos;s achievements.
            </p>
          </div>

          <StatisticForm
            action={createStatistic}
            buttonLabel="+ Add Statistic"
          >
            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#102A43]">
                  Label (English) *
                </label>
                <input
                  name="label"
                  required
                  placeholder="Total Students"
                  className={fieldClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#102A43]">
                  Label (Nepali)
                </label>
                <input
                  name="labelNe"
                  placeholder="कुल विद्यार्थी"
                  className={fieldClass}
                />
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-3">
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#102A43]">
                  Numeric Value *
                </label>
                <input
                  name="value"
                  type="number"
                  min="0"
                  step="1"
                  required
                  placeholder="1200"
                  className={fieldClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#102A43]">
                  Suffix
                </label>
                <input
                  name="suffix"
                  placeholder="+ or %"
                  className={fieldClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#102A43]">
                  Icon (Emoji)
                </label>
                <input
                  name="icon"
                  placeholder="🎓"
                  className={fieldClass}
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-[#102A43]">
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

            <label className="flex items-center gap-3 text-sm font-medium text-slate-700">
              <input
                type="checkbox"
                name="isActive"
                defaultChecked
                className="h-4 w-4 accent-[#14532D]"
              />
              Activate this statistic on the public website
            </label>
          </StatisticForm>
        </section>

        {/* EXISTING STATISTICS */}
        <section>
          <div className="mb-5">
            <h2 className="text-xl font-bold text-[#102A43]">
              Your School Statistics
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Edit, activate, deactivate, or remove statistics.
            </p>
          </div>

          {statistics.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
              <div className="text-4xl">📊</div>

              <h3 className="mt-4 font-bold text-[#102A43]">
                No statistics added yet
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                Add your first school statistic using the form above.
              </p>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {statistics.map((item) => (
                <article
                  key={item.id}
                  className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                >
                  <div className="mb-4 flex items-center justify-between gap-3">
                    <span className="text-3xl">
                      {item.icon || "📊"}
                    </span>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        item.isActive
                          ? "bg-green-100 text-green-700"
                          : "bg-amber-100 text-amber-700"
                      }`}
                    >
                      {item.isActive ? "Active" : "Inactive"}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-[#102A43]">
                    {item.label}
                  </h3>

                  {item.labelNe && (
                    <p className="mt-1 text-sm text-slate-500">
                      {item.labelNe}
                    </p>
                  )}

                  <p className="mt-4 text-3xl font-bold text-green-800">
                    {item.value.toLocaleString()}
                    {item.suffix || ""}
                  </p>

                  <p className="mt-2 text-xs text-slate-400">
                    Display order: {item.displayOrder}
                  </p>

                  {/* EDIT STATISTIC */}
                  <details className="mt-5 border-t border-slate-100 pt-4">
                    <summary className="cursor-pointer text-sm font-semibold text-[#14532D] hover:text-green-900">
                      Edit Statistic
                    </summary>

                    <StatisticForm
                      action={updateStatistic.bind(null, item.id)}
                      buttonLabel="Save Changes"
                    >
                      <div className="mt-5 space-y-4">
                        <div>
                          <label className="mb-2 block text-sm font-semibold text-[#102A43]">
                            Label (English) *
                          </label>
                          <input
                            name="label"
                            required
                            defaultValue={item.label}
                            placeholder="Label (English)"
                            className={fieldClass}
                          />
                        </div>

                        <div>
                          <label className="mb-2 block text-sm font-semibold text-[#102A43]">
                            Label (Nepali)
                          </label>
                          <input
                            name="labelNe"
                            defaultValue={item.labelNe || ""}
                            placeholder="Label (Nepali)"
                            className={fieldClass}
                          />
                        </div>

                        <div>
                          <label className="mb-2 block text-sm font-semibold text-[#102A43]">
                            Numeric Value *
                          </label>
                          <input
                            name="value"
                            type="number"
                            min="0"
                            step="1"
                            required
                            defaultValue={item.value}
                            placeholder="Numeric Value"
                            className={fieldClass}
                          />
                        </div>

                        <div>
                          <label className="mb-2 block text-sm font-semibold text-[#102A43]">
                            Suffix
                          </label>
                          <input
                            name="suffix"
                            defaultValue={item.suffix || ""}
                            placeholder="Suffix (+ or %)"
                            className={fieldClass}
                          />
                        </div>

                        <div>
                          <label className="mb-2 block text-sm font-semibold text-[#102A43]">
                            Icon (Emoji)
                          </label>
                          <input
                            name="icon"
                            defaultValue={item.icon || ""}
                            placeholder="Icon (Emoji)"
                            className={fieldClass}
                          />
                        </div>

                        <div>
                          <label className="mb-2 block text-sm font-semibold text-[#102A43]">
                            Display Order
                          </label>
                          <input
                            name="displayOrder"
                            type="number"
                            min="0"
                            defaultValue={item.displayOrder}
                            className={fieldClass}
                          />
                        </div>

                        <label className="flex items-center gap-3 text-sm font-medium text-slate-700">
                          <input
                            type="checkbox"
                            name="isActive"
                            defaultChecked={item.isActive}
                            className="h-4 w-4 accent-[#14532D]"
                          />
                          Active on public website
                        </label>
                      </div>
                    </StatisticForm>
                  </details>

                  {/* DELETE STATISTIC */}
                  <form
                    action={deleteStatistic.bind(null, item.id)}
                    className="mt-4 border-t border-slate-100 pt-4"
                  >
                    <button
                      type="submit"
                      className="w-full rounded-xl border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                    >
                      Delete Statistic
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