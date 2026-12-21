import axios from "axios";
import { CookieJar } from "tough-cookie";
import { wrapper } from "axios-cookiejar-support";
import { NextResponse } from "next/server";

const ORIGIN = "https://services.gst.gov.in";
const PAGE_URL = `${ORIGIN}/services/searchtp`;
const CAPTCHA_BASE = `${ORIGIN}/services/captcha`;
const DETAILS_URL = `${ORIGIN}/services/api/search/taxpayerDetails`;
const GOODS_URL = `${ORIGIN}/services/api/search/goodservice`;
const GSTIN_FIELD = process.env.GSTIN_FIELD || "gstin";
const CAPTCHA_FIELD = process.env.CAPTCHA_FIELD || "captcha";
const TTL_MS = 10 * 60 * 1000;
const MAX_SESSIONS = 200;
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36";

// globalThis keeps the maps alive across Next.js dev hot reloads.
const store = (globalThis.__gstStore ??= { sessions: new Map(), hits: new Map(), timer: null });
if (!store.timer) {
  store.timer = setInterval(() => {
    const now = Date.now();
    for (const [id, s] of store.sessions) if (now - s.last > TTL_MS) store.sessions.delete(id);
  }, 60_000);
  store.timer.unref?.();
}

export const reply = (body, status = 200) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });

export const isUuid = (v) =>
  typeof v === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(v);

// 12 calls per minute per signed-in user
export function rateLimit(key) {
  const now = Date.now();
  const recent = (store.hits.get(key) || []).filter((t) => now - t < 60_000);
  if (recent.length >= 12) return false;
  recent.push(now); store.hits.set(key, recent);
  return true;
}

// The verification id (made in the page's useState) is the session key. Each session is bound to the user who created it.
export function getOrCreateSession(id, userId) {
  let s = store.sessions.get(id);
  if (s && s.userId !== userId) return { error: "Invalid verification session.", status: 403 };
  if (!s) {
    if (store.sessions.size >= MAX_SESSIONS) return { error: "Server busy. Try again shortly.", status: 503 };
    const jar = new CookieJar();
    const client = wrapper(axios.create({
      jar, withCredentials: true, timeout: 25000, validateStatus: () => true,
      headers: { "User-Agent": UA, "Accept-Language": "en-US,en;q=0.9" },
    }));
    s = { client, userId, ready: false, last: 0 };
    store.sessions.set(id, s);
  }
  s.last = Date.now();
  return { session: s };
}
export function getSession(id, userId) {
  const s = store.sessions.get(id);
  if (!s || s.userId !== userId) return null;
  s.last = Date.now();
  return s;
}
export function destroySession(id, userId) {
  const s = store.sessions.get(id);
  if (s && (userId === undefined || s.userId === userId)) store.sessions.delete(id);
}

function sniff(buf) {
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
  if (buf[0] === 0xff && buf[1] === 0xd8) return "image/jpeg";
  if (buf.subarray(0, 3).toString() === "GIF") return "image/gif";
  return null;
}
const isJson = (r) => /json/i.test(r.headers["content-type"] || "") && typeof r.data === "object" && r.data !== null;
const portalMsg = (d) => {
  const m = d && typeof d === "object" ? d.message || d.errorMsg || d.error || d.errorCode || "" : "";
  return typeof m === "string" ? m.slice(0, 200) : "";
};

// Loads the search page once (collects cookies), then fetches a captcha through the same jar. Returns a data URL.
export async function fetchCaptcha(s) {
  if (!s.ready) {
    const p = await s.client.get(PAGE_URL, { headers: { Accept: "text/html,*/*" } });
    if (p.status !== 200) throw new Error("page " + p.status);
    s.ready = true;
  }
  const c = await s.client.get(`${CAPTCHA_BASE}?rnd=${Math.random()}`, {
    responseType: "arraybuffer",
    headers: { Accept: "image/avif,image/webp,image/png,image/*,*/*;q=0.8", Referer: PAGE_URL },
  });
  const buf = Buffer.from(c.data), mime = sniff(buf);
  if (c.status !== 200 || !mime) throw new Error("captcha " + c.status);
  return `data:${mime};base64,${buf.toString("base64")}`;
}

export async function fetchTaxpayer(s, gstin, captcha) {
  const d = await s.client.post(DETAILS_URL, { [GSTIN_FIELD]: gstin, [CAPTCHA_FIELD]: captcha }, {
    headers: { "Content-Type": "application/json", Accept: "application/json, text/plain, */*", Origin: ORIGIN, Referer: PAGE_URL },
  });
  const fail = { ok: false, message: portalMsg(d.data) || "The portal did not accept the request (wrong captcha or GSTIN?)." };
  if (d.status !== 200 || !isJson(d) || d.data.errorCode || !d.data.gstin) return fail;
  return { ok: true, data: d.data };
}

export async function fetchGoods(s, gstin) {
  const g = await s.client.get(GOODS_URL, { params: { gstin }, headers: { Accept: "application/json, text/plain, */*", Referer: PAGE_URL } });
  return g.status === 200 && isJson(g) ? g.data : null;
}