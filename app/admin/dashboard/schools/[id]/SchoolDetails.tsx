
"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import ImageUpload from "@/app/admin/dashboard/gallery/image-upload";

type School = {
  id: string;
  name: string;
  nameNe: string | null;
  slug: string;
  subdomain: string | null;
  customDomain: string | null;
  email: string | null;
  phone: string | null;
  website: string | null;
  address: string | null;
  addressNe: string | null;
  tagline: string | null;
  taglineNe: string | null;
  description: string | null;
  descriptionNe: string | null;
  logo: string | null;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  designPreset: string;
  status: "ACTIVE" | "INACTIVE";
  users: {
    id: string;
    name: string;
    email: string;
    role: "SUPER_ADMIN" | "SCHOOL_ADMIN" | "EDITOR";
    createdAt: Date;
  }[];
  _count: {
    users: number;
  };
};

type Props = {
  school: School;
};

type SchoolForm = {
  name: string;
  nameNe: string;
  slug: string;
  subdomain: string;
  customDomain: string;
  email: string;
  phone: string;
  website: string;
  address: string;
  addressNe: string;
  tagline: string;
  taglineNe: string;
  description: string;
  descriptionNe: string;
  logo: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  designPreset: string;
  status: "ACTIVE" | "INACTIVE";
};

