

import { Suspense } from "react";
import InvitationAcceptanceForm from "@/components/company/InvitationAcceptanceForm";

async function InvitationContent({ searchParams }) {
  const params = await searchParams;          // read inside Suspense
  const token = params?.token || "";
  return <InvitationAcceptanceForm token={token} />;
}

export default function InvitationAcceptancePage({ searchParams }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 p-5">
      <div className="w-full max-w-lg rounded-xl border bg-white p-6 shadow-sm">
        <Suspense fallback={<p>Loading invitation…</p>}>
          <InvitationContent searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}