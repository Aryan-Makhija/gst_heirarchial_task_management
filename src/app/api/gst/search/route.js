
import { validateGstin } from "@/lib/gst/validate";
import { extractTaxpayerDetails } from "@/lib/gst/extract";
import { reply, isUuid, rateLimit, getSession, destroySession, fetchTaxpayer, fetchGoods } from "@/lib/gst/server";
// import { db } from "@/db";                                  // adjust to your drizzle client path
// import { gstVerifications } from "@/db/schema";             // adjust to your schema path
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/db";
import { gstVerifications } from "@/db/schema";

// export const runtime = "nodejs";
// export const dynamic = "force-dynamic";

export async function POST(req) {
  const user = await getCurrentUser();
  if (!user) return reply({ error: "Please sign in." }, 401);
  const body = await req.json().catch(() => ({}));
  const { verificationId } = body;
  if (!isUuid(verificationId)) return reply({ error: "Invalid verification id." }, 400);
  if (!rateLimit(user.id)) return reply({ error: "Too many requests. Please wait a minute." }, 429);

  const v = validateGstin(body.gstin);                       // format + state code + checksum, enforced on the server too
  if (!v.ok) return reply({ error: v.error }, 400);
  const captcha = String(body.captcha ?? "").trim();
  if (!captcha || captcha.length > 12) return reply({ error: "Enter the captcha shown in the image." }, 400);

  const session = getSession(verificationId, user.id);
  if (!session) return reply({ error: "Session expired. Please load a new captcha.", needCaptcha: true }, 409);

  try {
    const t = await fetchTaxpayer(session, v.gstin, captcha);
    if (!t.ok) return reply({ error: t.message, needCaptcha: true }, 422);

    const taxpayerDetails = extractTaxpayerDetails(t.data);  // only the fields we store
    if (taxpayerDetails.gstin !== v.gstin) {
      destroySession(verificationId, user.id);
      return reply({ error: "The portal returned a different GSTIN. Please try again.", needCaptcha: true }, 422);
    }

    let verification;
    try {
      [verification] = await db
        .insert(gstVerifications)
        .values({
          gstin: taxpayerDetails.gstin,
          verifiedBy: user.id,
          companyId: null,
          source: "GST_PROVIDER",
          status: "success",
          verifiedAt: new Date(),
          taxpayerDetails,
        })
        .returning({ id: gstVerifications.id });
    } catch (e) {
      console.error("gst_verifications insert failed:", e?.message);
      destroySession(verificationId, user.id);
      return reply({ error: "Verified, but saving the record failed. Please try again.", needCaptcha: true }, 500);
    }

    const goods = await fetchGoods(session, v.gstin).catch(() => null);
    destroySession(verificationId, user.id);                 // cookie jar discarded after a successful lookup
    // Full portal responses go to the browser only. They are not stored anywhere on the server.
    return reply({ verificationRecordId: verification.id, details: t.data, goods });
  } catch {
    return reply({ error: "Could not reach the GST portal. Please try again.", needCaptcha: true }, 502);
  }
}