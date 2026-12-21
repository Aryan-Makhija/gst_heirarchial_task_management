"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function InvitationAcceptanceForm({ token }) {
  const [invitation, setInvitation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function verifyInvitation() {
      if (!token) {
        setError("Invitation token is missing.");
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(
          `/api/companies/invitation/verify?token=${encodeURIComponent(token)}`
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Invalid invitation.");
        }

        // Your API returns these as separate objects.
        setInvitation({
          ...data.invitation,
          companyName: data.company?.legalName,
          tradeName: data.company?.tradeName,
          invitedBy: data.invitedBy?.name,
        });
      } catch (err) {
        setError(err.message || "Unable to verify invitation.");
      } finally {
        setLoading(false);
      }
    }

    verifyInvitation();
  }, [token]);

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col justify-center bg-slate-50/70 px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto w-full max-w-md rounded-2xl border border-slate-200 bg-white px-8 py-10 text-center shadow-sm">
          <div className="mx-auto h-7 w-7 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
          <p className="mt-4 text-sm font-medium text-slate-600">
            Verifying invitation...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen flex-col justify-center bg-slate-50/70 px-4 py-12 sm:px-6 lg:px-8">
        <div className="sm:mx-auto sm:w-full sm:max-w-md">
          <Link href="/" className="mx-auto flex w-fit items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-sm">
              <svg
                className="h-5 w-5"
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
            <span className="text-xl font-bold tracking-tight text-slate-900">
              Task<span className="text-indigo-600">Ledger</span>
            </span>
          </Link>
        </div>

        <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-md">
          <div className="rounded-2xl border border-red-200 bg-white px-6 py-8 text-center shadow-sm sm:px-8">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-3 py-0.5 text-xs font-semibold text-red-700">
              Verification Failed
            </span>
            <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900">
              Invitation unavailable
            </h1>
            <p className="mt-2 text-sm font-medium text-red-600">{error}</p>

            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
              <Link
                href="/login"
                className="inline-flex items-center justify-center rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
              >
                Go to Login
              </Link>
              <Link
                href="/"
                className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Back to Home
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!invitation) return null;

  const encodedToken = encodeURIComponent(token);

  return (
    <div className="flex min-h-screen flex-col justify-center bg-slate-50/70 px-4 py-12 sm:px-6 lg:px-8">
      {/* Brand Header */}
      <div className="sm:mx-auto sm:w-full sm:max-w-lg">
        <Link href="/" className="mx-auto flex w-fit items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-sm">
            <svg
              className="h-5 w-5"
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
          <span className="text-xl font-bold tracking-tight text-slate-900">
            Task<span className="text-indigo-600">Ledger</span>
          </span>
        </Link>

        <div className="mt-4 flex justify-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-0.5 text-xs font-semibold text-emerald-700">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
            Verified Workspace Invite
          </span>
        </div>
      </div>

      {/* Invite Card */}
      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-lg">
        <div className="rounded-2xl border border-slate-200 bg-white px-6 py-8 shadow-sm sm:px-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              You&apos;re invited!
            </h1>
            <p className="mt-1.5 text-sm text-slate-600">
              You have been invited to join an organization on TaskLedger.
            </p>
          </div>

          <dl className="mt-6 grid gap-3.5 rounded-xl border border-slate-100 bg-slate-50/70 p-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <dt className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                Company
              </dt>
              <dd className="mt-1 text-base font-bold text-slate-900">
                {invitation.companyName || invitation.tradeName || "Company"}
              </dd>
              {invitation.tradeName &&
                invitation.companyName &&
                invitation.tradeName !== invitation.companyName && (
                  <dd className="text-xs text-slate-500">
                    Trade Name: {invitation.tradeName}
                  </dd>
                )}
            </div>

            <div>
              <dt className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                Invited email
              </dt>
              <dd className="mt-1 break-all text-sm font-semibold text-slate-900">
                {invitation.email}
              </dd>
            </div>

            <div>
              <dt className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                Invited by
              </dt>
              <dd className="mt-1 text-sm font-medium text-slate-700">
                {invitation.invitedBy || "Company administrator"}
              </dd>
            </div>

            <div>
              <dt className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                Designation
              </dt>
              <dd className="mt-1 text-sm font-medium text-slate-700">
                {invitation.designation || "Not specified"}
              </dd>
            </div>

            <div>
              <dt className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                Role
              </dt>
              <dd className="mt-1">
                <span className="inline-flex rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold capitalize text-indigo-700">
                  {invitation.role?.replaceAll("_", " ") || "Member"}
                </span>
              </dd>
            </div>

            <div className="sm:col-span-2 border-t border-slate-200/70 pt-3">
              <dt className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                Invitation expires
              </dt>
              <dd className="mt-1 text-sm font-medium text-slate-700">
                {invitation.expiresAt
                  ? new Date(invitation.expiresAt).toLocaleString()
                  : "Not available"}
              </dd>
            </div>
          </dl>

          <div className="mt-6 space-y-3">
            <Link
              href={`/signup?invitationToken=${encodedToken}`}
              className="block w-full rounded-lg bg-indigo-600 px-4 py-3 text-center text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
            >
              Create an Account
            </Link>

            <Link
              href={`/login?invitationToken=${encodedToken}`}
              className="block w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-center text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Already have an Account? Login
            </Link>
          </div>
        </div>

        <div className="mt-5 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 transition hover:text-slate-800"
          >
            <span aria-hidden="true">←</span>
            Back to landing page
          </Link>
        </div>
      </div>
    </div>
  );
}