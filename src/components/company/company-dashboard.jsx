"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const MODULES = [
  {
    title: "Employees",
    description: "View, onboard, and manage active company employees.",
    href: "/employees",
    cta: "Manage Employees",
  },
  {
    title: "Departments",
    description: "Organize reporting lines and functional departments.",
    href: "/departments",
    cta: "View Departments",
  },
  {
    title: "Tasks",
    description: "Assign hierarchical tasks and track completion status.",
    href: "/tasks",
    cta: "Open Task Board",
  },
  {
    title: "Invitations",
    description: "Send and track pending employee workspace invites.",
    href: "/employees/invitations",
    cta: "Manage Invites",
  },
];

export default function CompanyDashboard() {
  const router = useRouter();
  const [memberships, setMemberships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [loggingOut, setLoggingOut] = useState(false);

  const fetchCompanyDetails = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/companies/me", {
        method: "GET",
        credentials: "include",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to load company details");
      }

      setMemberships(data.memberships || []);
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCompanyDetails();
  }, [fetchCompanyDetails]);

  // async function handleLogout() {
  //   setLoggingOut(true);
  //   setError("");

  //   try {
  //     const response = await fetch("/api/auth/logout", {
  //       method: "POST",
  //       credentials: "include",
  //     });

  //     if (!response.ok) {
  //       const data = await response.json().catch(() => ({}));
  //       throw new Error(data.message || "Logout failed");
  //     }

  //     router.replace("/login");
  //     router.refresh();
  //   } catch (err) {
  //     console.error("Logout error:", err);
  //     setError(err.message || "Unable to logout. Please try again.");
  //     setLoggingOut(false);
  //   }
  // }


  async function handleLogout() {
  console.log("Logout clicked");

  setLoggingOut(true);
  setError("");

  try {
    console.log("Calling logout API...");

    const response = await fetch("/api/auth/logout", {
      method: "POST",
      credentials: "include",
    });

    console.log("Logout API status:", response.status);

    const data = await response.json();

    console.log("Logout API response:", data);

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Logout failed");
    }

    console.log("Logout successful. Redirecting...");

    window.location.href = "/login";
  } catch (err) {
    console.error("Logout failed:", err);

    setError(err.message || "Unable to logout.");
    setLoggingOut(false);
  }
}

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50/70 px-4">
        <div className="rounded-2xl border border-slate-200 bg-white px-8 py-7 text-center shadow-sm">
          <div className="mx-auto h-7 w-7 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
          <p className="mt-4 text-sm font-medium text-slate-600">
            Loading workspace dashboard...
          </p>
        </div>
      </div>
    );
  }

  if (error && memberships.length === 0) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50/70 px-4">
        <div className="w-full max-w-md rounded-2xl border border-red-200 bg-white p-8 text-center shadow-sm">
          <h1 className="text-lg font-semibold text-slate-900">
            Unable to load dashboard
          </h1>
          <p className="mt-2 text-sm text-red-600">{error}</p>
          <div className="mt-6 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={fetchCompanyDetails}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
            >
              Retry
            </button>
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
            >
              {loggingOut ? "Logging out..." : "Logout"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (memberships.length === 0) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50/70 px-4 text-center">
        <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-8 shadow-sm sm:p-10">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
            <span className="h-1.5 w-1.5 rounded-full bg-indigo-600" />
            Onboarding Required
          </span>
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900">
            No Active Company Found
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            You are not currently associated with an active company. Register a
            GST-verified organization to access your workspace.
          </p>
          <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/gst-verification"
              className="inline-flex w-full items-center justify-center rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 sm:w-auto"
            >
              Register a Company
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="inline-flex w-full items-center justify-center rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60 sm:w-auto"
            >
              {loggingOut ? "Logging out..." : "Logout"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/70 text-slate-900">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-sm">
                <svg
                  className="h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M3.75 6A2.25 2.25 0 016 3.75h12A2.25 2.25 0 0120.25 6v12A2.25 2.25 0 0118 20.25H6A2.25 2.25 0 013.75 18V6z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M9 12l2 2 4-4"
                  />
                </svg>
              </div>
              <span className="text-base font-bold tracking-tight text-slate-900">
                Task<span className="text-indigo-600">Ledger</span>
              </span>
            </Link>
            <span className="hidden rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600 sm:inline-block">
              {memberships.length}{" "}
              {memberships.length === 1 ? "Company" : "Companies"}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/onboarding/create-company"
              className="rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              + New Company
            </Link>
            <Link
              href="/employees"
              className="rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-700"
            >
              Manage Employees
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <svg
                className="h-3.5 w-3.5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9"
                />
              </svg>
              {loggingOut ? "Logging out..." : "Logout"}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 md:py-10 lg:px-8">
        {/* Error Banner (if logout fails while dashboard is loaded) */}
        {error && (
          <div
            role="alert"
            className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
          >
            {error}
          </div>
        )}

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Company Dashboard
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Manage your GST-verified company, employees, and hierarchical tasks.
          </p>
        </div>

        {/* All dynamic company memberships */}
        <div className="space-y-6">
          {memberships.map((item) => {
            const { company, membership } = item;

            return (
              <section
                key={membership.id}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7"
              >
                <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                        {company.legalName}
                      </h2>
                      {company.gstRegistrationStatus && (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                          {company.gstRegistrationStatus}
                        </span>
                      )}
                    </div>
                    {company.tradeName && (
                      <p className="mt-1 text-sm text-slate-500">
                        {company.tradeName}
                      </p>
                    )}
                  </div>

                  <span className="w-fit rounded-full border border-indigo-200 bg-indigo-50 px-3.5 py-1 text-xs font-semibold capitalize text-indigo-700">
                    {membership.role.replace("_", " ")}
                  </span>
                </div>

                <div className="mt-6 grid gap-4 border-t border-slate-100 pt-6 sm:grid-cols-2 lg:grid-cols-3">
                  <Detail label="GSTIN" value={company.gstin} mono />
                  <Detail
                    label="GST Registration Status"
                    value={company.gstRegistrationStatus}
                  />
                  <Detail label="Constitution" value={company.constitution} />
                  <Detail
                    label="Registration Date"
                    value={company.registrationDate}
                  />
                  <Detail
                    label="Your Designation"
                    value={membership.designation}
                  />
                  <Detail
                    label="Membership Status"
                    value={membership.status}
                  />
                </div>
              </section>
            );
          })}
        </div>

        {/* Workspace modules */}
        <section className="mt-10">
          <h2 className="mb-4 text-xs font-semibold uppercase tracking-widest text-slate-500">
            Workspace Modules
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {MODULES.map((mod) => (
              <DashboardCard
                key={mod.title}
                title={mod.title}
                description={mod.description}
                href={mod.href}
                cta={mod.cta}
              />
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

function Detail({ label, value, mono = false }) {
  return (
    <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
      <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
        {label}
      </p>
      <p
        className={`mt-1.5 text-sm font-semibold ${
          mono
            ? "font-mono tracking-wide text-indigo-700"
            : "text-slate-900"
        }`}
      >
        {value || "Not provided"}
      </p>
    </div>
  );
}

function DashboardCard({ title, description, href, cta }) {
  return (
    <Link
      href={href}
      className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md"
    >
      <div>
        <h3 className="text-base font-semibold text-slate-900 transition group-hover:text-indigo-600">
          {title}
        </h3>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
          {description}
        </p>
      </div>
      <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600">
        {cta}
        <span
          aria-hidden="true"
          className="transition-transform group-hover:translate-x-0.5"
        >
          →
        </span>
      </span>
    </Link>
  );
}