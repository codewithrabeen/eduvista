"use client";

import { useActionState, useEffect, useState } from "react";
import ImageUpload from "./image-upload";
import type { GalleryFormState } from "./actions";

type GalleryAction = (
  previousState: GalleryFormState,
  formData: FormData
) => Promise<GalleryFormState>;

type GalleryFormProps = {
  action: GalleryAction;
  initialData?: {
    title?: string | null;
    titleNe?: string | null;
    description?: string | null;
    imageUrl?: string | null;
    category?: string | null;
    displayOrder?: number;
    isPublished?: boolean;
  };
  submitLabel: string;
};

const initialState: GalleryFormState = {
  success: false,
  message: "",
};

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#14532D] focus:ring-2 focus:ring-[#14532D]/10";

const labelClass =
  "mb-2 block text-sm font-semibold text-[#102A43]";

export default function GalleryForm({
  action,
  initialData,
  submitLabel,
}: GalleryFormProps) {
  const [state, formAction, pending] = useActionState(
    action,
    initialState
  );

  const [feedback, setFeedback] = useState<GalleryFormState | null>(
    null
  );

  useEffect(() => {
    if (!state.message) return;

    setFeedback(state);

    const timeout = setTimeout(() => {
      setFeedback(null);
    }, 4000);

    return () => clearTimeout(timeout);
  }, [state]);

  return (
    <form action={formAction} className="space-y-5">
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div>
          <label className={labelClass}>Title (English)</label>
          <input
            name="title"
            type="text"
            defaultValue={initialData?.title ?? ""}
            placeholder="Enter image title"
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>Title (Nepali)</label>
          <input
            name="titleNe"
            type="text"
            defaultValue={initialData?.titleNe ?? ""}
            placeholder="तस्बिरको शीर्षक लेख्नुहोस्"
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <ImageUpload
          name="imageUrl"
          label="Gallery Image *"
          defaultValue={initialData?.imageUrl ?? ""}
        />
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div>
          <label className={labelClass}>Category</label>
          <input
            name="category"
            type="text"
            defaultValue={initialData?.category ?? ""}
            placeholder="e.g. Sports, Events, Campus"
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>Display Order</label>
          <input
            name="displayOrder"
            type="number"
            min="0"
            step="1"
            defaultValue={initialData?.displayOrder ?? 0}
            placeholder="0"
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <label className={labelClass}>Description</label>
        <textarea
          name="description"
          rows={3}
          defaultValue={initialData?.description ?? ""}
          placeholder="Write a short description about this image..."
          className={inputClass}
        />
      </div>

      <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
        <input
          type="checkbox"
          name="isPublished"
          defaultChecked={initialData?.isPublished ?? true}
          className="h-4 w-4 accent-[#14532D]"
        />
        <span>
          <span className="block text-sm font-semibold text-[#102A43]">
            Publish this image
          </span>
          <span className="mt-1 block text-xs text-slate-500">
            Published images are visible on the public school website.
          </span>
        </span>
      </label>

      {feedback && (
        <div
          role="status"
          className={`rounded-xl border px-4 py-3 text-sm font-medium ${
            feedback.success
              ? "border-green-200 bg-green-50 text-green-800"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {feedback.message}
        </div>
      )}

      <div className="sticky bottom-4 z-10 flex justify-end rounded-xl border border-slate-200 bg-white/95 p-3 shadow-lg backdrop-blur">
        <button
          type="submit"
          disabled={pending}
          className="inline-flex min-w-40 items-center justify-center rounded-xl bg-[#14532D] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#166534] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending ? "Saving..." : submitLabel}
        </button>
      </div>
    </form>
  );
}