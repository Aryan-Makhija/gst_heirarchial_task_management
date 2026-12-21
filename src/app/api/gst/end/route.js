
import { getCurrentUser } from "@/lib/auth";
import { isUuid, destroySession } from "@/lib/gst/server";

// export const runtime = "nodejs";
// export const dynamic = "force-dynamic";

// Called with navigator.sendBeacon when the tab is closed or the page unmounts.
export async function POST(req) {
  const user = await getCurrentUser();
  const { verificationId } = await req.json().catch(() => ({}));
  if (user && isUuid(verificationId)) destroySession(verificationId, user.id);
  return new Response(null, { status: 204 });
}