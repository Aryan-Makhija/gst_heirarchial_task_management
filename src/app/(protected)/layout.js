// import { requireAuth } from "@/lib/require-auth";

// export default async function ProtectedLayout({ children }) {
//   await requireAuth();

//   return <>{children}</>;
// }

// app/(protected)/layout.js
import { Suspense } from "react";
import { requireAuth } from "@/lib/require-auth";

async function AuthGate({ children }) {
  await requireAuth();
  return <>{children}</>;
}

export default function ProtectedLayout({ children }) {
  return (
    <Suspense fallback={<p>Loading…</p>}>
      <AuthGate>{children}</AuthGate>
    </Suspense>
  );
}