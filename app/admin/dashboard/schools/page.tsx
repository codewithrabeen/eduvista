
import { redirect } from "next/navigation";
import Link from "next/link";
import { requireSuperAdmin } from "@/lib/require-super-admin";
import SchoolManager from "./SchoolManager";

export const instant = false;

export default async function ManageSchoolsPage() {
  try {
    await requireSuperAdmin();
  } catch {
    redirect("/admin/dashboard");
  }

  return (
    <main className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8">
          <Link
            href="/admin/dashboard"
            className="text-sm font-medium text-green-800 hover:underline"
          >
            ← Back to Dashboard
          </Link>

          <h1 className="mt-4 text-3xl font-bold text-slate-900">
            Manage Schools
          </h1>

          <p className="mt-2 text-slate-600">
            Create and manage schools, domains, and school administrator
            accounts across EduVista.
          </p>
        </div>

        <SchoolManager />
      </div>
    </main>
  );
}
