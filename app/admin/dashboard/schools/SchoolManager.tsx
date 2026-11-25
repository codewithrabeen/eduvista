"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";

type School = {
  id: string;
  name: string;
  slug: string;
  subdomain: string | null;
  customDomain: string | null;
  email: string | null;
  phone: string | null;
  status: "ACTIVE" | "INACTIVE";
  createdAt: string;
  _count: { users: number };
};

const initialForm = {
  name: "",
  nameNe: "",
  slug: "",
  tagline: "",
  taglineNe: "",
  schoolEmail: "",
  phone: "",
  website: "",
  address: "",
  addressNe: "",
  logo: "",
  favicon: "",
  primaryColor: "#14532D",
  secondaryColor: "#FFFFFF",
  accentColor: "#FACC15",
  designPreset: "premium-modern",
  fontFamily: "modern",
  subdomain: "",
  customDomain: "",
  adminName: "",
  adminEmail: "",
  adminPassword: "",
};

const designs = [
  {
    id: "premium-modern",
    name: "Premium Modern",
    description: "Elegant, spacious layouts with refined typography and large photography.",
    colors: ["#102B46", "#E9EEF3", "#C5A46D"],
    style: "rounded",
  },
  {
    id: "traditional-academic",
    name: "Traditional Academic",
    description: "Formal, prestigious presentation with classic styling and structured sections.",
    colors: ["#142D4E", "#F5F0E5", "#C5A45B"],
    style: "square",
  },
  {
    id: "modern-vibrant",
    name: "Modern & Vibrant",
    description: "Welcoming, colourful layouts with energetic sections and engaging visuals.",
    colors: ["#F97362", "#FFF4E8", "#8B5CF6"],
    style: "pill",
  },
] as const;

type FormState = typeof initialForm;

