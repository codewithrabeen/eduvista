
"use client";

import { useRef, useState } from "react";

type PdfUploadProps = {
  name: string;
  label?: string;
  defaultValue?: string;
  defaultFileName?: string;
};

export default function PdfUpload({
  name,
  label = "Upload PDF",
  defaultValue = "",
  defaultFileName = "",
}: PdfUploadProps) {
  const [fileUrl, setFileUrl] = useState(defaultValue);
  const [fileName, setFileName] = useState(defaultFileName);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function handleUpload(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];

    if (!file) return;

    setError("");

    if (file.type !== "application/pdf") {
      setError("Please select a PDF file.");
      event.target.value = "";
      return;
    }

    if (file.size === 0 || file.size > 5 * 1024 * 1024) {
      setError("PDF must be smaller than 5 MB.");
      event.target.value = "";
      return;
    }

    setUploading(true);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "PDF upload failed.");
      }

      setFileUrl(data.url);
      setFileName(data.fileName || file.name);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to upload PDF."
      );
    } finally {
      setUploading(false);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  }

  function handleRemove() {
    setFileUrl("");
    setFileName("");
    setError("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  return (
    <div className="space-y-3">
      <label className="block text-sm font-semibold text-slate-700">
        {label}
      </label>

      <input
        ref={fileInputRef}
        type="file"
        accept="application/pdf,.pdf"
        disabled={uploading}
        onChange={handleUpload}
        className="block w-full rounded-xl border border-slate-300 p-3 text-sm disabled:opacity-50"
      />

      <input
        type="hidden"
        name={name}
        value={fileUrl}
      />

      <input
        type="hidden"
        name="attachmentName"
        value={fileName}
      />

      {uploading && (
        <p className="text-sm font-medium text-blue-600">
          Uploading PDF...
        </p>
      )}

      {error && (
        <p className="text-sm text-red-600">{error}</p>
      )}

      {fileUrl && (
        <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-red-50 text-2xl">
              📄
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-slate-800">
                PDF attached successfully
              </p>

              <p className="truncate text-xs text-slate-500">
                {fileName}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href={fileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-100"
            >
              View PDF ↗
            </a>

            <button
              type="button"
              onClick={handleRemove}
              disabled={uploading}
              className="rounded-lg border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
            >
              Remove PDF
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
