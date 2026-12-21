"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const INITIAL_FORM = {
  email: "",
  designation: "",
  role: "employee",
};

export default function EmployeesPage() {
  const [companies, setCompanies] = useState([]);
  const [selectedCompanyId, setSelectedCompanyId] = useState("");
  const [form, setForm] = useState(INITIAL_FORM);

  const [loadingCompanies, setLoadingCompanies] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [invitationUrl, setInvitationUrl] = useState("");
  const [copied, setCopied] = useState(false);

  // Load companies where the current user has admin access.
  useEffect(() => {
    async function loadCompanies() {
      try {
        setLoadingCompanies(true);
        setError("");

        const response = await fetch("/api/companies/me", {
          method: "GET",
          credentials: "include",
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Unable to load your companies.");
        }

        const adminCompanies = (data.memberships || []).filter(
          (item) =>
            item.membership?.role === "admin" &&
            item.membership?.status === "active"
        );

        setCompanies(adminCompanies);

        if (adminCompanies.length > 0) {
          setSelectedCompanyId(adminCompanies[0].company.id);
        }
      } catch (err) {
        setError(err.message || "Something went wrong.");
      } finally {
        setLoadingCompanies(false);
      }
    }

    loadCompanies();
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setSuccess("");
    setInvitationUrl("");
    setCopied(false);

    if (!selectedCompanyId) {
      setError("Please select a company.");
      return;
    }

    if (!form.email.trim()) {
      setError("Employee email is required.");
      return;
    }

    try {
      setSubmitting(true);

      const response = await fetch("/api/companies/invitation", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          companyId: selectedCompanyId,
          email: form.email.trim().toLowerCase(),
          designation: form.designation.trim() || null,
          role: form.role,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to create invitation.");
      }

      setSuccess(data.message || "Invitation created successfully.");
      setInvitationUrl(data.invitationUrl || "");
      setForm(INITIAL_FORM);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCopyLink() {
    if (!invitationUrl) return;

    try {
      await navigator.clipboard.writeText(invitationUrl);
      setCopied(true);
    } catch {
      setError(
        "Unable to copy automatically. Please select and copy the invitation link."
      );
    }
  }

  if (loadingCompanies) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50/70 px-4">
        <div className="rounded-2xl border border-slate-200 bg-white px-8 py-7 text-center shadow-sm">
          <div className="mx-auto h-7 w-7 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
          <p className="mt-4 text-sm font-medium text-slate-600">
            Loading your companies...
          </p>
        </div>
      </div>
    );
  }

  if (companies.length === 0) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50/70 px-4 text-center">
        <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-8 shadow-sm sm:p-10">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
            Admin Access Required
          </span>
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900">
            Employee Management
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            You do not have admin access to any active company. Only a company
            admin can create employee invitations.
          </p>
          {error && (
            <p className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
              {error}
            </p>
          )}
          <div className="mt-6">
            <Link
              href="/dashboard"
              className="inline-flex items-center justify-center rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
            >
              Back to Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const selectedCompany = companies.find(
    (item) => item.company.id === selectedCompanyId
  );

  return (
    <div className="min-h-screen bg-slate-50/70 text-slate-900">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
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
              Employees
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/dashboard"
              className="rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              ← Dashboard
            </Link>
            <Link
              href="/employees/invitations"
              className="rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-700"
            >
              View Invitations
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 md:py-10 lg:px-8">
        {/* Page Header */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
              Employee Management
            </h1>
            <p className="mt-1.5 text-sm text-slate-600">
              Create invitations and onboard employees into your company.
            </p>
          </div>
        </div>

        {/* Invite Form Card */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-6 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-xl font-bold tracking-tight text-slate-900">
                Invite an Employee
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Generate a secure invitation link to share with the employee.
              </p>
            </div>

            <Link
              href="/employees/invitations"
              className="inline-flex w-fit items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
            >
              View Invitations
              <span aria-hidden="true">→</span>
            </Link>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            {companies.length > 1 && (
              <div>
                <label
                  htmlFor="companyId"
                  className="block text-sm font-medium text-slate-700"
                >
                  Select Company
                </label>

                <select
                  id="companyId"
                  value={selectedCompanyId}
                  onChange={(event) => setSelectedCompanyId(event.target.value)}
                  required
                  className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 shadow-sm transition focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                >
                  {companies.map((item) => (
                    <option key={item.company.id} value={item.company.id}>
                      {item.company.tradeName ||
                        item.company.legalName ||
                        "Unnamed Company"}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {selectedCompany && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-indigo-100 bg-indigo-50/60 p-4">
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    {selectedCompany.company.tradeName ||
                      selectedCompany.company.legalName}
                  </p>
                  <p className="mt-0.5 font-mono text-xs font-medium text-indigo-700">
                    GSTIN: {selectedCompany.company.gstin}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                  Admin Verified
                </span>
              </div>
            )}

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label
                  htmlFor="email"
                  className="block text-sm font-medium text-slate-700"
                >
                  Employee Email <span className="text-red-500">*</span>
                </label>

                <input
                  id="email"
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="employee@example.com"
                  required
                  className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 shadow-sm transition focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              <div>
                <label
                  htmlFor="designation"
                  className="block text-sm font-medium text-slate-700"
                >
                  Designation
                </label>

                <input
                  id="designation"
                  name="designation"
                  type="text"
                  value={form.designation}
                  onChange={handleChange}
                  placeholder="e.g. Software Developer"
                  maxLength={150}
                  className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 shadow-sm transition focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              <div>
                <label
                  htmlFor="role"
                  className="block text-sm font-medium text-slate-700"
                >
                  Employee Role <span className="text-red-500">*</span>
                </label>

                <select
                  id="role"
                  name="role"
                  value={form.role}
                  onChange={handleChange}
                  className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 shadow-sm transition focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                >
                  <option value="employee">Employee</option>
                  <option value="team_lead">Team Lead</option>
                  <option value="manager">Manager</option>
                </select>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
              >
                {error}
              </div>
            )}

            {success && (
              <div
                role="status"
                className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700"
              >
                {success}
              </div>
            )}

            <div className="pt-1">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex w-full items-center justify-center rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
              >
                {submitting
                  ? "Creating Invitation..."
                  : "Generate Invitation Link"}
              </button>
            </div>
          </form>
        </section>

        {/* Generated Invitation Link Card */}
        {invitationUrl && (
          <section className="mt-6 rounded-2xl border border-emerald-200 bg-white p-6 shadow-sm sm:p-7">
            <div className="flex items-center gap-2">
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                <svg
                  className="h-3.5 w-3.5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2.5}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M4.5 12.75l6 6 9-13.5"
                  />
                </svg>
              </span>
              <h2 className="text-lg font-bold tracking-tight text-slate-900">
                Invitation Link Created
              </h2>
            </div>

            <p className="mt-2 text-sm text-slate-600">
              Share this link with the employee so they can accept the
              invitation and join your workspace.
            </p>

            <div className="mt-4 flex flex-col gap-3 sm:flex-row">
              <input
                type="text"
                value={invitationUrl}
                readOnly
                className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2.5 font-mono text-xs text-slate-800"
              />

              <button
                type="button"
                onClick={handleCopyLink}
                className={`inline-flex items-center justify-center rounded-lg px-5 py-2.5 text-sm font-semibold shadow-sm transition ${
                  copied
                    ? "bg-emerald-600 text-white hover:bg-emerald-700"
                    : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                {copied ? "Copied!" : "Copy Link"}
              </button>
            </div>

            <p className="mt-3 text-xs text-slate-500">
              This link expires according to the invitation expiry configured by
              your backend.
            </p>
          </section>
        )}
      </main>
    </div>
  );
}