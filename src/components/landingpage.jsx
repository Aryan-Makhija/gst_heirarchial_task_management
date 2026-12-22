
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

const FEATURES = [
  {
    title: "GST-Based Company Registration",
    description:
      "Onboard verified organizations using GSTIN validation so every workspace is tied to a legitimate business entity.",
    icon: (
      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
      </svg>
    ),
  },
  {
    title: "Employee Management",
    description:
      "Invite employees by email, assign departments, and manage active company memberships from one centralized directory.",
    icon: (
      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
      </svg>
    ),
  },
  {
    title: "Role-Based Access",
    description:
      "Enforce clear permissions for Admin, Manager, Team Lead, and Employee roles so every member sees exactly what they need.",
    icon: (
      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
      </svg>
    ),
  },
  {
    title: "Hierarchical Task Assignment",
    description:
      "Cascade work cleanly down your organizational tree—from Admin to Manager, Team Lead, and individual contributors.",
    icon: (
      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" />
      </svg>
    ),
  },
  {
    title: "Task Progress Tracking",
    description:
      "Monitor real-time status, deadlines, and completion rates across departments with clear visual indicators.",
    icon: (
      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" />
      </svg>
    ),
  },
  {
    title: "Team Collaboration",
    description:
      "Keep context attached to every task with threaded comments, status updates, and an auditable activity history.",
    icon: (
      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 8.25h9m-9 3H12m-9.75 1.51c0 1.6 1.123 2.994 2.707 3.227 1.129.166 2.27.293 3.423.379.35.026.67.21.865.501L12 21l2.755-4.133a1.14 1.14 0 01.865-.501 48.172 48.172 0 003.423-.379c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0012 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018z" />
      </svg>
    ),
  },
];

const STEPS = [
  {
    step: "01",
    title: "Register your company using GST verification",
    description:
      "Enter your business details and verify your GSTIN to spin up a dedicated, trusted company workspace.",
  },
  {
    step: "02",
    title: "Invite employees to your organization",
    description:
      "Send secure invitations and manage company memberships as your workforce grows across locations.",
  },
  {
    step: "03",
    title: "Organize your team using roles and departments",
    description:
      "Structure Admins, Managers, Team Leads, and Employees into clear reporting lines and departments.",
  },
  {
    step: "04",
    title: "Assign tasks and track progress",
    description:
      "Delegate tasks through the hierarchy, review updates in real time, and ship every milestone on schedule.",
  },
];

const SAMPLE_TASKS = [
  { id: "TL-104", title: "Q4 GST Reconciliation Audit", owner: "Priya Sharma (Manager)", status: "In Progress", priority: "High" },
  { id: "TL-108", title: "Vendor Onboarding Checklist", owner: "Rohan Verma (Team Lead)", status: "Review", priority: "Medium" },
  { id: "TL-112", title: "Payroll Compliance Filing", owner: "Ananya Iyer (Employee)", status: "Completed", priority: "High" },
  { id: "TL-115", title: "Regional Sales Report", owner: "Vikram Patel (Employee)", status: "In Progress", priority: "Low" },
];

