
"use client";

import { useRef, useState } from "react";

type ImageUploadProps = {
  name: string;
  label?: string;
  defaultValue?: string;
  value?: string;
  onChange?: (url: string) => void;
  schoolId?: string;
  previewFit?: "cover" | "contain";
};

export default function ImageUpload({
  name,
  label = "Upload Image",
  defaultValue = "",
  value,
  onChange,
  schoolId,
  previewFit = "cover",
}: ImageUploadProps) {
  const [internalImageUrl, setInternalImageUrl] = useState(defaultValue);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isControlled = value !== undefined;
  const imageUrl = isControlled ? value : internalImageUrl;

  function updateImageUrl(url: string) {
    if (!isControlled) {
      setInternalImageUrl(url);
    }

    onChange?.(url);
  }

  async function handleUpload(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];

    if (!file) return;

    setError("");
    setUploading(true);

    try {
      const formData = new FormData();
      formData.append("file", file);

      if (schoolId) {
        formData.append("schoolId", schoolId);
      }

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Image upload failed.");
      }

      if (!data.url) {
        throw new Error("The server did not return an image URL.");
      }

      updateImageUrl(data.url);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to upload image."
      );
    } finally {
      setUploading(false);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  }

  function handleRemove() {
    updateImageUrl("");
    setError("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  return (
    <div className="space-y-3">
      <label className="block text-sm font-semibold text-slate-800">
        {label}
      </label>

      <input
        type="hidden"
        name={name}
        value={imageUrl}
      />

      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        onChange={handleUpload}
        disabled={uploading}
        className="block w-full rounded-lg border border-slate-300 bg-white p-3 text-sm text-slate-900 file:mr-4 file:rounded-md file:border-0 file:bg-green-50 file:px-4 file:py-2 file:font-semibold file:text-green-800 hover:file:bg-green-100 disabled:opacity-50"
      />

      <p className="text-xs text-slate-500">
        JPG, PNG, WEBP or GIF. Maximum file size: 5 MB.
      </p>

      {uploading && (
        <p className="text-sm font-medium text-green-700">
          Uploading image...
        </p>
      )}

      {error && (
        <p className="text-sm text-red-600">
          {error}
        </p>
      )}

      {imageUrl && (
        <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
          <img
            src={imageUrl}
            alt="Uploaded preview"
            className={`h-48 w-full rounded-lg border border-slate-200 bg-white ${
              previewFit === "contain"
                ? "object-contain p-3"
                : "object-cover"
            }`}
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs font-medium text-green-700">
              Image uploaded successfully
            </p>

            <button
              type="button"
              onClick={handleRemove}
              disabled={uploading}
              className="rounded-lg border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
            >
              Remove Image
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