export default function SchoolDetails({ school }: Props) {
  const router = useRouter();

  const [form, setForm] = useState<SchoolForm>({
    name: school.name,
    nameNe: school.nameNe || "",
    slug: school.slug,
    subdomain: school.subdomain || "",
    customDomain: school.customDomain || "",
    email: school.email || "",
    phone: school.phone || "",
    website: school.website || "",
    address: school.address || "",
    addressNe: school.addressNe || "",
    tagline: school.tagline || "",
    taglineNe: school.taglineNe || "",
    description: school.description || "",
    descriptionNe: school.descriptionNe || "",
    logo: school.logo || "",
    primaryColor: school.primaryColor,
    secondaryColor: school.secondaryColor,
    accentColor: school.accentColor,
    designPreset: school.designPreset || "premium-modern",
    status: school.status,
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [adminForm, setAdminForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "SCHOOL_ADMIN",
  });

  const [creatingAdmin, setCreatingAdmin] = useState(false);
  const [adminError, setAdminError] = useState("");
  const [adminSuccess, setAdminSuccess] = useState("");

  function handleChange(
    event: ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(`/api/admin/schools/${school.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to update school.");
      }

      setSuccess("School information updated successfully.");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleCreateAdmin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setCreatingAdmin(true);
    setAdminError("");
    setAdminSuccess("");

    try {
      const response = await fetch(
        `/api/admin/schools/${school.id}/admins`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(adminForm),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Failed to create administrator."
        );
      }

      setAdminSuccess("School administrator created successfully.");

      setAdminForm({
        name: "",
        email: "",
        password: "",
        role: "SCHOOL_ADMIN",
      });

      router.refresh();
    } catch (err) {
      setAdminError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setCreatingAdmin(false);
    }
  }

  return (
    <div className="space-y-8">
      {/* Edit School Information */}
      <form
        onSubmit={handleSubmit}
        className="space-y-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-5">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Edit School Information
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Update the school's profile, domain and website branding.
            </p>
          </div>

          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${
              form.status === "ACTIVE"
                ? "bg-green-50 text-green-800"
                : "bg-red-50 text-red-700"
            }`}
          >
            {form.status}
          </span>
        </div>

        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-800">
            {success}
          </div>
        )}

        {/* Basic Information */}
        <section>
          <h3 className="mb-4 font-semibold text-slate-900">
            Basic Information
          </h3>

          <div className="grid gap-5 md:grid-cols-2">
            <Field
              label="School Name"
              name="name"
              value={form.name}
              onChange={handleChange}
              required
            />

            <Field
              label="School Name (Nepali)"
              name="nameNe"
              value={form.nameNe}
              onChange={handleChange}
            />

            <Field
              label="School Slug"
              name="slug"
              value={form.slug}
              onChange={handleChange}
              required
            />

            <Field
              label="Tagline"
              name="tagline"
              value={form.tagline}
              onChange={handleChange}
            />

            <Field
              label="Tagline (Nepali)"
              name="taglineNe"
              value={form.taglineNe}
              onChange={handleChange}
            />

            <Field
              label="School Email"
              name="email"
              value={form.email}
              onChange={handleChange}
              type="email"
            />

            <Field
              label="Phone Number"
              name="phone"
              value={form.phone}
              onChange={handleChange}
            />

            <Field
              label="Website URL"
              name="website"
              value={form.website}
              onChange={handleChange}
              placeholder="https://www.school.com"
            />

            <div className="md:col-span-2">
              <ImageUpload
                name="logo"
                label="School Logo"
                schoolId={school.id}
                value={form.logo}
                onChange={(url) =>
                  setForm((previous) => ({
                    ...previous,
                    logo: url,
                  }))
                }
                previewFit="contain"
              />
            </div>
          </div>
        </section>

        {/* Homepage Design */}
        <section className="border-t border-slate-100 pt-6">
          <h3 className="mb-2 font-semibold text-slate-900">
            Homepage Design
          </h3>

          <p className="mb-4 text-sm text-slate-500">
            Choose the layout and visual style used on this school's
            public homepage.
          </p>

          <div className="max-w-xl">
            <label
              htmlFor="designPreset"
              className="mb-2 block text-sm font-medium text-slate-800"
            >
              Website Template
            </label>

            <select
              id="designPreset"
              name="designPreset"
              value={form.designPreset}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none focus:border-[#14532D] focus:ring-2 focus:ring-green-100"
            >
              <option value="premium-modern">
                Premium Modern
              </option>

              <option value="traditional-academic">
                Traditional Academic
              </option>

              <option value="modern-vibrant">
                Modern &amp; Vibrant
              </option>

              <option value="international-school">
                International School
              </option>
            </select>
            

            <p className="mt-2 text-xs text-slate-500">
              Changing this setting changes the layout and presentation
              of the school's public homepage.
            </p>
          </div>
        </section>

        {/* Address */}
        <section className="border-t border-slate-100 pt-6">
          <h3 className="mb-4 font-semibold text-slate-900">
            Address
          </h3>

          <div className="grid gap-5 md:grid-cols-2">
            <Field
              label="Address"
              name="address"
              value={form.address}
              onChange={handleChange}
            />

            <Field
              label="Address (Nepali)"
              name="addressNe"
              value={form.addressNe}
              onChange={handleChange}
            />
          </div>
        </section>

        {/* Domain Configuration */}
        <section className="border-t border-slate-100 pt-6">
          <h3 className="mb-2 font-semibold text-slate-900">
            Domain Configuration
          </h3>

          <p className="mb-4 text-sm text-slate-500">
            Configure the school's EduVista subdomain or custom domain.
          </p>

          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <Field
                label="EduVista Subdomain"
                name="subdomain"
                value={form.subdomain}
                onChange={handleChange}
                placeholder="himalayanvalley"
              />

              {form.subdomain && (
                <p className="mt-2 text-xs text-slate-500">
                  Preview: {form.subdomain}.eduvista.com
                </p>
              )}
            </div>

            <Field
              label="Custom Domain"
              name="customDomain"
              value={form.customDomain}
              onChange={handleChange}
              placeholder="www.school.edu.np"
            />
          </div>

          <p className="mt-3 text-xs text-slate-500">
            Saving a domain here only stores its configuration. DNS,
            SSL and domain routing must be configured separately.
          </p>
        </section>

        {/* School Description */}
        <section className="border-t border-slate-100 pt-6">
          <h3 className="mb-4 font-semibold text-slate-900">
            School Description
          </h3>

          <div className="grid gap-5 md:grid-cols-2">
            <TextAreaField
              label="Description"
              name="description"
              value={form.description}
              onChange={handleChange}
            />

            <TextAreaField
              label="Description (Nepali)"
              name="descriptionNe"
              value={form.descriptionNe}
              onChange={handleChange}
            />
          </div>
        </section>

        {/* Website Branding */}
        <section className="border-t border-slate-100 pt-6">
          <h3 className="mb-4 font-semibold text-slate-900">
            Website Branding
          </h3>

          <div className="grid gap-5 md:grid-cols-3">
            <ColorField
              label="Primary Color"
              name="primaryColor"
              value={form.primaryColor}
              onChange={handleChange}
            />

            <ColorField
              label="Secondary Color"
              name="secondaryColor"
              value={form.secondaryColor}
              onChange={handleChange}
            />

            <ColorField
              label="Accent Color"
              name="accentColor"
              value={form.accentColor}
              onChange={handleChange}
            />
          </div>
        </section>

        {/* School Status */}
        <section className="border-t border-slate-100 pt-6">
          <h3 className="mb-4 font-semibold text-slate-900">
            School Status
          </h3>

          <div className="max-w-md">
            <label
              htmlFor="status"
              className="mb-2 block text-sm font-medium text-slate-800"
            >
              Account Status
            </label>

            <select
              id="status"
              name="status"
              value={form.status}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none focus:border-[#14532D] focus:ring-2 focus:ring-green-100"
            >
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Suspended</option>
            </select>

            <p className="mt-2 text-xs text-slate-500">
              Suspended schools' regular administrators will not be able
              to access their dashboards.
            </p>
          </div>
        </section>

        {/* Save Changes */}
        <div className="sticky bottom-0 flex justify-end border-t border-slate-200 bg-white py-4">
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-[#14532D] px-8 py-3 font-semibold text-white transition hover:bg-green-900 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? "Saving Changes..." : "Save School Changes"}
          </button>
        </div>
      </form>

      {/* School Administrators */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-5">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              School Administrators
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Manage accounts connected to this school.
            </p>
          </div>

          <span className="rounded-full bg-green-50 px-3 py-1 text-sm font-semibold text-green-800">
            {school._count.users} Total Accounts
          </span>
        </div>

        {school.users.length === 0 ? (
          <p className="rounded-lg bg-slate-50 p-5 text-center text-sm text-slate-500">
            No user accounts are connected to this school yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="px-4 py-3 font-semibold">Name</th>
                  <th className="px-4 py-3 font-semibold">Email</th>
                  <th className="px-4 py-3 font-semibold">Role</th>
                  <th className="px-4 py-3 font-semibold">Created</th>
                </tr>
              </thead>

              <tbody>
                {school.users.map((user) => (
                  <tr
                    key={user.id}
                    className="border-b border-slate-100 last:border-0"
                  >
                    <td className="px-4 py-4 font-medium text-slate-900">
                      {user.name}
                    </td>

                    <td className="px-4 py-4 text-slate-600">
                      {user.email}
                    </td>

                    <td className="px-4 py-4">
                      <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                        {user.role.replace("_", " ")}
                      </span>
                    </td>

                    <td className="px-4 py-4 text-slate-500">
                      {new Date(user.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Add School Administrator */}
        <div className="mt-8 border-t border-slate-200 pt-6">
          <h3 className="text-lg font-semibold text-[#102A43]">
            Add School Administrator
          </h3>

          <p className="mt-1 text-sm text-slate-500">
            Create another administrator account for this school.
          </p>

          <form
            onSubmit={handleCreateAdmin}
            className="mt-5 space-y-4"
          >
            <div>
              <label className="mb-1 block text-sm font-medium text-[#102A43]">
                Account Role
              </label>

              <select
                value={adminForm.role}
                onChange={(event) =>
                  setAdminForm({
                    ...adminForm,
                    role: event.target.value,
                  })
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none focus:border-[#14532D] focus:ring-2 focus:ring-[#14532D]/20"
              >
                <option value="SCHOOL_ADMIN">
                  School Administrator
                </option>
                <option value="EDITOR">Editor</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-[#102A43]">
                Administrator Name
              </label>

              <input
                type="text"
                required
                value={adminForm.name}
                onChange={(event) =>
                  setAdminForm({
                    ...adminForm,
                    name: event.target.value,
                  })
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none focus:border-[#14532D] focus:ring-2 focus:ring-[#14532D]/20"
                placeholder="Enter administrator name"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-[#102A43]">
                Email Address
              </label>

              <input
                type="email"
                required
                value={adminForm.email}
                onChange={(event) =>
                  setAdminForm({
                    ...adminForm,
                    email: event.target.value,
                  })
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none focus:border-[#14532D] focus:ring-2 focus:ring-[#14532D]/20"
                placeholder="admin@school.com"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-[#102A43]">
                Temporary Password
              </label>

              <input
                type="password"
                required
                minLength={12}
                autoComplete="new-password"
                value={adminForm.password}
                onChange={(event) =>
                  setAdminForm({
                    ...adminForm,
                    password: event.target.value,
                  })
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none focus:border-[#14532D] focus:ring-2 focus:ring-[#14532D]/20"
                placeholder="Minimum 12 characters"
              />
            </div>

            {adminError && (
              <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                {adminError}
              </p>
            )}

            {adminSuccess && (
              <p className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
                {adminSuccess}
              </p>
            )}

            <button
              type="submit"
              disabled={creatingAdmin}
              className="rounded-lg bg-[#14532D] px-6 py-3 font-medium text-white transition hover:bg-[#166534] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {creatingAdmin
                ? "Creating Administrator..."
                : "Create Administrator"}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}

type FieldProps = {
  label: string;
  name: string;
  value: string;
  onChange: (
    event: ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => void;
  type?: string;
  required?: boolean;
  placeholder?: string;
};

function Field({
  label,
  name,
  value,
  onChange,
  type = "text",
  required = false,
  placeholder,
}: FieldProps) {
  return (
    <div>
      <label
        htmlFor={name}
        className="mb-2 block text-sm font-medium text-slate-800"
      >
        {label}
      </label>

      <input
        id={name}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        required={required}
        placeholder={placeholder}
        autoComplete="off"
        className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none placeholder:text-slate-400 focus:border-[#14532D] focus:ring-2 focus:ring-green-100"
      />
    </div>
  );
}

function TextAreaField({
  label,
  name,
  value,
  onChange,
}: FieldProps) {
  return (
    <div>
      <label
        htmlFor={name}
        className="mb-2 block text-sm font-medium text-slate-800"
      >
        {label}
      </label>

      <textarea
        id={name}
        name={name}
        value={value}
        onChange={onChange}
        rows={5}
        className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none placeholder:text-slate-400 focus:border-[#14532D] focus:ring-2 focus:ring-green-100"
      />
    </div>
  );
}

function ColorField({
  label,
  name,
  value,
  onChange,
}: FieldProps) {
  return (
    <div>
      <label
        htmlFor={name}
        className="mb-2 block text-sm font-medium text-slate-800"
      >
        {label}
      </label>

      <div className="flex items-center gap-3 rounded-lg border border-slate-300 bg-white p-2">
        <input
          type="color"
          aria-label={`${label} color picker`}
          value={
            /^#[0-9A-Fa-f]{6}$/.test(value) ? value : "#14532D"
          }
          onChange={(event) =>
            onChange({
              target: {
                name,
                value: event.target.value,
              },
            } as ChangeEvent<HTMLInputElement>)
          }
          className="h-10 w-12 cursor-pointer rounded border-0 bg-transparent"
        />

        <input
          id={name}
          name={name}
          value={value}
          onChange={onChange}
          className="min-w-0 flex-1 border-0 bg-transparent px-2 py-2 text-slate-900 outline-none"
        />
      </div>
    </div>
  );
}
