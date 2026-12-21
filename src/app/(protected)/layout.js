import { requireAuth } from "@/lib/require-auth";

export default async function ProtectedLayout({ children }) {
  await requireAuth();

  return <>{children}</>;
}