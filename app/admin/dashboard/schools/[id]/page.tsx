
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireSuperAdmin } from "@/lib/require-super-admin";
import SchoolDetails from  "./SchoolDetails";

export const instant = false;

type Props = {
  params: Promise<{ id: string }>;
};

export default async function SchoolDetailsPage({ params }: Props) {
  try {
    await requireSuperAdmin();
  } catch {
    redirect("/admin/dashboard");
  }

  const { id } = await params;

 const school = await prisma.school.findUnique({
  where: { id },
  select: {
    id: true,
    name: true,
    nameNe: true,
    slug: true,
    subdomain: true,
    customDomain: true,
    email: true,
    phone: true,
    website: true,
    address: true,
    addressNe: true,
    tagline: true,
    taglineNe: true,
    description: true,
    descriptionNe: true,
    logo: true,
    primaryColor: true,
    secondaryColor: true,
    accentColor: true,
designPreset: true,
status: true,
    users: {
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    },

    _count: {
      select: {
        users: true,
      },
    },
  },
});

  if (!school) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-7xl">
        <Link
          href="/admin/dashboard/schools"
          className="text-sm font-medium text-green-800 hover:underline"
        >
          ← Back to Manage Schools
        </Link>

        <div className="mb-8 mt-4">
          <h1 className="text-3xl font-bold text-slate-900">
            School Details
          </h1>
          <p className="mt-2 text-slate-600">
            Manage school information, branding and administrators.
          </p>
        </div>

        <SchoolDetails school={school} />
      </div>
    </main>
  );
}
