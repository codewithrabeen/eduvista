
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { connection } from "next/server";
import type { CSSProperties } from "react";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import SignOutButton from "@/app/admin/dashboard/sign-out-button";
import BrowserBranding from "@/app/admin/dashboard/browser-branding";


export const instant = false;

const navigation = [
  { label: "Overview", icon: "▦", href: "/admin/dashboard", active: true },
  { label: "Notices", icon: "📢", href: "/admin/dashboard/notices" },
  { label: "Events", icon: "📅", href: "/admin/dashboard/events" },
  { label: "Faculty", icon: "👨‍🏫", href: "/admin/dashboard/faculty" },
  { label: "Gallery", icon: "🖼️", href: "/admin/dashboard/gallery" },
  {
    label: "Admissions",
    icon: "🎓",
    href: "/admin/dashboard/admissions",
    restricted: true,
  },
  {
    label: "School Statistics",
    icon: "📊",
    href: "/admin/dashboard/school-statistics",
  },
  {
    label: "Stories & Videos",
    icon: "🎬",
    href: "/admin/dashboard/stories",
  },
  { label: "School Values", icon: "⭐", href: "/admin/dashboard/values" },
  {
    label: "School Settings",
    icon: "⚙️",
    href: "/admin/dashboard/school-settings",
    restricted: true,
  },
  {
    label: "Manage Schools",
    icon: "🏫",
    href: "/admin/dashboard/schools",
    superAdminOnly: true,
  },
];

const managementItems = [
  {
    icon: "📢",
    title: "Manage Notices",
    description: "Publish announcements and important updates.",
    href: "/admin/dashboard/notices",
  },
  {
    icon: "📅",
    title: "Manage Events",
    description: "Create and update school events.",
    href: "/admin/dashboard/events",
  },
  {
    icon: "👨‍🏫",
    title: "Manage Faculty",
    description: "Maintain teacher profiles and information.",
    href: "/admin/dashboard/faculty",
  },
  {
    icon: "🖼️",
    title: "Manage Gallery",
    description: "Upload and organize school photographs.",
    href: "/admin/dashboard/gallery",
  },
  {
    icon: "🎬",
    title: "Stories & Videos",
    description: "Manage school stories, videos, and memorable moments.",
    href: "/admin/dashboard/stories",
  },
  {
    icon: "⭐",
    title: "School Values",
    description: "Manage your school's core values in English and Nepali.",
    href: "/admin/dashboard/values",
  },
  {
    icon: "🎓",
    title: "Admissions",
    description: "Review and manage admission enquiries.",
    href: "/admin/dashboard/admissions",
    restricted: true,
  },
  {
    icon: "⚙️",
    title: "School Settings",
    description: "Update branding and school information.",
    href: "/admin/dashboard/school-settings",
    restricted: true,
  },
  {
    icon: "🏫",
    title: "Manage Schools",
    description:
      "Create schools, assign domains and manage school administrators.",
    href: "/admin/dashboard/schools",
    superAdminOnly: true,
  },
];

