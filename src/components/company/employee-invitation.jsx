"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";

export default function EmployeeInvitation() {
  const [companies, setCompanies] = useState([]);
  const [selectedCompanyId, setSelectedCompanyId] = useState("");
  const [invitations, setInvitations] = useState([]);

  const [loadingCompanies, setLoadingCompanies] = useState(true);
  const [loadingInvitations, setLoadingInvitations] = useState(false);
  const [cancellingId, setCancellingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    async function loadCompanies() {
      try {
        const response = await fetch("/api/companies/me", {
          credentials: "include",
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Unable to load companies.");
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
        setError(err.message);
      } finally {
        setLoadingCompanies(false);
      }
    }

    loadCompanies();
  }, []);

  const loadInvitations = useCallback(async () => {
    if (!selectedCompanyId) return;

    try {
      setLoadingInvitations(true);
      setError("");

      const response = await fetch(
        `/api/companies/invitation?companyId=${encodeURIComponent(
          selectedCompanyId
        )}`,
        {
          credentials: "include",
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to load invitations.");
      }

      setInvitations(data.invitations || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingInvitations(false);
    }
  }, [selectedCompanyId]);

  useEffect(() => {
    loadInvitations();
  }, [loadInvitations]);

  async function handleCancel(invitationId) {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this invitation?"
    );

    if (!confirmed) return;

    try {
      setCancellingId(invitationId);
      setError("");
      setSuccess("");

      const response = await fetch(
        `/api/companies/invitation/${invitationId}`,
        {
          method: "PATCH",
          credentials: "include",
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to cancel invitation.");
      }

      setSuccess(data.message);
      await loadInvitations();
    } catch (err) {
      setError(err.message);
    } finally {
      setCancellingId(null);
    }
  }

  function formatDate(date) {
    if (!date) return "—";
    return new Date(date).toLocaleString();
  }

  function getStatusStyle(status) {
    const normalized = String(status).toLowerCase();
    if (normalized === "accepted") {
      return "bg-emerald-50 text-emerald-700 ring-emerald-200";
    }
    if (normalized === "cancelled") {
      return "bg-slate-100 text-slate-600 ring-slate-200";
    }
    if (normalized === "expired") {
      return "bg-red-50 text-red-700 ring-red-200";
    }
    return "bg-amber-50 text-amber-700 ring-amber-200";
  }

  if (loadingCompanies) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50/70 px-4">
        <div className="rounded-2xl border border-slate-200 bg-white px-8 py-7 text-center shadow-sm">
          <div className="mx-auto h-7 w-7 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
          <p className="mt-4 text-sm font-medium text-slate-600">
            Loading companies...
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
            Invitation Management
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            You do not have admin access to any active company.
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
              Invitations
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
              href="/employees"
              className="rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-700"
            >
              + Create Invitation
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 md:py-10 lg:px-8">
        {/* Page Heading */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
              Invitation Management
            </h1>
            <p className="mt-1.5 text-sm text-slate-600">
              View, track, and manage employee invitations across your company.
            </p>
          </div>

          <Link
            href="/employees"
            className="inline-flex w-fit items-center justify-center rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
          >
            Create Invitation
          </Link>
        </div>

        {/* Company Selector Card */}
        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="w-full sm:max-w-md">
              <label
                htmlFor="company"
                className="block text-sm font-medium text-slate-700"
              >
                Select Company
              </label>
              <select
                id="company"
                value={selectedCompanyId}
                onChange={(event) => {
                  setSelectedCompanyId(event.target.value);
                  setSuccess("");
                }}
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

            <button
              type="button"
              onClick={loadInvitations}
              disabled={loadingInvitations}
              className="inline-flex w-fit items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-60"
            >
              {loadingInvitations ? "Refreshing..." : "Refresh List"}
            </button>
          </div>
        </section>

        {/* Alerts */}
        {error && (
          <div
            role="alert"
            className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
          >
            {error}
          </div>
        )}

        {success && (
          <div
            role="status"
            className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700"
          >
            {success}
          </div>
        )}

        {/* Invitations Table */}
        <section className="mt-8">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
              Company Invitations
            </h2>
            {!loadingInvitations && invitations.length > 0 && (
              <span className="text-xs font-medium text-slate-500">
                {invitations.length}{" "}
                {invitations.length === 1 ? "invitation" : "invitations"}
              </span>
            )}
          </div>

          {loadingInvitations ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
              <div className="mx-auto h-6 w-6 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
              <p className="mt-3 text-sm font-medium text-slate-600">
                Loading invitations...
              </p>
            </div>
          ) : invitations.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
              <p className="text-base font-semibold text-slate-900">
                No invitations found.
              </p>
              <p className="mt-1.5 text-sm text-slate-500">
                Create an invitation to start onboarding employees.
              </p>
              <Link
                href="/employees"
                className="mt-5 inline-flex items-center justify-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
              >
                Create Invitation
              </Link>
            </div>
          ) : (
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[850px] text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="px-5 py-3.5">Email</th>
                      <th className="px-5 py-3.5">Designation</th>
                      <th className="px-5 py-3.5">Role</th>
                      <th className="px-5 py-3.5">Status</th>
                      <th className="px-5 py-3.5">Created</th>
                      <th className="px-5 py-3.5">Expires</th>
                      <th className="px-5 py-3.5 text-right">Action</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {invitations.map((invitation) => {
                      const isExpired =
                        invitation.status === "pending" &&
                        new Date(invitation.expiresAt) <= new Date();

                      const displayStatus = isExpired
                        ? "Expired"
                        : invitation.status;

                      return (
                        <tr
                          key={invitation.id}
                          className="transition hover:bg-slate-50/80"
                        >
                          <td className="px-5 py-4 font-semibold text-slate-900">
                            {invitation.email}
                          </td>

                          <td className="px-5 py-4 text-slate-600">
                            {invitation.designation || "—"}
                          </td>

                          <td className="px-5 py-4 capitalize text-slate-700">
                            {invitation.role.replace("_", " ")}
                          </td>

                          <td className="px-5 py-4">
                            <span
                              className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ring-1 ${getStatusStyle(
                                displayStatus
                              )}`}
                            >
                              {displayStatus}
                            </span>
                          </td>

                          <td className="px-5 py-4 text-xs text-slate-500">
                            {formatDate(invitation.createdAt)}
                          </td>

                          <td className="px-5 py-4 text-xs text-slate-500">
                            {formatDate(invitation.expiresAt)}
                          </td>

                          <td className="px-5 py-4 text-right">
                            {invitation.status === "pending" && !isExpired ? (
                              <button
                                type="button"
                                onClick={() => handleCancel(invitation.id)}
                                disabled={cancellingId === invitation.id}
                                className="rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                {cancellingId === invitation.id
                                  ? "Cancelling..."
                                  : "Cancel"}
                              </button>
                            ) : (
                              <span className="text-slate-400">—</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}