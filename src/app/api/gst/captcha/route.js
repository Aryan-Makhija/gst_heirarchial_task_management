
import { getCurrentUser } from "@/lib/auth";
import { reply, isUuid, rateLimit, getOrCreateSession, destroySession, fetchCaptcha } from "@/lib/gst/server";

// export const runtime = "nodejs";
// export const dynamic = "force-dynamic";

export async function POST(req) {
  const user = await getCurrentUser();
  if (!user) return reply({ error: "Please sign in." }, 401);
  const { verificationId } = await req.json().catch(() => ({}));
  if (!isUuid(verificationId)) return reply({ error: "Invalid verification id." }, 400);
  if (!rateLimit(user.id)) return reply({ error: "Too many requests. Please wait a minute." }, 429);

  const r = getOrCreateSession(verificationId, user.id);
  if (r.error) return reply({ error: r.error }, r.status);
  try {
    return reply({ image: await fetchCaptcha(r.session) });
  } catch {
    destroySession(verificationId, user.id);
    return reply({ error: "Could not get a captcha from the GST portal. Please try again." }, 502);
  }
}