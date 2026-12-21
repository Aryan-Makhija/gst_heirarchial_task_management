import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";

// For protected server components and pages
export async function requireAuth() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  return user;
}