function formatDate(date: Date) {
  return date.toLocaleDateString("en-NP", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getStatusStyle(status: string) {
  switch (status) {
    case "NEW":
      return "bg-blue-50 text-blue-700";
    case "CONTACTED":
      return "bg-amber-50 text-amber-700";
    case "APPROVED":
      return "bg-emerald-50 text-emerald-700";
    case "REJECTED":
      return "bg-rose-50 text-rose-700";
    default:
      return "bg-slate-100 text-slate-600";
  }
}

function safeHexColor(value: string | null | undefined, fallback: string) {
  return value && /^#[0-9a-fA-F]{6}$/.test(value) ? value : fallback;
}

export default async function AdminDashboardPage() {
  await connection();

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
    !["SUPER_ADMIN", "SCHOOL_ADMIN", "EDITOR"].includes(admin.role)
  ) {
    redirect("/admin/login");
  }

  if (admin.role !== "SUPER_ADMIN" && !admin.schoolId) {
    redirect("/admin/login");
  }

  // Load the assigned school's identity and branding.
  const school = admin.schoolId
    ? await prisma.school.findUnique({
        where: { id: admin.schoolId },
        select: {
          name: true,
          status: true,
          logo: true,
          favicon: true,
          primaryColor: true,
          secondaryColor: true,
          accentColor: true,
        },
      })
    : null;

  if (admin.schoolId && !school) {
    redirect("/admin/login");
  }

  if (
    school &&
    school.status !== "ACTIVE" &&
    admin.role !== "SUPER_ADMIN"
  ) {
    redirect("/admin/login");
  }

  const firstName = session.user.name?.split(" ")[0] || "Admin";
  const isEditor = admin.role === "EDITOR";
  const isSuperAdmin = admin.role === "SUPER_ADMIN";

  // School users see their school's identity.
  // Super Admin sees the private EduVista platform identity.
  const brandName = isSuperAdmin
    ? "EduVista"
    : school?.name || "School Admin";

  const schoolName = school?.name || "EduVista Platform";

  const primaryColor = isSuperAdmin
    ? "#102A43"
    : safeHexColor(school?.primaryColor, "#102A43");

  const accentColor = isSuperAdmin
    ? "#10B981"
    : safeHexColor(school?.accentColor, "#10B981");

  const brandStyle = {
    "--school-primary": primaryColor,
    "--school-accent": accentColor,
  } as CSSProperties;

  const visibleNavigation = navigation.filter((item) => {
    if (item.restricted && isEditor) return false;
    if (item.superAdminOnly && !isSuperAdmin) return false;
    return true;
  });

  const visibleManagementItems = managementItems.filter((item) => {
    if (item.restricted && isEditor) return false;
    if (item.superAdminOnly && !isSuperAdmin) return false;
    return true;
  });

  const roleLabel = isSuperAdmin
    ? "Super Administrator"
    : admin.role === "SCHOOL_ADMIN"
      ? "School Administrator"
      : "Content Editor";

  // Every school administrator sees only their own school's data.
  const schoolFilter = admin.schoolId
    ? { schoolId: admin.schoolId }
    : {};

  const now = new Date();

  const [
    facultyCount,
    noticeCount,
    admissionCount,
    eventCount,
    recentEnquiries,
    recentNotices,
    upcomingEvents,
  ] = await Promise.all([
    prisma.faculty.count({
      where: {
        ...schoolFilter,
        isActive: true,
      },
    }),

    prisma.notice.count({
      where: {
        ...schoolFilter,
        status: "PUBLISHED",
      },
    }),

    isEditor
      ? Promise.resolve(0)
      : prisma.admissionInquiry.count({
          where: schoolFilter,
        }),

    prisma.event.count({
      where: {
        ...schoolFilter,
        status: "PUBLISHED",
        startDate: {
          gte: now,
        },
      },
    }),

    isEditor
      ? Promise.resolve([])
      : prisma.admissionInquiry.findMany({
          where: schoolFilter,
          orderBy: {
            createdAt: "desc",
          },
          take: 5,
          select: {
            id: true,
            studentName: true,
            grade: true,
            parentName: true,
            status: true,
            createdAt: true,
          },
        }),

    prisma.notice.findMany({
      where: {
        ...schoolFilter,
        status: "PUBLISHED",
      },
      orderBy: {
        publishedAt: "desc",
      },
      take: 5,
      select: {
        id: true,
        title: true,
        publishedAt: true,
      },
    }),

    prisma.event.findMany({
      where: {
        ...schoolFilter,
        status: "PUBLISHED",
        startDate: {
          gte: now,
        },
      },
      orderBy: {
        startDate: "asc",
      },
      take: 5,
      select: {
        id: true,
        title: true,
        startDate: true,
        location: true,
      },
    }),
  ]);

  const stats = [
    {
      label: "Teaching Staff",
      value: facultyCount,
      description: "Active faculty members",
      icon: "👩‍🏫",
      href: "/admin/dashboard/faculty",
      accent: "bg-emerald-50 text-emerald-700",
    },
    {
      label: "Published Notices",
      value: noticeCount,
      description: "Currently published notices",
      icon: "📢",
      href: "/admin/dashboard/notices",
      accent: "bg-blue-50 text-blue-700",
    },
    ...(!isEditor
      ? [
          {
            label: "Admission Enquiries",
            value: admissionCount,
            description: "Total enquiries received",
            icon: "📝",
            href: "/admin/dashboard/admissions",
            accent: "bg-amber-50 text-amber-700",
          },
        ]
      : []),
    {
      label: "Upcoming Events",
      value: eventCount,
      description: "Published future events",
      icon: "📅",
      href: "/admin/dashboard/events",
      accent: "bg-violet-50 text-violet-700",
    },
  ];

  return (
    <div
      className="min-h-screen bg-[#f5f7f6] text-slate-800"
      style={brandStyle}
    >
      <BrowserBranding
        title={brandName}
        favicon={isSuperAdmin ? "/favicon.ico" : school?.favicon ?? null}
      />
      <div className="flex min-h-screen">
        {/* DESKTOP SIDEBAR */}
        <aside
          className="hidden w-64 shrink-0 flex-col text-white lg:flex"
          style={{ backgroundColor: primaryColor }}
        >
          <div className="flex h-20 items-center gap-3 border-b border-white/10 px-6">
            {school?.logo && !isSuperAdmin ? (
              <div className="relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white p-1.5">
                <Image
                  src={school.logo}
                  alt={`${brandName} logo`}
                  fill
                  unoptimized
                  sizes="44px"
                  className="object-contain"
                />
              </div>
            ) : (
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-xl font-bold shadow-sm"
                style={{ color: primaryColor }}
              >
                {brandName.charAt(0).toUpperCase()}
              </div>
            )}

            <div className="min-w-0">
              <h1 className="truncate text-lg font-bold tracking-tight">
                {brandName}
              </h1>
              <p className="text-[10px] tracking-[0.2em] text-white/65">
                {isSuperAdmin ? "ADMIN PORTAL" : "SCHOOL ADMIN PORTAL"}
              </p>
            </div>
          </div>

          <div className="px-5 pb-3 pt-7">
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/50">
              Main Menu
            </p>
          </div>

          <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-5">
            {visibleNavigation.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm transition duration-200 ${
                  item.active
                    ? "font-semibold text-white shadow-sm"
                    : "text-white/75 hover:bg-white/10 hover:text-white"
                }`}
                style={
                  item.active
                    ? { backgroundColor: accentColor }
                    : undefined
                }
              >
                <span className="w-5 text-center">{item.icon}</span>
                {item.label}
                {item.active && (
                  <span className="ml-auto h-1.5 w-1.5 rounded-full bg-white" />
                )}
              </Link>
            ))}
          </nav>

          <div className="border-t border-white/10 p-5">
            <div className="mb-4 flex items-center gap-3">
              <div
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white"
                style={{ backgroundColor: accentColor }}
              >
                {firstName.charAt(0).toUpperCase()}
              </div>

              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">
                  {session.user.name}
                </p>
                <p className="truncate text-xs text-white/60">
                  {roleLabel}
                </p>
              </div>
            </div>

            <p className="mb-3 truncate text-xs text-white/60">
              {session.user.email}
            </p>

            <SignOutButton />
          </div>
        </aside>

        {/* MAIN CONTENT */}
        <main className="min-w-0 flex-1">
          {/* TOP HEADER */}
          <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 shadow-sm backdrop-blur-md">
            <div className="flex min-h-[76px] items-center justify-between gap-3 px-4 sm:px-8">
              <div className="min-w-0">
                <p className="hidden text-xs font-medium text-slate-500 sm:block">
                  {brandName} / Admin
                </p>

                <h2 className="truncate text-lg font-bold text-slate-800 sm:mt-1">
                  Dashboard Overview
                </h2>
              </div>

              <div className="flex shrink-0 items-center gap-3">
                <div className="hidden text-right sm:block">
                  <p className="text-sm font-semibold text-slate-800">
                    {session.user.name}
                  </p>
                  <p className="text-xs text-slate-500">{roleLabel}</p>
                </div>

                <div
                  className="flex h-10 w-10 items-center justify-center rounded-full font-bold text-white ring-2 ring-white"
                  style={{ backgroundColor: primaryColor }}
                >
                  {firstName.charAt(0).toUpperCase()}
                </div>

                <div className="lg:hidden">
                  <SignOutButton />
                </div>
              </div>
            </div>

            {/* MOBILE NAVIGATION */}
            <div className="border-t border-slate-100 px-4 py-3 lg:hidden">
              <details className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-800 transition hover:bg-slate-100 [&::-webkit-details-marker]:hidden">
                  <span className="flex items-center gap-2">
                    <span>☰</span>
                    Navigation Menu
                  </span>
                  <span className="text-xs text-slate-500 transition group-open:rotate-180">
                    ▼
                  </span>
                </summary>

                <nav className="mt-2 grid grid-cols-2 gap-2 rounded-xl border border-slate-200 bg-white p-2 shadow-lg sm:grid-cols-3">
                  {visibleNavigation.map((item) => (
                    <Link
                      key={item.label}
                      href={item.href}
                      className={`flex min-w-0 items-center gap-2 rounded-lg px-3 py-3 text-xs font-medium transition ${
                        item.active
                          ? "text-white"
                          : "text-slate-600 hover:bg-slate-50"
                      }`}
                      style={
                        item.active
                          ? { backgroundColor: primaryColor }
                          : undefined
                      }
                    >
                      <span>{item.icon}</span>
                      <span className="truncate">{item.label}</span>
                    </Link>
                  ))}
                </nav>
              </details>
            </div>
          </header>

          <div className="mx-auto max-w-7xl space-y-7 p-4 sm:space-y-8 sm:p-8">
            {/* WELCOME BANNER */}
            <section
              className="relative isolate overflow-hidden rounded-2xl p-6 text-white shadow-lg sm:p-9"
              style={{
                background: `linear-gradient(120deg, ${primaryColor}, ${accentColor})`,
              }}
            >
              <div className="absolute -right-16 -top-24 -z-10 h-72 w-72 rounded-full border-[35px] border-white/[0.08]" />
              <div className="absolute -bottom-28 right-32 -z-10 h-64 w-64 rounded-full border-[30px] border-white/[0.08]" />

              <div className="relative">
                <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[10px] font-semibold tracking-[0.15em] text-white">
                  <span className="h-1.5 w-1.5 rounded-full bg-white" />
                  {isSuperAdmin
                    ? "EDUVISTA PLATFORM"
                    : "SCHOOL ADMINISTRATION PORTAL"}
                </div>

                <h1 className="mt-5 text-2xl font-bold tracking-tight sm:text-3xl">
                  Welcome back, {firstName}!
                </h1>

                <p className="mt-2 text-sm font-medium text-white/90">
                  {schoolName}
                </p>

                <p className="mt-3 max-w-xl text-sm leading-6 text-white/80">
                  Manage your school's online presence, keep information
                  updated and stay connected with your school community.
                </p>

                <div className="mt-6 flex flex-wrap gap-3">
                  <Link
                    href="/"
                    target="_blank"
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold shadow-sm transition hover:-translate-y-0.5 hover:bg-slate-100"
                    style={{ color: primaryColor }}
                  >
                    View Public Website
                    <span>↗</span>
                  </Link>

                  {!isEditor && (
                    <Link
                      href="/admin/dashboard/school-settings"
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/20"
                    >
                      <span>⚙️</span>
                      School Settings
                    </Link>
                  )}
                </div>
              </div>
            </section>

            {/* STATISTICS */}
            <section>
              <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-slate-800 sm:text-xl">
                    School Overview
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Your school's latest activity at a glance.
                  </p>
                </div>

                <span className="inline-flex items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  Live data
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {stats.map((stat) => (
                  <Link
                    key={stat.label}
                    href={stat.href}
                    className="group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-slate-300 hover:shadow-lg"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-sm font-semibold text-slate-500">
                        {stat.label}
                      </p>

                      <span
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-xl ${stat.accent}`}
                      >
                        {stat.icon}
                      </span>
                    </div>

                    <div className="mt-5 flex items-end justify-between">
                      <p className="text-3xl font-bold tracking-tight text-slate-800 sm:text-4xl">
                        {stat.value.toLocaleString()}
                      </p>

                      <span className="text-lg text-slate-300 transition group-hover:translate-x-1">
                        →
                      </span>
                    </div>

                    <p className="mt-2 text-xs text-slate-400">
                      {stat.description}
                    </p>
                  </Link>
                ))}
              </div>
            </section>

            {/* RECENT ACTIVITY */}
            <section>
              <div className="mb-5">
                <h2 className="text-lg font-bold text-slate-800 sm:text-xl">
                  Recent Activity
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Stay updated with the latest school activity.
                </p>
              </div>

              <div className="grid gap-5 xl:grid-cols-2">
                {/* RECENT ADMISSION ENQUIRIES */}
                {!isEditor && (
                  <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                    <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                      <div>
                        <h3 className="font-bold text-slate-800">
                          Recent Enquiries
                        </h3>
                        <p className="mt-1 text-xs text-slate-400">
                          Latest admission submissions
                        </p>
                      </div>

                      <Link
                        href="/admin/dashboard/admissions"
                        className="text-xs font-semibold transition hover:underline"
                        style={{ color: primaryColor }}
                      >
                        View all →
                      </Link>
                    </div>

                    <div className="divide-y divide-slate-100">
                      {recentEnquiries.length > 0 ? (
                        recentEnquiries.map((enquiry) => (
                          <div
                            key={enquiry.id}
                            className="flex items-center justify-between gap-3 px-5 py-4 transition hover:bg-slate-50"
                          >
                            <div className="flex min-w-0 items-center gap-3">
                              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-sm font-bold text-emerald-800">
                                {enquiry.studentName.charAt(0).toUpperCase()}
                              </div>

                              <div className="min-w-0">
                                <p className="truncate text-sm font-semibold text-slate-800">
                                  {enquiry.studentName}
                                </p>
                                <p className="mt-1 text-xs text-slate-400">
                                  Grade {enquiry.grade} ·{" "}
                                  {formatDate(enquiry.createdAt)}
                                </p>
                              </div>
                            </div>

                            <span
                              className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-semibold ${getStatusStyle(enquiry.status)}`}
                            >
                              {enquiry.status}
                            </span>
                          </div>
                        ))
                      ) : (
                        <div className="px-5 py-10 text-center">
                          <div className="text-3xl">📭</div>
                          <p className="mt-3 text-sm font-semibold text-slate-600">
                            No enquiries yet
                          </p>
                          <p className="mt-1 text-xs text-slate-400">
                            New admission submissions will appear here.
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* RECENT NOTICES */}
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                  <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                    <div>
                      <h3 className="font-bold text-slate-800">
                        Recent Notices
                      </h3>
                      <p className="mt-1 text-xs text-slate-400">
                        Latest published announcements
                      </p>
                    </div>

                    <Link
                      href="/admin/dashboard/notices"
                      className="text-xs font-semibold transition hover:underline"
                      style={{ color: primaryColor }}
                    >
                      View all →
                    </Link>
                  </div>

                  <div className="divide-y divide-slate-100">
                    {recentNotices.length > 0 ? (
                      recentNotices.map((notice) => (
                        <div
                          key={notice.id}
                          className="flex items-center gap-3 px-5 py-4 transition hover:bg-slate-50"
                        >
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-lg">
                            📢
                          </div>

                          <div className="min-w-0">
                            <p className="line-clamp-2 text-sm font-semibold text-slate-800">
                              {notice.title}
                            </p>
                            <p className="mt-1 text-xs text-slate-400">
                              {notice.publishedAt
                                ? formatDate(notice.publishedAt)
                                : "Publication date unavailable"}
                            </p>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="px-5 py-10 text-center">
                        <div className="text-3xl">📢</div>
                        <p className="mt-3 text-sm font-semibold text-slate-600">
                          No published notices
                        </p>
                        <p className="mt-1 text-xs text-slate-400">
                          Published announcements will appear here.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </section>

            {/* UPCOMING EVENTS */}
            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-5 sm:px-6">
                <div>
                  <h2 className="font-bold text-slate-800 sm:text-lg">
                    Upcoming Events
                  </h2>
                  <p className="mt-1 text-xs text-slate-400">
                    Your school's next scheduled activities
                  </p>
                </div>

                <Link
                  href="/admin/dashboard/events"
                  className="rounded-lg px-3 py-2 text-xs font-semibold transition"
                  style={{
                    backgroundColor: `${primaryColor}12`,
                    color: primaryColor,
                  }}
                >
                  Manage Events →
                </Link>
              </div>

              {upcomingEvents.length > 0 ? (
                <div className="grid gap-3 p-4 sm:grid-cols-2 sm:p-5 xl:grid-cols-3">
                  {upcomingEvents.map((event) => (
                    <div
                      key={event.id}
                      className="flex gap-4 rounded-xl border border-slate-100 bg-slate-50/70 p-4 transition hover:bg-slate-50"
                    >
                      <div className="flex w-14 shrink-0 flex-col items-center justify-center rounded-xl bg-white py-2 shadow-sm">
                        <span
                          className="text-lg font-bold"
                          style={{ color: primaryColor }}
                        >
                          {event.startDate.getDate()}
                        </span>
                        <span className="text-[10px] font-semibold uppercase text-slate-400">
                          {event.startDate.toLocaleDateString("en", {
                            month: "short",
                          })}
                        </span>
                      </div>

                      <div className="min-w-0">
                        <h3 className="line-clamp-2 text-sm font-semibold text-slate-800">
                          {event.title}
                        </h3>
                        <p className="mt-1 text-xs text-slate-400">
                          {formatDate(event.startDate)}
                        </p>
                        {event.location && (
                          <p className="mt-1 truncate text-xs text-slate-500">
                            📍 {event.location}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="px-5 py-10 text-center">
                  <div className="text-3xl">📅</div>
                  <p className="mt-3 text-sm font-semibold text-slate-600">
                    No upcoming events
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Published future events will appear here.
                  </p>
                </div>
              )}
            </section>

            {/* WEBSITE MANAGEMENT */}
            <section>
              <div className="mb-5">
                <h2 className="text-lg font-bold text-slate-800 sm:text-xl">
                  Website Management
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Everything you need to manage your school's website.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {visibleManagementItems.map((item) => (
                  <Link
                    key={item.title}
                    href={item.href}
                    className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg"
                  >
                    <div
                      className="flex h-11 w-11 items-center justify-center rounded-xl text-xl transition"
                      style={{
                        backgroundColor: `${primaryColor}12`,
                      }}
                    >
                      {item.icon}
                    </div>

                    <h3 className="mt-4 font-bold text-slate-800">
                      {item.title}
                    </h3>

                    <p className="mt-2 text-sm leading-6 text-slate-500">
                      {item.description}
                    </p>

                    <p
                      className="mt-4 inline-flex items-center gap-1 text-xs font-semibold transition group-hover:gap-2"
                      style={{ color: primaryColor }}
                    >
                      Manage now <span>→</span>
                    </p>
                  </Link>
                ))}
              </div>
            </section>

            {/* FOOTER */}
            <footer className="border-t border-slate-200 py-6 text-center">
              <p className="text-xs font-medium text-slate-500">
                {isSuperAdmin ? "EduVista Admin Portal" : `${brandName} Admin Portal`}
              </p>
              <p className="mt-1 text-[11px] text-slate-400">
               © {new Date().getFullYear()} {brandName}. All rights reserved.
              </p>
            </footer>
          </div>
        </main>
      </div>
    </div>
  );
}
