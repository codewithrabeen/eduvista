
"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdminSchool } from "@/lib/admin-auth";

export type EventFormState = {
  success: boolean;
  message: string;
};

const CONTENT_ROLES = [
  "SUPER_ADMIN",
  "SCHOOL_ADMIN",
  "EDITOR",
] as const;

function getText(formData: FormData, field: string) {
  return String(formData.get(field) ?? "").trim();
}

function getEventData(formData: FormData) {
  const title = getText(formData, "title");
  const titleNe = getText(formData, "titleNe");
  const description = getText(formData, "description");
  const descriptionNe = getText(formData, "descriptionNe");
  const location = getText(formData, "location");
  const image = getText(formData, "image");
  const startDateValue = getText(formData, "startDate");
  const endDateValue = getText(formData, "endDate");
  const status = getText(formData, "status");

  if (!title) {
    throw new Error("Event title is required.");
  }

  if (!startDateValue) {
    throw new Error("Event start date is required.");
  }

  if (!["DRAFT", "PUBLISHED", "ARCHIVED"].includes(status)) {
    throw new Error("Invalid event status.");
  }

  const startDate = new Date(startDateValue);
  const endDate = endDateValue ? new Date(endDateValue) : null;

  if (Number.isNaN(startDate.getTime())) {
    throw new Error("Invalid event start date.");
  }

  if (endDate && Number.isNaN(endDate.getTime())) {
    throw new Error("Invalid event end date.");
  }

  if (endDate && endDate < startDate) {
    throw new Error("End date cannot be earlier than start date.");
  }

  return {
    title,
    titleNe: titleNe || null,
    description: description || null,
    descriptionNe: descriptionNe || null,
    location: location || null,
    image: image || null,
    startDate,
    endDate,
    status: status as "DRAFT" | "PUBLISHED" | "ARCHIVED",
  };
}

function getErrorMessage(error: unknown) {
  return error instanceof Error
    ? error.message
    : "Something went wrong. Please try again.";
}

export async function createEvent(
  _prevState: EventFormState,
  formData: FormData
): Promise<EventFormState> {
  try {
    const { schoolId } = await requireAdminSchool(CONTENT_ROLES);
    const eventData = getEventData(formData);

    await prisma.event.create({
      data: {
        ...eventData,
        schoolId,
      },
    });

    revalidatePath("/admin/dashboard/events");
    revalidatePath("/");

    return {
      success: true,
      message: "Event created successfully!",
    };
  } catch (error) {
    console.error("Create event error:", error);

    return {
      success: false,
      message: getErrorMessage(error),
    };
  }
}

export async function updateEvent(
  id: string,
  _prevState: EventFormState,
  formData: FormData
): Promise<EventFormState> {
  try {
    const { schoolId } = await requireAdminSchool(CONTENT_ROLES);

    if (!id) {
      throw new Error("Event ID is required.");
    }

    const eventData = getEventData(formData);

    const result = await prisma.event.updateMany({
      where: {
        id,
        schoolId,
      },
      data: eventData,
    });

    if (result.count !== 1) {
      throw new Error("Event not found or access denied.");
    }

    revalidatePath("/admin/dashboard/events");
    revalidatePath("/");

    return {
      success: true,
      message: "Event updated successfully!",
    };
  } catch (error) {
    console.error("Update event error:", error);

    return {
      success: false,
      message: getErrorMessage(error),
    };
  }
}

export async function deleteEvent(id: string) {
  const { schoolId } = await requireAdminSchool(CONTENT_ROLES);

  const result = await prisma.event.deleteMany({
    where: {
      id,
      schoolId,
    },
  });

  if (result.count !== 1) {
    throw new Error("Event not found or access denied.");
  }

  revalidatePath("/admin/dashboard/events");
  revalidatePath("/");
}
