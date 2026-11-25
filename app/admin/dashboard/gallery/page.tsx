import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

import {
  createGalleryItem,
  updateGalleryItem,
  deleteGalleryItem,
} from "./actions";

import GalleryForm from "./gallery-form";
import GalleryImageViewer from "./gallery-image-viewer";

export const instant = false;

export default async function GalleryPage() {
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

  const galleryItems = await prisma.galleryItem.findMany({
    where: {
      schoolId: user.schoolId,
    },
    orderBy: [
      { displayOrder: "asc" },
      { createdAt: "desc" },
    ],
  });

  const totalImages = galleryItems.length;
  const publishedImages = galleryItems.filter(
    (item) => item.isPublished
  ).length;
  const unpublishedImages = totalImages - publishedImages;

  return (
    <main className="min-h-screen bg-[#f5f7f6] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-8">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Link
              href="/admin/dashboard"
              className="mb-3 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-[#14532D]"
            >
              <span aria-hidden="true">←</span>
              Back to Dashboard
            </Link>

            <h1 className="text-3xl font-bold tracking-tight text-[#102A43]">
              Gallery Management
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Upload, organize, and manage photos displayed on your school
              website.
            </p>
          </div>

          <a
            href="#add-gallery"
            className="inline-flex items-center justify-center rounded-xl bg-[#14532D] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#166534]"
          >
            + Add Gallery Image
          </a>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-slate-500">
              Total Images
            </p>
            <p className="mt-2 text-3xl font-bold text-[#102A43]">
              {totalImages}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-slate-500">
              Published
            </p>
            <p className="mt-2 text-3xl font-bold text-green-700">
              {publishedImages}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-slate-500">
              Unpublished
            </p>
            <p className="mt-2 text-3xl font-bold text-amber-600">
              {unpublishedImages}
            </p>
          </div>
        </div>

        {/* Add Gallery Image */}
        <section
          id="add-gallery"
          className="scroll-mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"
        >
          <div className="mb-6 border-b border-slate-100 pb-5">
            <h2 className="text-xl font-bold text-[#102A43]">
              Add New Gallery Image
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Add a new photo to your school gallery.
            </p>
          </div>

          <GalleryForm
            action={createGalleryItem}
            submitLabel="Add Gallery Image"
          />
        </section>

        {/* Gallery List */}
        <section className="space-y-5">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-xl font-bold text-[#102A43]">
                Your Gallery
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Select an image to view it in full size.
              </p>
            </div>

            <p className="text-sm font-medium text-slate-500">
              {totalImages} {totalImages === 1 ? "image" : "images"}
            </p>
          </div>

          {galleryItems.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-16 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-green-50 text-2xl">
                🖼️
              </div>

              <h3 className="mt-4 text-lg font-semibold text-[#102A43]">
                Your gallery is empty
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
                Upload your first school photo using the form above. Your
                published images will appear on your public website.
              </p>

              <a
                href="#add-gallery"
                className="mt-5 inline-flex rounded-xl bg-[#14532D] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#166534]"
              >
                Add First Image
              </a>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {galleryItems.map((item) => (
                <article
                  key={item.id}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                >
                  <div className="relative">
                    <GalleryImageViewer
                      imageUrl={item.imageUrl}
                      title={item.title || item.titleNe || "Gallery image"}
                    />

                    <span
                      className={`absolute left-3 top-3 rounded-full px-3 py-1 text-xs font-semibold ${
                        item.isPublished
                          ? "bg-green-100 text-green-800"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {item.isPublished ? "Published" : "Unpublished"}
                    </span>
                  </div>

                  <div className="space-y-4 p-5">
                    <div>
                      <div className="mb-2 flex flex-wrap items-center gap-2">
                        {item.category && (
                          <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-[#14532D]">
                            {item.category}
                          </span>
                        )}

                        <span className="text-xs text-slate-400">
                          Order: {item.displayOrder}
                        </span>
                      </div>

                      <h3 className="break-words text-base font-bold text-[#102A43]">
                        {item.title || "Untitled image"}
                      </h3>

                      {item.titleNe && (
                        <p className="mt-1 text-sm text-slate-500">
                          {item.titleNe}
                        </p>
                      )}

                      {item.description && (
                        <p className="mt-2 line-clamp-2 text-sm text-slate-500">
                          {item.description}
                        </p>
                      )}
                    </div>

                    {/* Edit */}
                    <details className="group border-t border-slate-100 pt-4">
                      <summary className="flex cursor-pointer list-none items-center justify-between rounded-xl bg-slate-50 px-4 py-3 text-sm font-semibold text-[#14532D] transition hover:bg-green-50">
                        Edit Image Details
                        <span className="transition group-open:rotate-180">
                          ▼
                        </span>
                      </summary>

                      <div className="mt-4 rounded-xl border border-slate-200 bg-white p-4">
                        <GalleryForm
                          action={updateGalleryItem.bind(null, item.id)}
                          initialData={{
                            title: item.title,
                            titleNe: item.titleNe,
                            description: item.description,
                            imageUrl: item.imageUrl,
                            category: item.category,
                            displayOrder: item.displayOrder,
                            isPublished: item.isPublished,
                          }}
                          submitLabel="Save Changes"
                        />
                      </div>
                    </details>

                    {/* Delete */}
                    <form
                      action={deleteGalleryItem.bind(null, item.id)}
                      className="border-t border-slate-100 pt-4"
                    >
                      <button
                        type="submit"
                        className="w-full rounded-xl border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                      >
                        Delete Image
                      </button>
                    </form>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}