export default function LandingPageComponent() {
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeFilter, setActiveFilter] = useState("All");
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const filteredTasks =
    activeFilter === "All"
      ? SAMPLE_TASKS
      : SAMPLE_TASKS.filter((task) => task.status === activeFilter);

  const getStatusBadge = (status) => {
    if (status === "Completed") return "bg-emerald-50 text-emerald-700 ring-emerald-200";
    if (status === "Review") return "bg-amber-50 text-amber-700 ring-amber-200";
    return "bg-indigo-50 text-indigo-700 ring-indigo-200";
  };

  useEffect(() => {
    let active = true;

    async function checkAuth() {
      try {
        const response = await fetch("/api/auth/me", {
          credentials: "include",
          cache: "no-store",
        });

        const data = await response.json().catch(() => ({}));
        if (!active) return;

        setIsAuthenticated(Boolean(response.ok && data.success && data.user));
      } catch (error) {
        console.error("Auth check failed:", error);
        if (active) setIsAuthenticated(false);
      } finally {
        if (active) setCheckingAuth(false);
      }
    }

    checkAuth();
    return () => {
      active = false;
    };
  }, []);

  function handlePrimaryAction() {
    if (checkingAuth) return;
    setMobileMenuOpen(false);
    router.push(isAuthenticated ? "/dashboard" : "/signup");
  }

  return (
    <div id="home" className="min-h-screen scroll-smooth bg-white text-slate-900">
      {/* A. Navigation Bar */}
      <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-sm">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h12A2.25 2.25 0 0120.25 6v12A2.25 2.25 0 0118 20.25H6A2.25 2.25 0 013.75 18V6z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4" />
              </svg>
            </div>
            <span className="text-lg font-bold tracking-tight text-slate-900">
              Task<span className="text-indigo-600">Ledger</span>
            </span>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden items-center gap-8 md:flex" aria-label="Primary">
            <a href="#home" className="text-sm font-medium text-slate-600 transition hover:text-indigo-600">
              Home
            </a>
            <a href="#features" className="text-sm font-medium text-slate-600 transition hover:text-indigo-600">
              Features
            </a>
            <a href="#how-it-works" className="text-sm font-medium text-slate-600 transition hover:text-indigo-600">
              How It Works
            </a>
            <a href="#about" className="text-sm font-medium text-slate-600 transition hover:text-indigo-600">
              About
            </a>
          </nav>

          {/* Desktop Auth / Dashboard Controls */}
          <div className="hidden items-center gap-3 md:flex">
            {checkingAuth ? (
              <div className="h-9 w-36 animate-pulse rounded-lg bg-slate-100" aria-hidden="true" />
            ) : isAuthenticated ? (
              <Link
                href="/dashboard"
                className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
              >
                Dashboard
                <span aria-hidden="true">→</span>
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="inline-flex h-10 items-center justify-center rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 hover:text-slate-900"
                >
                  Login
                </Link>
                <button
                  type="button"
                  onClick={handlePrimaryAction}
                  className="inline-flex h-10 items-center justify-center rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
                >
                  Get Started
                </button>
              </>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex items-center justify-center rounded-lg p-2 text-slate-600 transition hover:bg-slate-100 md:hidden"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? (
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
              </svg>
            )}
          </button>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="border-t border-slate-200 bg-white px-4 pb-5 pt-3 md:hidden">
            <nav className="flex flex-col gap-1" aria-label="Mobile">
              {[
                { label: "Home", href: "#home" },
                { label: "Features", href: "#features" },
                { label: "How It Works", href: "#how-it-works" },
                { label: "About", href: "#about" },
              ].map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-indigo-600"
                >
                  {item.label}
                </a>
              ))}
            </nav>
            <div className="mt-4 flex flex-col gap-2 border-t border-slate-100 pt-4">
              {checkingAuth ? (
                <div className="h-10 w-full animate-pulse rounded-lg bg-slate-100" aria-hidden="true" />
              ) : isAuthenticated ? (
                <Link
                  href="/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
                >
                  Dashboard
                  <span aria-hidden="true">→</span>
                </Link>
              ) : (
                <>
                  <Link
                    href="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="inline-flex h-10 w-full items-center justify-center rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                  >
                    Login
                  </Link>
                  <button
                    type="button"
                    onClick={handlePrimaryAction}
                    className="inline-flex h-10 w-full items-center justify-center rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
                  >
                    Get Started
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      <main>
        {/* B. Hero Section */}
        <section className="relative overflow-hidden bg-slate-50/70 pb-16 pt-14 sm:pb-24 sm:pt-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-3xl text-center">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3.5 py-1 text-xs font-semibold text-indigo-700">
                <span className="h-1.5 w-1.5 rounded-full bg-indigo-600" />
                GST-Enabled Enterprise Workspace
              </div>

              <h1 className="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl lg:text-[3.4rem] lg:leading-[1.1]">
                Manage Your Company. Organize Your Team.{" "}
                <span className="text-indigo-600">Track Every Task.</span>
              </h1>

              <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
                A unified platform that helps GST-registered businesses onboard employees, assign
                hierarchical tasks across departments, and monitor work progress from one place.
              </p>

              <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                {checkingAuth ? (
                  <div className="h-11 w-48 animate-pulse rounded-lg bg-slate-200" aria-hidden="true" />
                ) : isAuthenticated ? (
                  <Link
                    href="/dashboard"
                    className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-6 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 sm:w-auto"
                  >
                    Go to Dashboard
                    <span aria-hidden="true">→</span>
                  </Link>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={handlePrimaryAction}
                      className="inline-flex h-11 w-full items-center justify-center rounded-lg bg-indigo-600 px-6 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 sm:w-auto"
                    >
                      Get Started
                    </button>
                    <Link
                      href="/login"
                      className="inline-flex h-11 w-full items-center justify-center rounded-lg border border-slate-300 bg-white px-6 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 sm:w-auto"
                    >
                      Login
                    </Link>
                  </>
                )}
              </div>
            </div>

            {/* Interactive Dashboard Preview */}
            <div className="mx-auto mt-14 max-w-5xl rounded-2xl border border-slate-200 bg-white p-2 shadow-xl shadow-slate-200/60 sm:p-3">
              <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                {/* Mockup Topbar */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3 sm:px-6">
                  <div className="flex items-center gap-3">
                    <div className="flex gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
                      <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
                      <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
                    </div>
                    <span className="text-xs font-semibold text-slate-700">
                      Apex Solutions Pvt. Ltd.
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200">
                      <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                      </svg>
                      GSTIN Verified
                    </span>
                  </div>

                  {/* Filter Tabs */}
                  <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
                    {["All", "In Progress", "Review", "Completed"].map((tab) => (
                      <button
                        key={tab}
                        type="button"
                        onClick={() => setActiveFilter(tab)}
                        className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
                          activeFilter === tab
                            ? "bg-white text-indigo-700 shadow-sm"
                            : "text-slate-600 hover:text-slate-900"
                        }`}
                      >
                        {tab}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Mockup Body */}
                <div className="grid gap-4 p-4 sm:p-6 lg:grid-cols-12">
                  {/* Left Summary Cards */}
                  <div className="flex flex-col gap-3 lg:col-span-4">
                    <div className="rounded-lg border border-slate-200 bg-white p-4">
                      <p className="text-xs font-medium text-slate-500">Organization Hierarchy</p>
                      <ul className="mt-3 space-y-2 text-xs">
                        <li className="flex items-center justify-between font-semibold text-slate-800">
                          <span>Admin</span>
                          <span className="rounded bg-indigo-50 px-2 py-0.5 text-indigo-700">2</span>
                        </li>
                        <li className="flex items-center justify-between pl-3 text-slate-700">
                          <span>↳ Managers</span>
                          <span className="rounded bg-slate-100 px-2 py-0.5 text-slate-600">6</span>
                        </li>
                        <li className="flex items-center justify-between pl-6 text-slate-700">
                          <span>↳ Team Leads</span>
                          <span className="rounded bg-slate-100 px-2 py-0.5 text-slate-600">14</span>
                        </li>
                        <li className="flex items-center justify-between pl-9 text-slate-600">
                          <span>↳ Employees</span>
                          <span className="rounded bg-slate-100 px-2 py-0.5 text-slate-600">84</span>
                        </li>
                      </ul>
                    </div>

                    <div className="rounded-lg border border-slate-200 bg-white p-4">
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-medium text-slate-500">Monthly Completion</p>
                        <span className="text-sm font-bold text-indigo-600">86%</span>
                      </div>
                      <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                        <div className="h-full w-[86%] rounded-full bg-indigo-600" />
                      </div>
                    </div>
                  </div>

                  {/* Right Task Table */}
                  <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white lg:col-span-8">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-slate-200 bg-slate-50 text-slate-500">
                        <tr>
                          <th className="px-4 py-2.5 font-semibold">Task</th>
                          <th className="px-4 py-2.5 font-semibold">Assigned To</th>
                          <th className="px-4 py-2.5 font-semibold">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {filteredTasks.map((task) => (
                          <tr key={task.id} className="transition hover:bg-slate-50/80">
                            <td className="px-4 py-3">
                              <div className="font-semibold text-slate-800">{task.title}</div>
                              <div className="text-[11px] text-slate-400">{task.id} · {task.priority} Priority</div>
                            </td>
                            <td className="px-4 py-3 text-slate-600">{task.owner}</td>
                            <td className="px-4 py-3">
                              <span
                                className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ${getStatusBadge(
                                  task.status
                                )}`}
                              >
                                {task.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* C. Features Section */}
        <section id="features" className="py-20 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-sm font-semibold uppercase tracking-wider text-indigo-600">
                Capabilities
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                Everything you need to run structured teams
              </h2>
              <p className="mt-4 text-base text-slate-600">
                Built specifically for organizations that need verified company onboarding, strict
                role hierarchies, and transparent task execution.
              </p>
            </div>

            <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map((feature) => (
                <article
                  key={feature.title}
                  className="group rounded-2xl border border-slate-200 bg-white p-6 transition duration-200 hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md"
                >
                  <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 transition group-hover:bg-indigo-600 group-hover:text-white">
                    {feature.icon}
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900">{feature.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {feature.description}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* D. How It Works Section */}
        <section id="how-it-works" className="border-y border-slate-200 bg-slate-50 py-20 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-sm font-semibold uppercase tracking-wider text-indigo-600">
                Workflow
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                How It Works
              </h2>
              <p className="mt-4 text-base text-slate-600">
                Get your entire organization onboarded and tracking work in four straightforward steps.
              </p>
            </div>

            <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {STEPS.map((item) => (
                <div
                  key={item.step}
                  className="relative rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                >
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-600 text-sm font-bold text-white">
                    {item.step}
                  </span>
                  <h3 className="mt-4 text-base font-semibold text-slate-900">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* About Section */}
        <section id="about" className="py-20 sm:py-24">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <div className="rounded-2xl border border-slate-200 bg-white p-8 sm:p-10">
              <p className="text-sm font-semibold uppercase tracking-wider text-indigo-600">
                About TaskLedger
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Designed for clarity, accountability, and verified business operations
              </h2>
              <p className="mt-4 text-base leading-relaxed text-slate-600">
                TaskLedger brings GST-verified company onboarding together with a structured
                hierarchical task engine. Powered by Next.js, Tailwind CSS, Neon PostgreSQL, and
                Drizzle ORM, it gives growing companies a fast, dependable workspace without the
                clutter of generic project boards.
              </p>
            </div>
          </div>
        </section>

        {/* E. Call-to-Action Section */}
        <section className="pb-20 sm:pb-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="rounded-3xl bg-indigo-600 px-6 py-14 text-center shadow-lg sm:px-12 sm:py-16">
              <h2 className="mx-auto max-w-2xl text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Bring Your Entire Team&apos;s Work Together.
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-base text-indigo-100">
                Register your company with GST verification and start organizing tasks across every
                department today.
              </p>
              <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                {checkingAuth ? (
                  <div className="h-11 w-48 animate-pulse rounded-lg bg-indigo-500/80" aria-hidden="true" />
                ) : isAuthenticated ? (
                  <Link
                    href="/dashboard"
                    className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-white px-7 text-sm font-semibold text-indigo-600 shadow-sm transition hover:bg-indigo-50 sm:w-auto"
                  >
                    Go to Dashboard
                    <span aria-hidden="true">→</span>
                  </Link>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={handlePrimaryAction}
                      className="inline-flex h-11 w-full items-center justify-center rounded-lg bg-white px-7 text-sm font-semibold text-indigo-600 shadow-sm transition hover:bg-indigo-50 sm:w-auto"
                    >
                      Get Started
                    </button>
                    <Link
                      href="/login"
                      className="inline-flex h-11 w-full items-center justify-center rounded-lg border border-indigo-400 px-7 text-sm font-semibold text-white transition hover:bg-indigo-500 sm:w-auto"
                    >
                      Login to Workspace
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* F. Footer */}
      <footer className="border-t border-slate-200 bg-slate-50">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 px-4 py-12 sm:px-6 md:flex-row md:items-center lg:px-8">
          <div className="max-w-sm">
            <Link href="/" className="inline-flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h12A2.25 2.25 0 0120.25 6v12A2.25 2.25 0 0118 20.25H6A2.25 2.25 0 013.75 18V6z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4" />
                </svg>
              </div>
              <span className="text-base font-bold text-slate-900">
                Task<span className="text-indigo-600">Ledger</span>
              </span>
            </Link>
            <p className="mt-3 text-sm text-slate-600">
              GST-Enabled Hierarchical Task Management System for modern teams.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-sm font-medium text-slate-600">
            <a href="#features" className="transition hover:text-indigo-600">
              Features
            </a>
            <a href="#how-it-works" className="transition hover:text-indigo-600">
              How It Works
            </a>
            {isAuthenticated ? (
              <Link href="/dashboard" className="transition hover:text-indigo-600">
                Dashboard
              </Link>
            ) : (
              <>
                <Link href="/login" className="transition hover:text-indigo-600">
                  Login
                </Link>
                <Link href="/signup" className="transition hover:text-indigo-600">
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>

        <div className="border-t border-slate-200/80 py-5 text-center text-xs text-slate-500">
          &copy; {new Date().getFullYear()} TaskLedger. All rights reserved.
        </div>
      </footer>
    </div>
  );
}