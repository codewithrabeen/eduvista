import { headers } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

import {
  createStory,
  updateStory,
  deleteStory,
} from "./actions";

import StoryForm from "./story-form";
import ImageUpload from "../gallery/image-upload";

export const instant = false;

const fieldClass =
  "w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-[#14532D] focus:ring-2 focus:ring-green-100";

export default async function StoriesPage() {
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

  const stories = await prisma.schoolStory.findMany({
    where: {
      schoolId: user.schoolId,
    },
    orderBy: {
      displayOrder: "asc",
    },
  });

  return (
    <main className="min-h-screen bg-[#f5f7f6] p-5 sm:p-8">
      <div className="mx-auto max-w-6xl space-y-8">

        {/* HEADER */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Link
              href="/admin/dashboard"
              className="mb-3 inline-flex items-center text-sm font-semibold text-[#14532D] hover:text-green-900"
            >
              ← Back to Dashboard
            </Link>

            <h1 className="text-3xl font-bold tracking-tight text-[#102A43]">
              Stories & Videos
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Share school activities, achievements, memories, and videos.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white px-5 py-3 shadow-sm">
            <p className="text-sm font-medium text-slate-500">
              Total Stories
            </p>
            <p className="text-2xl font-bold text-[#102A43]">
              {stories.length}
            </p>
          </div>
        </div>

        {/* ADD STORY */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-6">
            <h2 className="text-xl font-bold text-[#102A43]">
              Add New Story
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Add a YouTube video or another supported video link.
            </p>
          </div>

          <StoryForm
            action={createStory}
            buttonLabel="+ Add Story"
          >
            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#102A43]">
                  Story Title (English) *
                </label>
                <input
                  name="title"
                  required
                  placeholder="Annual Sports Day 2026"
                  className={fieldClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#102A43]">
                  Story Title (Nepali)
                </label>
                <input
                  name="titleNe"
                  placeholder="वार्षिक खेलकुद दिवस २०२६"
                  className={fieldClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#102A43]">
                  Video URL *
                </label>
                <input
                  name="videoUrl"
                  type="url"
                  required
                  placeholder="https://www.youtube.com/watch?v=..."
                  className={fieldClass}
                />
              </div>

              <div>
                <ImageUpload
                  name="thumbnail"
                  label="Video Thumbnail"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#102A43]">
                  Category
                </label>
                <input
                  name="category"
                  placeholder="Sports, Events, Activities, Achievements..."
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
                  defaultValue="0"
                  className={fieldClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#102A43]">
                  Description (English)
                </label>
                <textarea
                  name="description"
                  rows={3}
                  placeholder="Tell visitors about this school activity..."
                  className={fieldClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#102A43]">
                  Description (Nepali)
                </label>
                <textarea
                  name="descriptionNe"
                  rows={3}
                  placeholder="यस विद्यालय गतिविधिबारे जानकारी..."
                  className={fieldClass}
                />
              </div>
            </div>

            <label className="flex items-center gap-3 text-sm font-medium text-slate-700">
              <input
                type="checkbox"
                name="isPublished"
                defaultChecked
                className="h-4 w-4 accent-[#14532D]"
              />
              Publish this story on the website
            </label>
          </StoryForm>
        </section>

        {/* MANAGE STORIES */}
        <section>
          <div className="mb-5">
            <h2 className="text-xl font-bold text-[#102A43]">
              Manage Stories
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Edit, publish, or remove existing stories.
            </p>
          </div>

          {stories.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
              <div className="mb-4 text-4xl">🎬</div>
              <h3 className="text-lg font-bold text-[#102A43]">
                No stories yet
              </h3>
              <p className="mt-2 text-sm text-slate-500">
                Add your first school story using the form above.
              </p>
            </div>
          ) : (
            <div className="grid gap-6 lg:grid-cols-2">
              {stories.map((story) => (
                <article
                  key={story.id}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
                >
                  {story.thumbnail && (
                    <div className="aspect-video overflow-hidden bg-slate-100">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={story.thumbnail}
                        alt={story.title}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  )}

                  <div className="p-6">
                    <div className="mb-3 flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-bold ${
                          story.isPublished
                            ? "bg-green-100 text-green-800"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {story.isPublished ? "Published" : "Draft"}
                      </span>

                      {story.category && (
                        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                          {story.category}
                        </span>
                      )}
                    </div>

                    <h3 className="text-lg font-bold text-[#102A43]">
                      {story.title}
                    </h3>

                    {story.titleNe && (
                      <p className="mt-1 text-sm text-slate-500">
                        {story.titleNe}
                      </p>
                    )}

                    <p className="mt-2 text-sm text-slate-500">
                      Display order: {story.displayOrder}
                    </p>

                    <a
                      href={story.videoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#14532D] hover:text-green-900"
                    >
                      ▶ Watch Video
                    </a>

                    {/* EDIT STORY */}
                    <details className="mt-5 border-t border-slate-100 pt-4">
                      <summary className="cursor-pointer text-sm font-bold text-[#102A43] hover:text-[#14532D]">
                        Edit Story
                      </summary>

                      <StoryForm
                        action={updateStory.bind(null, story.id)}
                        buttonLabel="Save Changes"
                      >
                        <div className="mt-5 space-y-4">
                          <div>
                            <label className="mb-2 block text-sm font-semibold text-[#102A43]">
                              Story Title (English) *
                            </label>
                            <input
                              name="title"
                              required
                              defaultValue={story.title}
                              className={fieldClass}
                            />
                          </div>

                          <div>
                            <label className="mb-2 block text-sm font-semibold text-[#102A43]">
                              Story Title (Nepali)
                            </label>
                            <input
                              name="titleNe"
                              defaultValue={story.titleNe ?? ""}
                              className={fieldClass}
                            />
                          </div>

                          <div>
                            <label className="mb-2 block text-sm font-semibold text-[#102A43]">
                              Video URL *
                            </label>
                            <input
                              name="videoUrl"
                              type="url"
                              required
                              defaultValue={story.videoUrl}
                              className={fieldClass}
                            />
                          </div>

                          <div>
                            <ImageUpload
                              name="thumbnail"
                              label="Video Thumbnail"
                              defaultValue={story.thumbnail ?? ""}
                            />
                          </div>

                          <div>
                            <label className="mb-2 block text-sm font-semibold text-[#102A43]">
                              Category
                            </label>
                            <input
                              name="category"
                              defaultValue={story.category ?? ""}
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
                              defaultValue={story.displayOrder}
                              className={fieldClass}
                            />
                          </div>

                          <div>
                            <label className="mb-2 block text-sm font-semibold text-[#102A43]">
                              Description (English)
                            </label>
                            <textarea
                              name="description"
                              rows={3}
                              defaultValue={story.description ?? ""}
                              className={fieldClass}
                            />
                          </div>

                          <div>
                            <label className="mb-2 block text-sm font-semibold text-[#102A43]">
                              Description (Nepali)
                            </label>
                            <textarea
                              name="descriptionNe"
                              rows={3}
                              defaultValue={story.descriptionNe ?? ""}
                              className={fieldClass}
                            />
                          </div>

                          <label className="flex items-center gap-3 text-sm font-medium text-slate-700">
                            <input
                              type="checkbox"
                              name="isPublished"
                              defaultChecked={story.isPublished}
                              className="h-4 w-4 accent-[#14532D]"
                            />
                            Published
                          </label>
                        </div>
                      </StoryForm>
                    </details>

                    {/* DELETE STORY */}
                    <form
                      action={deleteStory.bind(null, story.id)}
                      className="mt-4 border-t border-slate-100 pt-4"
                    >
                      <button
                        type="submit"
                        className="text-sm font-semibold text-red-600 hover:text-red-800"
                      >
                        Delete Story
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