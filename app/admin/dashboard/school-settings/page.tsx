import { headers } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import ImageUpload from "../gallery/image-upload";
import SettingsForm from "./settings-form";

export const instant = false;

export default async function SchoolSettingsPage() {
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
    !["SUPER_ADMIN", "SCHOOL_ADMIN"].includes(admin.role) ||
    !admin.schoolId
  ) {
    redirect("/admin/dashboard");
  }

  const school = await prisma.school.findUnique({
    where: { id: admin.schoolId },
  });

  if (!school) {
    redirect("/admin/dashboard");
  }

  if (school.status !== "ACTIVE" && admin.role !== "SUPER_ADMIN") {
    redirect("/admin/dashboard");
  }

  return (
    <div className="min-h-screen bg-[#f5f7f6] text-slate-800">
      <header className="border-b border-slate-200 bg-white px-5 py-5 sm:px-8">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500">
              EduVista / Dashboard / Settings
            </p>
            <h1 className="mt-1 text-2xl font-bold text-[#102A43]">
              School Settings
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Customize your school's website and branding.
            </p>
          </div>

          <Link
            href="/admin/dashboard"
            className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            ← Dashboard
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-8 p-5 sm:p-8">
        <SettingsForm>
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-[#102A43]">
              School Information
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Basic information displayed on your school website.
            </p>

            <div className="mt-6 grid gap-5 md:grid-cols-2">
              <Field label="School Name (English)" name="name" defaultValue={school.name} required />
              <Field label="School Name (Nepali)" name="nameNe" defaultValue={school.nameNe} />
              <Field label="Tagline (English)" name="tagline" defaultValue={school.tagline} />
              <Field label="Tagline (Nepali)" name="taglineNe" defaultValue={school.taglineNe} />

              <TextArea
                label="School Description (English)"
                name="description"
                defaultValue={school.description}
              />
              <TextArea
                label="School Description (Nepali)"
                name="descriptionNe"
                defaultValue={school.descriptionNe}
              />
            </div>

            <div className="mt-5 rounded-xl bg-slate-50 p-4">
              <p className="text-sm font-semibold text-slate-700">
                Website Address
              </p>
              <p className="mt-1 text-sm text-slate-500">
                School slug: {school.slug}
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Your website address is managed separately and cannot be changed here.
              </p>
            </div>


          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-[#102A43]">
              Footer Content
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Customize the description displayed at the bottom of your school website.
            </p>

            <div className="mt-6 grid gap-5 md:grid-cols-2">
              <TextArea
                label="Footer Description (English)"
                name="footerDescription"
                defaultValue={school.footerDescription}
                placeholder="Write a short introduction about your school..."
              />

              <TextArea
                label="Footer Description (Nepali)"
                name="footerDescriptionNe"
                defaultValue={school.footerDescriptionNe}
                placeholder="विद्यालयको छोटो परिचय लेख्नुहोस्..."
              />
            </div>
          </section>

          </section>
         
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
  <h2 className="text-lg font-bold text-[#102A43]">
    Homepage Images
  </h2>
  <p className="mt-1 text-sm text-slate-500">
    Upload images displayed across your school's homepage.
  </p>

  <div className="mt-6 grid gap-8 md:grid-cols-2">
    <ImageUpload
      name="heroImage"
      label="Homepage Hero Image"
      defaultValue={school.heroImage || ""}
    />

    <ImageUpload
      name="aboutImage"
      label="About Section Image"
      defaultValue={school.aboutImage || ""}
    />

    <ImageUpload
      name="campusLifeImage"
      label="Campus Life Image"
      defaultValue={school.campusLifeImage || ""}
    />
  </div>
</section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-[#102A43]">
              Website Branding
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Upload your school logo and browser favicon.
            </p>

            <div className="mt-6 grid gap-8 md:grid-cols-2">
              <ImageUpload
                name="logo"
                label="School Logo"
                defaultValue={school.logo || "/school-logo.png"}
              />
              <ImageUpload
                name="favicon"
                label="Website Favicon (Square Image Recommended)"
                defaultValue={school.favicon || "/favicon.ico"}
              />
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-[#102A43]">
              Website Colors
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Choose the main colors for your school's website.
            </p>

            <div className="mt-6 grid gap-6 sm:grid-cols-3">
              <ColorField label="Primary Color" name="primaryColor" defaultValue={school.primaryColor} />
              <ColorField label="Secondary Color" name="secondaryColor" defaultValue={school.secondaryColor} />
              <ColorField label="Accent Color" name="accentColor" defaultValue={school.accentColor} />
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-[#102A43]">
              Contact Information
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Contact details for parents and visitors.
            </p>

            <div className="mt-6 grid gap-5 md:grid-cols-2">
              <Field label="Phone Number" name="phone" defaultValue={school.phone} />
              <Field label="Email Address" name="email" defaultValue={school.email} type="email" />
              <Field label="Website URL" name="website" defaultValue={school.website} />
              <Field label="Address (English)" name="address" defaultValue={school.address} />
              <Field label="Address (Nepali)" name="addressNe" defaultValue={school.addressNe} />
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-[#102A43]">
              Social Media Links
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Add your school's social media profile URLs.
            </p>

            <div className="mt-6 grid gap-5 md:grid-cols-2">
              <Field label="Facebook URL" name="facebookUrl" defaultValue={school.facebookUrl} />
              <Field label="Instagram URL" name="instagramUrl" defaultValue={school.instagramUrl} />
              <Field label="YouTube URL" name="youtubeUrl" defaultValue={school.youtubeUrl} />
              <Field label="TikTok URL" name="tiktokUrl" defaultValue={school.tiktokUrl} />
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-[#102A43]">
              Map and Search Engine Settings
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Help visitors find your school and improve search visibility.
            </p>

            <div className="mt-6 space-y-5">
              <TextArea
                label="Google Maps Embed URL"
                name="mapEmbedUrl"
                defaultValue={school.mapEmbedUrl}
                placeholder="Paste the Google Maps embed URL here"
              />
              <Field
                label="SEO Page Title"
                name="seoTitle"
                defaultValue={school.seoTitle}
              />
              <TextArea
                label="SEO Description"
                name="seoDescription"
                defaultValue={school.seoDescription}
              />
            </div>
          </section>
        </SettingsForm>
      </main>
    </div>
  );
}

function Field({
  label,
  name,
  defaultValue,
  type = "text",
  required = false,
}: {
  label: string;
  name: string;
  defaultValue?: string | null;
  type?: string;
  required?: boolean;
}) {
  return (
    <div>
      <label
        htmlFor={name}
        className="mb-2 block text-sm font-semibold text-slate-700"
      >
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        defaultValue={defaultValue ?? ""}
        required={required}
        className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#14532D] focus:ring-2 focus:ring-[#14532D]/10"
      />
    </div>
  );
}

function TextArea({
  label,
  name,
  defaultValue,
  placeholder,
}: {
  label: string;
  name: string;
  defaultValue?: string | null;
  placeholder?: string;
}) {
  return (
    <div>
      <label
        htmlFor={name}
        className="mb-2 block text-sm font-semibold text-slate-700"
      >
        {label}
      </label>
      <textarea
        id={name}
        name={name}
        rows={4}
        defaultValue={defaultValue ?? ""}
        placeholder={placeholder}
        className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#14532D] focus:ring-2 focus:ring-[#14532D]/10"
      />
    </div>
  );
}

function ColorField({
  label,
  name,
  defaultValue,
}: {
  label: string;
  name: string;
  defaultValue: string;
}) {
  return (
    <div>
      <label
        htmlFor={name}
        className="mb-2 block text-sm font-semibold text-slate-700"
      >
        {label}
      </label>
      <div className="flex items-center gap-3 rounded-xl border border-slate-300 p-3">
        <input
          id={name}
          name={name}
          type="color"
          defaultValue={
            /^#[0-9A-Fa-f]{6}$/.test(defaultValue)
              ? defaultValue
              : "#14532D"
          }
          className="h-10 w-12 cursor-pointer rounded border-0 bg-transparent"
        />
        <span className="text-sm text-slate-500">Choose a color</span>
      </div>
    </div>
  );
}