export default function SchoolManager() {
  const [schools, setSchools] = useState<School[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [form, setForm] = useState<FormState>({ ...initialForm });

  async function loadSchools() {
    try {
      setLoading(true);
      const response = await fetch("/api/admin/schools");
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to load schools.");
      }

      setSchools(data.schools || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load schools.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadSchools();
  }, []);

  function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  }

  function updateField(name: keyof FormState, value: string) {
    setForm((previous) => ({ ...previous, [name]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setSaving(true);

    try {
      const response = await fetch("/api/admin/schools", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          designSettings: {
            fontFamily: form.fontFamily,
          },
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to create school.");
      }

      setSuccess(
        `School "${data.school.name}" and its administrator were created successfully.`
      );
      setForm({ ...initialForm });
      await loadSchools();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-6">
          <h2 className="text-xl font-bold text-slate-900">Create New School</h2>
          <p className="mt-1 text-sm text-slate-500">
            Register a school, configure its website and create its first administrator.
          </p>
        </div>

        {error && (
          <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}
        {success && (
          <div className="mb-5 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-800">
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-8">
          <section>
            <h3 className="mb-4 font-semibold text-slate-800">School Information</h3>
            <div className="grid gap-5 md:grid-cols-2">
              <Field label="School Name" name="name" value={form.name} onChange={handleChange} placeholder="Example: Sunrise Secondary School" required />
              <Field label="School Slug" name="slug" value={form.slug} onChange={handleChange} placeholder="sunrise-secondary-school" required />
              <Field label="School Email" name="schoolEmail" value={form.schoolEmail} onChange={handleChange} placeholder="info@school.com" type="email" />
              <Field label="Phone Number" name="phone" value={form.phone} onChange={handleChange} placeholder="+977 98XXXXXXXX" />
              <Field label="School Name (Nepali)" name="nameNe" value={form.nameNe} onChange={handleChange} placeholder="विद्यालयको नाम" />
              <Field label="Tagline (English)" name="tagline" value={form.tagline} onChange={handleChange} placeholder="Excellence in Education" />
              <Field label="Tagline (Nepali)" name="taglineNe" value={form.taglineNe} onChange={handleChange} placeholder="शिक्षामा उत्कृष्टता" />
              <Field label="Website URL" name="website" value={form.website} onChange={handleChange} placeholder="https://www.school.com" />
              <Field label="Address (English)" name="address" value={form.address} onChange={handleChange} placeholder="School address" />
              <Field label="Address (Nepali)" name="addressNe" value={form.addressNe} onChange={handleChange} placeholder="विद्यालयको ठेगाना" />
            </div>
          </section>

          <section className="border-t border-slate-100 pt-6">
            <h3 className="mb-2 font-semibold text-slate-800">Homepage Design</h3>
            <p className="mb-5 text-sm text-slate-500">
              Select the website design that best represents this school.
            </p>

            <div className="grid gap-5 md:grid-cols-3">
              {designs.map((design) => {
                const selected = form.designPreset === design.id;
                return (
                  <button
                    key={design.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => updateField("designPreset", design.id)}
                    className={`overflow-hidden rounded-xl border-2 text-left transition ${
                      selected
                        ? "border-[#14532D] ring-2 ring-green-100"
                        : "border-slate-200 hover:border-slate-400"
                    }`}
                  >
                    <div className="relative h-36 p-4" style={{ backgroundColor: design.colors[1] }}>
                      <div className="mb-3 h-3 w-20 rounded" style={{ backgroundColor: design.colors[0] }} />
                      <div className="grid grid-cols-5 gap-2">
                        <div className="col-span-3 h-16" style={{ backgroundColor: design.colors[0], borderRadius: design.style === "square" ? "2px" : design.style === "pill" ? "18px" : "8px" }} />
                        <div className="col-span-2 h-16" style={{ backgroundColor: design.colors[2], borderRadius: design.style === "square" ? "2px" : design.style === "pill" ? "18px" : "8px" }} />
                      </div>
                      <div className="mt-2 flex gap-2">
                        <div className="h-2 w-12 rounded" style={{ backgroundColor: design.colors[0] }} />
                        <div className="h-2 w-8 rounded" style={{ backgroundColor: design.colors[2] }} />
                      </div>
                      {selected && (
                        <span className="absolute right-3 top-3 rounded-full bg-[#14532D] px-3 py-1 text-xs font-semibold text-white">
                          Selected
                        </span>
                      )}
                    </div>
                    <div className="p-4">
                      <h4 className="font-semibold text-slate-900">{design.name}</h4>
                      <p className="mt-1 text-xs leading-5 text-slate-500">{design.description}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="mt-6 max-w-md">
              <label htmlFor="fontFamily" className="mb-2 block text-sm font-medium text-slate-800">
                Website Typography
              </label>
              <select
                id="fontFamily"
                value={form.fontFamily}
                onChange={(event) => updateField("fontFamily", event.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none focus:border-[#14532D] focus:ring-2 focus:ring-green-100"
              >
                <option value="modern">Modern Sans Serif</option>
                <option value="classic">Classic Serif</option>
                <option value="elegant">Elegant Editorial</option>
              </select>
              <p className="mt-2 text-xs text-slate-500">
                Saved with the school's design settings.
              </p>
            </div>
          </section>

          <section className="border-t border-slate-100 pt-6">
            <h3 className="mb-2 font-semibold text-slate-800">School Branding</h3>
            <p className="mb-4 text-sm text-slate-500">
              Configure the school's logo, favicon and visual identity.
            </p>
            <div className="space-y-5">
              <Field label="School Logo URL" name="logo" value={form.logo} onChange={handleChange} placeholder="https://example.com/school-logo.png" />
              <Field label="Favicon URL" name="favicon" value={form.favicon} onChange={handleChange} placeholder="https://example.com/favicon.ico" />

              <div className="grid gap-5 md:grid-cols-3">
                <ColorField label="Primary Color" value={form.primaryColor} onChange={(value) => updateField("primaryColor", value)} />
                <ColorField label="Secondary Color" value={form.secondaryColor} onChange={(value) => updateField("secondaryColor", value)} />
                <ColorField label="Accent Color" value={form.accentColor} onChange={(value) => updateField("accentColor", value)} />
              </div>
            </div>
          </section>

          <section className="border-t border-slate-100 pt-6">
            <h3 className="mb-2 font-semibold text-slate-800">Domain Configuration</h3>
            <p className="mb-4 text-sm text-slate-500">
              You can connect the actual domain and DNS settings later.
            </p>
            <div className="grid gap-5 md:grid-cols-2">
              <Field label="EduVista Subdomain" name="subdomain" value={form.subdomain} onChange={handleChange} placeholder="sunrise" />
              <Field label="Custom Domain" name="customDomain" value={form.customDomain} onChange={handleChange} placeholder="www.sunriseschool.edu.np" />
            </div>
          </section>

          <section className="border-t border-slate-100 pt-6">
            <h3 className="mb-2 font-semibold text-slate-800">First School Administrator</h3>
            <p className="mb-4 text-sm text-slate-500">
              These credentials will be used by the school's administrator to log in.
            </p>
            <div className="grid gap-5 md:grid-cols-2">
              <Field label="Administrator Name" name="adminName" value={form.adminName} onChange={handleChange} placeholder="Administrator's full name" required />
              <Field label="Administrator Email" name="adminEmail" value={form.adminEmail} onChange={handleChange} placeholder="admin@school.com" type="email" required />
              <Field label="Temporary Password" name="adminPassword" value={form.adminPassword} onChange={handleChange} placeholder="At least 12 characters" type="password" minLength={12} required />
            </div>
          </section>

          <div className="flex justify-end border-t border-slate-100 pt-6">
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-[#14532D] px-7 py-3 font-semibold text-white transition hover:bg-green-900 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? "Creating School..." : "Create School"}
            </button>
          </div>
        </form>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Registered Schools</h2>
            <p className="mt-1 text-sm text-slate-500">All schools registered on EduVista.</p>
          </div>
          <span className="rounded-full bg-green-50 px-3 py-1 text-sm font-semibold text-green-800">
            {schools.length} Schools
          </span>
        </div>

        {loading ? (
          <p className="py-8 text-center text-slate-500">Loading schools...</p>
        ) : schools.length === 0 ? (
          <p className="py-8 text-center text-slate-500">No schools found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="px-4 py-3 font-medium">School</th>
                  <th className="px-4 py-3 font-medium">Domain</th>
                  <th className="px-4 py-3 font-medium">Administrators</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {schools.map((school) => (
                  <tr key={school.id} className="border-b border-slate-100 last:border-0">
                    <td className="px-4 py-4">
                      <Link
                        href={`/admin/dashboard/schools/${school.id}`}
                        className="font-semibold text-slate-900 hover:text-green-800 hover:underline"
                      >
                        {school.name}
                      </Link>
                      <p className="mt-1 text-xs text-slate-500">/{school.slug}</p>
                    </td>
                    <td className="px-4 py-4 text-slate-600">
                      {school.customDomain ||
                        (school.subdomain ? `${school.subdomain}.eduvista.com` : "Not configured")}
                    </td>
                    <td className="px-4 py-4 text-slate-700">{school._count.users}</td>
                    <td className="px-4 py-4">
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        school.status === "ACTIVE"
                          ? "bg-green-50 text-green-700"
                          : "bg-red-50 text-red-700"
                      }`}>
                        {school.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

type FieldProps = {
  label: string;
  name: string;
  value: string;
  onChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  type?: string;
  required?: boolean;
  minLength?: number;
};

function Field({
  label,
  name,
  value,
  onChange,
  placeholder,
  type = "text",
  required = false,
  minLength,
}: FieldProps) {
  return (
    <div>
      <label htmlFor={name} className="mb-2 block text-sm font-medium text-slate-800">
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        minLength={minLength}
        autoComplete="off"
        className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none placeholder:text-slate-400 focus:border-[#14532D] focus:ring-2 focus:ring-green-100"
      />
    </div>
  );
}

function ColorField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-slate-800">{label}</label>
      <div className="flex items-center gap-3">
        <input
          type="color"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="h-11 w-14 cursor-pointer rounded border border-slate-300"
        />
        <span className="text-sm text-slate-600">{value}</span>
      </div>
    </div>
  );
}
