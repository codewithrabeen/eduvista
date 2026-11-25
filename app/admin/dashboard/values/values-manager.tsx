
"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

type SchoolValue = {
  id: string;
  title: string;
  titleNe: string;
  description: string;
  descriptionNe: string;
  displayOrder: number;
};

type ValuesManagerProps = {
  initialTitle: string;
  initialTitleNe: string;
  initialValues: SchoolValue[];
};

const fieldClass =
  "w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-[#14532D] focus:ring-2 focus:ring-green-100";

const emptyForm = {
  title: "",
  titleNe: "",
  description: "",
  descriptionNe: "",
};

export default function ValuesManager({
  initialTitle,
  initialTitleNe,
  initialValues,
}: ValuesManagerProps) {
  const router = useRouter();

  const [title, setTitle] = useState(initialTitle);
  const [titleNe, setTitleNe] = useState(initialTitleNe);
  const [values, setValues] = useState(initialValues);

  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);

  async function apiRequest(
    url: string,
    method: string,
    body?: unknown
  ) {
    const response = await fetch(url, {
      method,
      headers: {
        "Content-Type": "application/json",
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Something went wrong.");
    }

    return data;
  }

  function showMessage(text: string, isError = false) {
    setMessage(text);
    setError(isError);
  }

  async function saveSectionHeading(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      await apiRequest("/api/admin/values", "PUT", {
        sectionTitle: title,
        sectionTitleNe: titleNe,
      });

      showMessage("Section heading saved successfully.");
      router.refresh();
    } catch (err) {
      showMessage(
        err instanceof Error ? err.message : "Unable to save heading.",
        true
      );
    } finally {
      setLoading(false);
    }
  }

  function startEditing(value: SchoolValue) {
    setEditingId(value.id);
    setForm({
      title: value.title,
      titleNe: value.titleNe,
      description: value.description,
      descriptionNe: value.descriptionNe,
    });
    setMessage("");
  }

  function cancelEditing() {
    setEditingId(null);
    setForm(emptyForm);
  }

  async function saveValue(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      if (!form.title.trim()) {
        throw new Error("Please enter a value title in English.");
      }

      if (editingId) {
        await apiRequest("/api/admin/values", "PUT", {
          id: editingId,
          ...form,
        });

        showMessage("Value updated successfully.");
      } else {
        await apiRequest("/api/admin/values", "POST", form);
        showMessage("New value added successfully.");
      }

      setForm(emptyForm);
      setEditingId(null);
      router.refresh();
    } catch (err) {
      showMessage(
        err instanceof Error ? err.message : "Unable to save value.",
        true
      );
    } finally {
      setLoading(false);
    }
  }

  async function deleteValue(id: string) {
    if (!window.confirm("Are you sure you want to delete this value?")) {
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      await apiRequest(
        `/api/admin/values?id=${encodeURIComponent(id)}`,
        "DELETE"
      );

      setValues((current) => current.filter((value) => value.id !== id));
      showMessage("Value deleted successfully.");
      router.refresh();
    } catch (err) {
      showMessage(
        err instanceof Error ? err.message : "Unable to delete value.",
        true
      );
    } finally {
      setLoading(false);
    }
  }

  async function moveValue(index: number, direction: -1 | 1) {
    const targetIndex = index + direction;

    if (targetIndex < 0 || targetIndex >= values.length) {
      return;
    }

    const updatedValues = [...values];

    [updatedValues[index], updatedValues[targetIndex]] = [
      updatedValues[targetIndex],
      updatedValues[index],
    ];

    setValues(updatedValues);
    setLoading(true);
    setMessage("");

    try {
      await apiRequest("/api/admin/values", "PUT", {
        orderedIds: updatedValues.map((value) => value.id),
      });

      showMessage("Display order updated.");
      router.refresh();
    } catch (err) {
      setValues(values);
      showMessage(
        err instanceof Error ? err.message : "Unable to reorder values.",
        true
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-8">
      {message && (
        <div
          className={`rounded-xl border p-4 text-sm font-medium ${
            error
              ? "border-red-200 bg-red-50 text-red-800"
              : "border-green-200 bg-green-50 text-green-800"
          }`}
        >
          {message}
        </div>
      )}

      {/* SECTION HEADING */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="mb-5 text-xl font-bold text-[#102A43]">
          Section Heading
        </h2>

        <form onSubmit={saveSectionHeading} className="space-y-5">
          <div>
            <label className="mb-2 block text-sm font-semibold text-[#102A43]">
              Heading (English)
            </label>
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Our Core Values"
              className={fieldClass}
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-[#102A43]">
              Heading (Nepali)
            </label>
            <input
              value={titleNe}
              onChange={(event) => setTitleNe(event.target.value)}
              placeholder="हाम्रा मुख्य मूल्यहरू"
              className={fieldClass}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="rounded-xl bg-[#14532D] px-6 py-3 font-semibold text-white transition hover:bg-green-800 disabled:opacity-60"
          >
            {loading ? "Saving..." : "Save Section Heading"}
          </button>
        </form>
      </section>

      {/* EXISTING VALUES */}
      <section className="space-y-5">
        <div>
          <h2 className="text-xl font-bold text-[#102A43]">
            Your Value Cards ({values.length})
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Edit, delete, or change the order of your school's values.
          </p>
        </div>

        {values.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-500">
            No school values added yet. Use the form below to add your first
            value.
          </div>
        )}

        {values.map((value, index) => (
          <div
            key={value.id}
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            {editingId === value.id ? (
              <form onSubmit={saveValue} className="space-y-5">
                <h3 className="text-lg font-bold text-[#102A43]">
                  Edit Value
                </h3>

                <ValueFields form={form} setForm={setForm} />

                <div className="flex flex-wrap gap-3">
                  <button
                    type="submit"
                    disabled={loading}
                    className="rounded-xl bg-[#14532D] px-6 py-3 font-semibold text-white hover:bg-green-800 disabled:opacity-60"
                  >
                    {loading ? "Saving..." : "Save Changes"}
                  </button>

                  <button
                    type="button"
                    onClick={cancelEditing}
                    className="rounded-xl border border-slate-300 px-6 py-3 font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <>
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex gap-4">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#14532D]/10 font-bold text-[#14532D]">
                      {index + 1}
                    </span>

                    <div className="min-w-0">
                      <h3 className="text-lg font-bold text-[#102A43]">
                        {value.title}
                      </h3>

                      {value.titleNe && (
                        <p className="mt-1 text-sm text-slate-600">
                          {value.titleNe}
                        </p>
                      )}

                      {value.description && (
                        <p className="mt-3 text-sm leading-6 text-slate-600">
                          {value.description}
                        </p>
                      )}

                      {value.descriptionNe && (
                        <p className="mt-2 text-sm leading-6 text-slate-600">
                          {value.descriptionNe}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                    <button
                      type="button"
                      disabled={loading || index === 0}
                      onClick={() => moveValue(index, -1)}
                      className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                    >
                      ↑
                    </button>

                    <button
                      type="button"
                      disabled={loading || index === values.length - 1}
                      onClick={() => moveValue(index, 1)}
                      className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                    >
                      ↓
                    </button>

                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => startEditing(value)}
                      className="rounded-lg bg-slate-100 px-4 py-2 text-sm font-semibold text-[#102A43] hover:bg-slate-200 disabled:opacity-50"
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => deleteValue(value.id)}
                      className="rounded-lg bg-red-50 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        ))}
      </section>

      {/* ADD VALUE */}
      {!editingId && (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-2 text-xl font-bold text-[#102A43]">
            Add a New Value
          </h2>

          <p className="mb-6 text-sm text-slate-600">
            Add a new value card to your school's homepage.
          </p>

          <form onSubmit={saveValue} className="space-y-5">
            <ValueFields form={form} setForm={setForm} />

            <button
              type="submit"
              disabled={loading}
              className="rounded-xl bg-[#14532D] px-7 py-3 font-semibold text-white shadow-sm transition hover:bg-green-800 disabled:opacity-60"
            >
              {loading ? "Adding..." : "Add Value"}
            </button>
          </form>
        </section>
      )}
    </div>
  );
}

function ValueFields({
  form,
  setForm,
}: {
  form: typeof emptyForm;
  setForm: React.Dispatch<React.SetStateAction<typeof emptyForm>>;
}) {
  return (
    <>
      <div>
        <label className="mb-2 block text-sm font-semibold text-[#102A43]">
          Value Title (English) *
        </label>
        <input
          required
          value={form.title}
          onChange={(event) =>
            setForm({ ...form, title: event.target.value })
          }
          placeholder="Academic Excellence"
          className={fieldClass}
        />
      </div>

      <div>
        <label className="mb-2 block text-sm font-semibold text-[#102A43]">
          Value Title (Nepali)
        </label>
        <input
          value={form.titleNe}
          onChange={(event) =>
            setForm({ ...form, titleNe: event.target.value })
          }
          placeholder="शैक्षिक उत्कृष्टता"
          className={fieldClass}
        />
      </div>

      <div>
        <label className="mb-2 block text-sm font-semibold text-[#102A43]">
          Description (English)
        </label>
        <textarea
          rows={3}
          value={form.description}
          onChange={(event) =>
            setForm({ ...form, description: event.target.value })
          }
          placeholder="Describe this school value..."
          className={fieldClass}
        />
      </div>

      <div>
        <label className="mb-2 block text-sm font-semibold text-[#102A43]">
          Description (Nepali)
        </label>
        <textarea
          rows={3}
          value={form.descriptionNe}
          onChange={(event) =>
            setForm({ ...form, descriptionNe: event.target.value })
          }
          placeholder="यस विद्यालयको मूल्यबारे वर्णन गर्नुहोस्..."
          className={fieldClass}
        />
      </div>
    </>
  );
}
