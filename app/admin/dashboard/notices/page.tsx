
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import ImageUpload from "../gallery/image-upload";
import PdfUpload from "./pdf-upload";
import {
  createNotice,
  updateNotice,
  deleteNotice,
} from "./actions";
import NoticeForm from "./notice-form";

export const instant = false;

const fieldClass =
  "w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-[#14532D] focus:ring-2 focus:ring-green-100";

export default async function NoticesPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) redirect("/admin/login");

  const admin = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { schoolId: true, role: true },
  });

  if (
    !admin?.schoolId ||
    !["SUPER_ADMIN", "SCHOOL_ADMIN", "EDITOR"].includes(admin.role)
  ) {
    redirect("/admin/dashboard");
  }

  const notices = await prisma.notice.findMany({
    where: { schoolId: admin.schoolId },
    orderBy: { updatedAt: "desc" },
  });

  return (
    <main className="min-h-screen bg-[#f5f7f6] p-5 sm:p-8">
      <div className="mx-auto max-w-6xl space-y-8">

        {/* Page Header */}
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              href="/admin/dashboard"
              className="text-sm font-medium text-[#14532D] hover:underline"
            >
              ← Back to Dashboard
            </Link>

            <h1 className="mt-3 text-3xl font-bold text-[#102A43]">
              Notice Management
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Create, edit and publish school announcements.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white px-5 py-3 shadow-sm">
            <p className="text-xs font-medium text-slate-500">
              Total Notices
            </p>
            <p className="text-2xl font-bold text-[#102A43]">
              {notices.length}
            </p>
          </div>
        </header>

        {/* Create Notice */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold text-[#102A43]">
            Create New Notice
          </h2>

          <p className="mb-6 mt-1 text-sm text-slate-500">
            Add your announcement in English and Nepali.
          </p>

          <NoticeForm
            action={createNotice}
            buttonLabel="Create Notice"
          >
            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#102A43]">
                  Notice Title (English) *
                </label>
                <input
                  name="title"
                  required
                  maxLength={200}
                  placeholder="e.g. Admission Open"
                  className={fieldClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#102A43]">
                  Notice Title (Nepali)
                </label>
                <input
                  name="titleNe"
                  maxLength={200}
                  placeholder="सूचनाको शीर्षक"
                  className={fieldClass}
                />
              </div>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#102A43]">
                  Content (English) *
                </label>
                <textarea
                  name="content"
                  required
                  rows={5}
                  maxLength={10000}
                  placeholder="Write your notice here..."
                  className={fieldClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#102A43]">
                  Content (Nepali)
                </label>
                <textarea
                  name="contentNe"
                  rows={5}
                  maxLength={10000}
                  placeholder="यहाँ सूचना लेख्नुहोस्..."
                  className={fieldClass}
                />
              </div>
            </div>

            <div className="grid gap-5 md:grid-cols-3">
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#102A43]">
                  Category (English)
                </label>
                <input
                  name="category"
                  maxLength={80}
                  placeholder="General Notice"
                  className={fieldClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#102A43]">
                  Category (Nepali)
                </label>
                <input
                  name="categoryNe"
                  maxLength={80}
                  placeholder="सामान्य सूचना"
                  className={fieldClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#102A43]">
                  Publication Status
                </label>
                <select
                  name="status"
                  defaultValue="DRAFT"
                  className={fieldClass}
                >
                  <option value="DRAFT">Save as Draft</option>
                  <option value="PUBLISHED">Publish Now</option>
                </select>
              </div>
            </div>

            <div>
              <ImageUpload
                name="image"
                label="Notice Image / Poster"
              />
            </div>

            <div>
              <PdfUpload
                name="attachmentUrl"
                label="Notice PDF Attachment (Optional)"
              />
            </div>
          </NoticeForm>
        </section>

        {/* Existing Notices */}
        <section className="space-y-4">
          <div>
            <h2 className="text-xl font-bold text-[#102A43]">
              Existing Notices
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Edit, publish or delete your announcements.
            </p>
          </div>

          {notices.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
              <p className="text-lg font-semibold text-slate-700">
                No notices yet
              </p>
              <p className="mt-2 text-sm text-slate-500">
                Create your first notice using the form above.
              </p>
            </div>
          ) : (
            notices.map((notice) => (
              <article
                key={notice.id}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-bold text-[#102A43]">
                      {notice.title}
                    </h3>

                    {notice.titleNe && (
                      <p className="mt-1 text-sm text-slate-600">
                        {notice.titleNe}
                      </p>
                    )}

                    <p className="mt-2 text-xs text-slate-400">
                      Updated: {notice.updatedAt.toLocaleDateString("en-GB")}
                    </p>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      notice.status === "PUBLISHED"
                        ? "bg-emerald-100 text-emerald-800"
                        : notice.status === "DRAFT"
                          ? "bg-amber-100 text-amber-800"
                          : "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {notice.status}
                  </span>
                </div>

                <p className="mt-4 whitespace-pre-line text-sm leading-6 text-slate-600">
                  {notice.content}
                </p>

                <details className="mt-5 border-t border-slate-100 pt-4">
                  <summary className="cursor-pointer text-sm font-semibold text-[#14532D]">
                    Edit this notice
                  </summary>

                  <NoticeForm
                    action={updateNotice.bind(null, notice.id)}
                    buttonLabel="Save Changes"
                  >
                    <div className="grid gap-4 md:grid-cols-2">
                      <div>
                        <label className="mb-2 block text-sm font-semibold text-[#102A43]">
                          Notice Title (English) *
                        </label>
                        <input
                          name="title"
                          required
                          maxLength={200}
                          defaultValue={notice.title}
                          placeholder="English title"
                          className={fieldClass}
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-semibold text-[#102A43]">
                          Notice Title (Nepali)
                        </label>
                        <input
                          name="titleNe"
                          maxLength={200}
                          defaultValue={notice.titleNe ?? ""}
                          placeholder="Nepali title"
                          className={fieldClass}
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-semibold text-[#102A43]">
                          Content (English) *
                        </label>
                        <textarea
                          name="content"
                          required
                          rows={4}
                          maxLength={10000}
                          defaultValue={notice.content}
                          placeholder="English content"
                          className={fieldClass}
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-semibold text-[#102A43]">
                          Content (Nepali)
                        </label>
                        <textarea
                          name="contentNe"
                          rows={4}
                          maxLength={10000}
                          defaultValue={notice.contentNe ?? ""}
                          placeholder="Nepali content"
                          className={fieldClass}
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-semibold text-[#102A43]">
                          Category (English)
                        </label>
                        <input
                          name="category"
                          maxLength={80}
                          defaultValue={notice.category ?? ""}
                          placeholder="English category"
                          className={fieldClass}
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-semibold text-[#102A43]">
                          Category (Nepali)
                        </label>
                        <input
                          name="categoryNe"
                          maxLength={80}
                          defaultValue={notice.categoryNe ?? ""}
                          placeholder="Nepali category"
                          className={fieldClass}
                        />
                      </div>
                    </div>

                    {/* Notice Image and PDF Uploads */}
                    <div className="space-y-5">
                      <ImageUpload
                        name="image"
                        label="Notice Image / Poster"
                        defaultValue={notice.image ?? ""}
                      />

                      <PdfUpload
                        name="attachmentUrl"
                        label="Notice PDF Attachment"
                        defaultValue={notice.attachmentUrl ?? ""}
                        defaultFileName={notice.attachmentName ?? ""}
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-semibold text-[#102A43]">
                        Publication Status
                      </label>
                      <select
                        name="status"
                        defaultValue={
                          notice.status === "ARCHIVED"
                            ? "DRAFT"
                            : notice.status
                        }
                        className={`${fieldClass} md:w-64`}
                      >
                        <option value="DRAFT">Save as Draft</option>
                        <option value="PUBLISHED">Publish Now</option>
                      </select>
                    </div>
                  </NoticeForm>
                </details>

                {/* Delete Notice */}
                <form
                  action={deleteNotice.bind(null, notice.id)}
                  className="mt-4 border-t border-slate-100 pt-4"
                >
                  <button
                    type="submit"
                    className="text-sm font-semibold text-red-600 transition hover:text-red-800"
                  >
                    Delete Notice
                  </button>
                </form>
              </article>
            ))
          )}
        </section>
      </div>
    </main>
  );
}
