
import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import ImageUpload from "../gallery/image-upload";
import {
  createEvent,
  updateEvent,
  deleteEvent,
} from "./actions";
import EventForm from "./event-form";

export const instant = false;

type EventStatus = "DRAFT" | "PUBLISHED" | "ARCHIVED";

const fieldClass =
  "w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-[#14532D] focus:ring-2 focus:ring-green-100";

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

function StatusBadge({ status }: { status: EventStatus }) {
  const styles: Record<EventStatus, string> = {
    DRAFT: "bg-slate-100 text-slate-600",
    PUBLISHED: "bg-emerald-100 text-emerald-700",
    ARCHIVED: "bg-amber-100 text-amber-700",
  };

  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-semibold ${styles[status]}`}
    >
      {status}
    </span>
  );
}

export default async function EventsPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/admin/login");
  }

  const admin = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      role: true,
      schoolId: true,
    },
  });

  if (
    !admin ||
    !["SUPER_ADMIN", "SCHOOL_ADMIN", "EDITOR"].includes(admin.role) ||
    !admin.schoolId
  ) {
    redirect("/admin/login");
  }

  const schoolId = admin.schoolId;

  const events = await prisma.event.findMany({
    where: { schoolId },
    orderBy: { startDate: "desc" },
  });

  const publishedCount = events.filter(
    (event) => event.status === "PUBLISHED"
  ).length;

  const draftCount = events.filter(
    (event) => event.status === "DRAFT"
  ).length;

  const archivedCount = events.filter(
    (event) => event.status === "ARCHIVED"
  ).length;

  return (
    <div className="min-h-screen bg-slate-50 p-5 sm:p-8">
      <div className="mx-auto max-w-7xl space-y-8">

        {/* Page Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <Link
              href="/admin/dashboard"
              className="mb-3 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-[#14532D]"
            >
              ← Back to Dashboard
            </Link>

            <h1 className="text-3xl font-bold tracking-tight text-[#102A43]">
              Events Management
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Create and manage your school&apos;s upcoming events.
            </p>
          </div>

          <a
            href="#create-event"
            className="inline-flex items-center justify-center rounded-xl bg-[#14532D] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-green-800"
          >
            + Create New Event
          </a>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-slate-500">
              Total Events
            </p>
            <p className="mt-2 text-3xl font-bold text-[#102A43]">
              {events.length}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-slate-500">
              Published Events
            </p>
            <p className="mt-2 text-3xl font-bold text-emerald-600">
              {publishedCount}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-slate-500">
              Draft / Archived
            </p>
            <p className="mt-2 text-3xl font-bold text-slate-600">
              {draftCount} / {archivedCount}
            </p>
          </div>
        </div>

        {/* Create Event Form */}
        <section
          id="create-event"
          className="scroll-mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
        >
          <div className="mb-6">
            <h2 className="text-xl font-bold text-[#102A43]">
              Create New Event
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Enter event details in English and Nepali.
            </p>
          </div>

          <EventForm action={createEvent} buttonLabel="Save Event">
            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#102A43]">
                  Event Title (English) *
                </label>
                <input
                  name="title"
                  required
                  placeholder="Annual Sports Day"
                  className={fieldClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#102A43]">
                  Event Title (Nepali)
                </label>
                <input
                  name="titleNe"
                  placeholder="वार्षिक खेलकुद दिवस"
                  className={fieldClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#102A43]">
                  Start Date *
                </label>
                <input
                  type="datetime-local"
                  name="startDate"
                  required
                  className={fieldClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#102A43]">
                  End Date
                </label>
                <input
                  type="datetime-local"
                  name="endDate"
                  className={fieldClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#102A43]">
                  Location
                </label>
                <input
                  name="location"
                  placeholder="School Auditorium"
                  className={fieldClass}
                />
              </div>
            </div>

            {/* Event Image Upload */}
            <div>
              <ImageUpload
                name="image"
                label="Event Image"
              />
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#102A43]">
                  Description (English)
                </label>
                <textarea
                  name="description"
                  rows={5}
                  placeholder="Describe your event..."
                  className={fieldClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#102A43]">
                  Description (Nepali)
                </label>
                <textarea
                  name="descriptionNe"
                  rows={5}
                  placeholder="कार्यक्रमको विवरण..."
                  className={fieldClass}
                />
              </div>
            </div>

            <div className="max-w-sm">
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
                <option value="ARCHIVED">Archive</option>
              </select>
            </div>
          </EventForm>
        </section>

        {/* Events List */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-6">
            <h2 className="text-xl font-bold text-[#102A43]">
              All Events
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Manage existing school events.
            </p>
          </div>

          {events.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 px-6 py-12 text-center">
              <p className="text-3xl">📅</p>
              <h3 className="mt-3 font-semibold text-slate-800">
                No events created yet
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Create your first school event using the form above.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {events.map((event) => (
                <details
                  key={event.id}
                  className="group rounded-xl border border-slate-200 bg-white"
                >
                  <summary className="flex cursor-pointer list-none flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
                    <div>
                      <h3 className="font-bold text-[#102A43]">
                        {event.title}
                      </h3>
                      <p className="mt-1 text-sm text-slate-500">
                        {formatDate(event.startDate)}
                        {event.location ? ` · ${event.location}` : ""}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <StatusBadge
                        status={event.status as EventStatus}
                      />
                      <span className="text-slate-400 transition group-open:rotate-180">
                        ▼
                      </span>
                    </div>
                  </summary>

                  <div className="border-t border-slate-100 p-5">

                    {/* Update Event Form */}
                    <EventForm
                      action={updateEvent.bind(null, event.id)}
                      buttonLabel="Update Event"
                    >
                      <div className="grid gap-5 md:grid-cols-2">
                        <div>
                          <label className="mb-2 block text-sm font-semibold text-[#102A43]">
                            Event Title (English) *
                          </label>
                          <input
                            name="title"
                            required
                            defaultValue={event.title}
                            className={fieldClass}
                          />
                        </div>

                        <div>
                          <label className="mb-2 block text-sm font-semibold text-[#102A43]">
                            Event Title (Nepali)
                          </label>
                          <input
                            name="titleNe"
                            defaultValue={event.titleNe || ""}
                            className={fieldClass}
                          />
                        </div>

                        <div>
                          <label className="mb-2 block text-sm font-semibold text-[#102A43]">
                            Start Date *
                          </label>
                          <input
                            type="datetime-local"
                            name="startDate"
                            required
                            defaultValue={event.startDate.toISOString().slice(0, 16)}
                            className={fieldClass}
                          />
                        </div>

                        <div>
                          <label className="mb-2 block text-sm font-semibold text-[#102A43]">
                            End Date
                          </label>
                          <input
                            type="datetime-local"
                            name="endDate"
                            defaultValue={
                              event.endDate
                                ? event.endDate.toISOString().slice(0, 16)
                                : ""
                            }
                            className={fieldClass}
                          />
                        </div>

                        <div>
                          <label className="mb-2 block text-sm font-semibold text-[#102A43]">
                            Location
                          </label>
                          <input
                            name="location"
                            defaultValue={event.location || ""}
                            className={fieldClass}
                          />
                        </div>
                      </div>

                      {/* Existing / Replace Event Image */}
                      <div>
                        <ImageUpload
                          name="image"
                          label="Event Image"
                          defaultValue={event.image || ""}
                        />
                      </div>

                      <div className="grid gap-5 md:grid-cols-2">
                        <div>
                          <label className="mb-2 block text-sm font-semibold text-[#102A43]">
                            Description (English)
                          </label>
                          <textarea
                            name="description"
                            rows={4}
                            defaultValue={event.description || ""}
                            className={fieldClass}
                          />
                        </div>

                        <div>
                          <label className="mb-2 block text-sm font-semibold text-[#102A43]">
                            Description (Nepali)
                          </label>
                          <textarea
                            name="descriptionNe"
                            rows={4}
                            defaultValue={event.descriptionNe || ""}
                            className={fieldClass}
                          />
                        </div>
                      </div>

                      <div className="max-w-sm">
                        <label className="mb-2 block text-sm font-semibold text-[#102A43]">
                          Publication Status
                        </label>
                        <select
                          name="status"
                          defaultValue={event.status}
                          className={fieldClass}
                        >
                          <option value="DRAFT">Draft</option>
                          <option value="PUBLISHED">Published</option>
                          <option value="ARCHIVED">Archived</option>
                        </select>
                      </div>
                    </EventForm>

                    {/* Delete Event */}
                    <form
                      action={deleteEvent.bind(null, event.id)}
                      className="mt-3"
                    >
                      <button
                        type="submit"
                        className="rounded-xl border border-red-200 px-5 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                      >
                        Delete Event
                      </button>
                    </form>
                  </div>
                </details>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
