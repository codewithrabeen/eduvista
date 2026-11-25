
"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

type SchoolBranding = {
  id: string;
  name: string;
  nameNe: string | null;
  tagline: string | null;
  taglineNe: string | null;
  logo: string | null;
  favicon: string | null;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
};

function safeColor(value: string | null | undefined, fallback: string) {
  if (value && /^#[0-9a-fA-F]{6}$/.test(value)) {
    return value;
  }

  return fallback;
}

export default function AdminLoginPage() {
  const router = useRouter();

  const [branding, setBranding] = useState<SchoolBranding | null>(null);
  const [brandingLoading, setBrandingLoading] = useState(true);
  const [brandingError, setBrandingError] = useState("");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [currentYear, setCurrentYear] = useState<number | null>(null);

  useEffect(() => {
    setCurrentYear(new Date().getFullYear());
    const controller = new AbortController();

    async function loadBranding() {
      try {
        const response = await fetch("/api/public/school-branding", {
          cache: "no-store",
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("School information could not be found.");
        }

        const data: SchoolBranding = await response.json();

        if (!data.id || !data.name) {
          throw new Error("School information is incomplete.");
        }

        setBranding(data);
        setBrandingError("");

        // Update browser tab title.
        document.title = data.name;

        // Update browser tab favicon.
        if (data.favicon) {
          let faviconLink = document.querySelector<HTMLLinkElement>(
            "link[rel~='icon']"
          );

          if (!faviconLink) {
            faviconLink = document.createElement("link");
            faviconLink.rel = "icon";
            document.head.appendChild(faviconLink);
          }

          faviconLink.href = data.favicon;
        }
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }

        setBrandingError(
          "Unable to load this school's login page. Please refresh or contact your school administrator."
        );
      } finally {
        if (!controller.signal.aborted) {
          setBrandingLoading(false);
        }
      }
    }

    loadBranding();

    return () => controller.abort();
  }, []);

  const primaryColor = safeColor(branding?.primaryColor, "#102A43");
  const secondaryColor = safeColor(branding?.secondaryColor, "#FFFFFF");
  const accentColor = safeColor(branding?.accentColor, "#D4A84F");

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!branding) {
      setError("School information is unavailable. Please refresh the page.");
      return;
    }

    setError("");
    setLoading(true);

    try {
      const result = await authClient.signIn.email({
        email: email.trim(),
        password,
        callbackURL: "/admin/dashboard",
      });

      if (result.error) {
        setError(result.error.message || "Invalid email or password.");
        return;
      }

      router.replace("/admin/dashboard");
      router.refresh();
    } catch {
      setError("Unable to sign in. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const schoolInitial = branding?.name?.charAt(0).toUpperCase() || "S";

  return (
    <main
      className="min-h-screen text-slate-800"
      style={{ backgroundColor: "#F5F6F8" }}
    >
      <div className="grid min-h-screen lg:grid-cols-2">
        {/* School branding panel */}
        <section
          className="relative hidden overflow-hidden p-12 text-white lg:flex lg:flex-col lg:justify-between xl:p-16"
          style={{ backgroundColor: primaryColor }}
        >
          {/* Decorative background elements */}
          <div
            className="absolute -right-32 -top-32 h-96 w-96 rounded-full blur-3xl"
            style={{ backgroundColor: `${accentColor}22` }}
          />

          <div
            className="absolute -bottom-40 -left-32 h-96 w-96 rounded-full blur-3xl"
            style={{ backgroundColor: "#FFFFFF12" }}
          />

          {/* School identity */}
          <div className="relative z-10">
            <div className="flex items-center gap-4">
              {branding?.logo ? (
                <img
                  src={branding.logo}
                  alt={`${branding.name} logo`}
                  className="h-16 w-16 rounded-2xl bg-white object-contain p-2 shadow-lg"
                />
              ) : (
                <div
                  className="flex h-16 w-16 items-center justify-center rounded-2xl text-2xl font-bold text-white shadow-lg"
                  style={{ backgroundColor: accentColor }}
                >
                  {schoolInitial}
                </div>
              )}

              <div>
                <h1 className="text-2xl font-bold tracking-tight">
                  {brandingLoading ? "Loading school..." : branding?.name}
                </h1>

                <p className="mt-1 text-sm text-white/65">
                  {branding?.nameNe || "School Administration"}
                </p>
              </div>
            </div>
          </div>

          {/* Welcome message */}
          <div className="relative z-10 max-w-xl">
            <div
              className="mb-6 h-1 w-16 rounded-full"
              style={{ backgroundColor: accentColor }}
            />

            <p
              className="mb-5 text-sm font-semibold uppercase tracking-[0.25em]"
              style={{ color: accentColor }}
            >
              School Administration Portal
            </p>

            <h2 className="text-4xl font-bold leading-tight xl:text-5xl">
              Your school.
              <br />
              Your community.
              <br />
              <span style={{ color: accentColor }}>
                One connected experience.
              </span>
            </h2>

            <p className="mt-7 max-w-md text-base leading-8 text-white/70">
              Manage your school website, share important announcements,
              celebrate achievements and keep your school community connected.
            </p>

            {branding?.tagline && (
              <div
                className="mt-10 border-l-2 pl-5"
                style={{ borderColor: accentColor }}
              >
                <p className="text-lg font-medium italic text-white/90">
                  {branding.tagline}
                </p>
              </div>
            )}
          </div>

          <p className="relative z-10 text-xs text-white/45">
            © {currentYear ?? "2026"} {branding?.name || "School"}. All rights
            reserved.
          </p>
        </section>

        {/* Login panel */}
        <section
          className="flex min-h-screen items-center justify-center px-6 py-10 sm:px-12 lg:min-h-screen"
          style={{ backgroundColor: secondaryColor }}
        >
          <div className="w-full max-w-md">
            {/* Mobile school identity */}
            <div className="mb-12 flex items-center gap-3 lg:hidden">
              {branding?.logo ? (
                <img
                  src={branding.logo}
                  alt={`${branding.name} logo`}
                  className="h-14 w-14 rounded-xl bg-white object-contain p-1 shadow-sm"
                />
              ) : (
                <div
                  className="flex h-14 w-14 items-center justify-center rounded-xl text-xl font-bold text-white"
                  style={{ backgroundColor: primaryColor }}
                >
                  {schoolInitial}
                </div>
              )}

              <div>
                <h1
                  className="text-xl font-bold tracking-tight"
                  style={{ color: primaryColor }}
                >
                  {brandingLoading ? "Loading school..." : branding?.name}
                </h1>

                {branding?.tagline && (
                  <p className="mt-1 text-xs text-slate-500">
                    {branding.tagline}
                  </p>
                )}
              </div>
            </div>

            {/* Login heading */}
            <div className="mb-9">
              <div
                className="mb-5 inline-flex items-center rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-wider"
                style={{
                  backgroundColor: `${primaryColor}0D`,
                  color: primaryColor,
                }}
              >
                <span
                  className="mr-2 h-2 w-2 rounded-full"
                  style={{ backgroundColor: accentColor }}
                />
                Secure Admin Portal
              </div>

              <h2
                className="text-3xl font-bold tracking-tight sm:text-4xl"
                style={{ color: primaryColor }}
              >
                Welcome back
              </h2>

              <p className="mt-3 text-sm leading-7 text-slate-500">
                Sign in to access your school's administration dashboard and
                manage your school's online presence.
              </p>
            </div>

            {/* Branding loading/error */}
            {brandingLoading && (
              <div className="mb-6 flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-4 text-sm text-slate-500">
                <span
                  className="h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-transparent"
                  style={{ borderTopColor: primaryColor }}
                />
                Loading school information...
              </div>
            )}

            {brandingError && (
              <div
                role="alert"
                className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-4 text-sm leading-6 text-red-700"
              >
                {brandingError}
              </div>
            )}

            {/* Login form */}
            <form onSubmit={handleLogin} className="space-y-5">
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Email address
                </label>

                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@school.edu.np"
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:ring-4"
                  style={
                    {
                      "--tw-ring-color": `${primaryColor}18`,
                      "--tw-ring-offset-shadow": "0 0 #0000",
                    } as React.CSSProperties
                  }
                  onFocus={(e) => {
                    e.currentTarget.style.borderColor = primaryColor;
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.borderColor = "#E2E8F0";
                  }}
                />
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Password
                </label>

                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3.5 pr-20 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:ring-4"
                    style={
                      {
                        "--tw-ring-color": `${primaryColor}18`,
                      } as React.CSSProperties
                    }
                    onFocus={(e) => {
                      e.currentTarget.style.borderColor = primaryColor;
                    }}
                    onBlur={(e) => {
                      e.currentTarget.style.borderColor = "#E2E8F0";
                    }}
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold transition"
                    style={{ color: primaryColor }}
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-6 text-red-700"
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading || brandingLoading || !branding}
                className="flex w-full items-center justify-center rounded-xl px-4 py-4 text-sm font-semibold text-white shadow-lg transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
                style={{
                  backgroundColor: primaryColor,
                  boxShadow: `0 8px 20px ${primaryColor}20`,
                }}
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                    Signing in...
                  </span>
                ) : (
                  "Sign in to dashboard"
                )}
              </button>
            </form>

            {/* Footer */}
            <div className="mt-10 border-t border-slate-200 pt-6 text-center">
              <p className="text-xs leading-6 text-slate-500">
                Authorized school administrators only.
                <br />
                Contact your school administration if you need access.
              </p>

              {branding && (
                <p
                  className="mt-4 text-xs font-medium"
                  style={{ color: primaryColor }}
                >
                  {branding.name}
                </p>
              )}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
