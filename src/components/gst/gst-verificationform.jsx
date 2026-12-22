
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { validateGstin } from "@/lib/gst/validate";

async function api(url, body) {
    const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw Object.assign(new Error(j.error || "Request failed"), { needCaptcha: !!j.needCaptcha });
    return j;
}
const endSession = (id) => {
    if (id) navigator.sendBeacon("/api/gst/end", new Blob([JSON.stringify({ verificationId: id })], { type: "application/json" }));
};
const humanize = (k) => k.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/[_-]+/g, " ").replace(/^./, (c) => c.toUpperCase());
const isPrim = (v) => v === null || typeof v !== "object";

function formatApiError(data, fallback) {
    if (!data || typeof data !== "object") return fallback;
    const parts = [data.message, data.error].filter((v) => typeof v === "string" && v.trim());
    let msg = parts[0] || fallback;
    if (parts[1] && !msg.includes(parts[1])) msg = `${msg} (${parts[1]})`;
    if (typeof data.details === "string" && data.details.trim()) {
        msg = `${msg}: ${data.details.trim()}`;
    } else if (Array.isArray(data.errors) && data.errors.length) {
        const list = data.errors.map((e) => (typeof e === "string" ? e : e?.message)).filter(Boolean);
        if (list.length) msg = `${msg}: ${list.join(", ")}`;
    }
    return msg;
}

// React escapes all text, so portal data can never inject HTML.
function Value({ v }) {
    if (v === null || v === undefined || v === "") return <span className="text-slate-400">—</span>;
    if (Array.isArray(v)) {
        if (!v.length) return <span className="text-slate-400">—</span>;
        if (v.every(isPrim)) return <ul className="list-disc space-y-1 pl-4 text-slate-700">{v.map((x, i) => <li key={i}>{String(x)}</li>)}</ul>;
        return <div className="space-y-3">{v.map((x, i) => <div key={i} className="rounded-lg border border-slate-200 bg-slate-50/70 p-3"><Value v={x} /></div>)}</div>;
    }
    if (typeof v === "object") return <KV obj={v} />;
    return <span className="text-slate-800">{String(v)}</span>;
}
function KV({ obj }) {
    return (
        <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
                <tbody className="divide-y divide-slate-100">
                    {Object.keys(obj).map((k) => (
                        <tr key={k} className="align-top">
                            <th className="w-1/3 py-2.5 pr-4 text-xs font-semibold uppercase tracking-wide text-slate-500">{humanize(k)}</th>
                            <td className="py-2.5 text-sm text-slate-900"><Value v={obj[k]} /></td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

export default function GstVerificationForm() {
    const router = useRouter();
    const [verificationId, setVerificationId] = useState(null); // random id for this verification, lives only in page state
    const idRef = useRef(null);
    const [gstin, setGstin] = useState("");
    const [captcha, setCaptcha] = useState("");
    const [captchaImg, setCaptchaImg] = useState(null);
    const [captchaLoading, setCaptchaLoading] = useState(false);
    const [error, setError] = useState("");
    const [confirmError, setConfirmError] = useState("");
    const [busy, setBusy] = useState(false);
    const [result, setResult] = useState(null);

    console.log(result)

    const [registering, setRegistering] = useState(false);
    const [registrationResult, setRegistrationResult] = useState(null);
    // console.log(result.verificationRecordId)
    console.log(verificationId)
    function newVerification() {
        const id = crypto.randomUUID();
        idRef.current = id;
        setVerificationId(id);
        return id;
    }

    function handleBack() {
        if (typeof window !== "undefined" && window.history.length > 1) {
            router.back();
        } else {
            router.push("/dashboard");
        }
    }

    const handleConfirmRegistration = async () => {
        const recordId = result?.verificationRecordId;
        if (!verificationId || !recordId) {
            setConfirmError("GST verification record is missing. Please verify GSTIN again.");
            return;
        }

        try {
            setRegistering(true);
            setConfirmError("");
            setRegistrationResult(null);

            const response = await fetch("/api/companies", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    verificationId: recordId,
                    confirmed: true,
                }),
            });

            const data = await response.json().catch(() => ({}));

            if (!response.ok || data.success === false) {
                throw new Error(
                    formatApiError(data, `Company registration failed (HTTP ${response.status}).`)
                );
            }

            setRegistrationResult(data);
        } catch (err) {
            setConfirmError(err?.message || "Company registration failed.");
        } finally {
            setRegistering(false);
        }
    };

    async function loadCaptcha(id) {
        setCaptchaImg(null); setCaptcha(""); setCaptchaLoading(true);
        try {
            const j = await api("/api/gst/captcha", { verificationId: id });
            if (idRef.current === id) setCaptchaImg(j.image);       // data URL, nothing saved to disk
        } catch (e) {
            setError(e.message);
        } finally {
            setCaptchaLoading(false);
        }
    }

    useEffect(() => {
        loadCaptcha(newVerification());
        const onHide = () => endSession(idRef.current);
        window.addEventListener("pagehide", onHide);
        return () => { window.removeEventListener("pagehide", onHide); endSession(idRef.current); };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    async function onSubmit(e) {
        e.preventDefault();
        setError("");
        setConfirmError("");
        const v = validateGstin(gstin);
        if (!v.ok) return setError(v.error);
        if (!captcha.trim()) return setError("Enter the captcha shown in the image.");
        setBusy(true);
        try {
            const j = await api("/api/gst/search", { verificationId, gstin: v.gstin, captcha: captcha.trim() });
            setResult(j);
            setRegistrationResult(null);
            loadCaptcha(newVerification());                        // server destroyed that session; start a new verification
        } catch (err) {
            setError(err.message);
            if (err.needCaptcha) loadCaptcha(idRef.current);
        } finally {
            setBusy(false);
        }
    }

    return (
        <div className="min-h-screen bg-slate-50/70 text-slate-900">
            <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
                <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-0.5 text-xs font-semibold text-indigo-700">
                            <span className="h-1.5 w-1.5 rounded-full bg-indigo-600" />
                            GST-Enabled Onboarding
                        </span>
                        <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
                            GST Verification
                        </h1>
                        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
                            Verify a GSTIN against the public GST portal.
                        </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-2.5">
                        <button
                            type="button"
                            onClick={handleBack}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
                        >
                            <span aria-hidden="true">←</span>
                            Back
                        </button>
                        <Link
                            href="/"
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
                        >
                            Home
                        </Link>
                    </div>
                </div>

                <form
                    className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
                    onSubmit={onSubmit}
                    autoComplete="off"
                >
                    <div>
                        <label htmlFor="gstin" className="block text-sm font-medium text-slate-700">
                            GSTIN
                        </label>
                        <input
                            id="gstin"
                            value={gstin}
                            maxLength={15}
                            placeholder="15-character GSTIN"
                            onChange={(e) => setGstin(e.target.value.toUpperCase())}
                            required
                            className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 font-mono text-sm uppercase tracking-wider text-slate-900 placeholder-slate-400 shadow-sm transition focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                        />
                    </div>

                    <div>
                        <label htmlFor="captcha" className="block text-sm font-medium text-slate-700">
                            Captcha
                        </label>
                        <div className="mt-1.5 flex flex-wrap items-center gap-3">
                            <div className="flex h-14 min-w-[180px] items-center justify-center overflow-hidden rounded-lg border border-slate-300 bg-slate-50 px-3 text-xs font-medium text-slate-500">
                                {captchaImg ? (
                                    <img src={captchaImg} alt="Captcha" className="h-full object-contain" />
                                ) : (
                                    <span>{captchaLoading ? "Loading…" : "Not loaded"}</span>
                                )}
                            </div>
                            <button
                                type="button"
                                className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
                                disabled={captchaLoading}
                                onClick={() => { setError(""); loadCaptcha(idRef.current); }}
                            >
                                ↻ Refresh
                            </button>
                        </div>
                        <input
                            id="captcha"
                            value={captcha}
                            maxLength={12}
                            placeholder="Type the characters you see"
                            onChange={(e) => setCaptcha(e.target.value)}
                            required
                            className="mt-3 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 shadow-sm transition focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                        />
                    </div>

                    <div className="flex flex-wrap items-center gap-3 pt-1">
                        <button
                            type="submit"
                            className="inline-flex w-full items-center justify-center rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                            disabled={busy || !captchaImg}
                        >
                            {busy ? "Verifying…" : "Verify"}
                        </button>
                    
                    </div>

                    {error && (
                        <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700" role="alert">
                            {error}
                        </p>
                    )}
                </form>

                {result && (
                    <section className="mt-8 space-y-5">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <h2 className="text-xl font-bold tracking-tight text-slate-900">Results</h2>
                                <p className="mt-1 text-xs font-medium text-emerald-700">
                                    Verification saved (record {result.verificationRecordId}).
                                </p>
                            </div>
                            <button
                                type="button"
                                className="rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
                                onClick={() => { setResult(null); setConfirmError(""); }}
                            >
                                Clear
                            </button>
                        </div>

                        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                            <h3 className="mb-4 text-base font-semibold text-slate-900">Taxpayer details</h3>
                            <Value v={result.details} />
                        </div>

                        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                            <h3 className="mb-4 text-base font-semibold text-slate-900">Goods and services</h3>
                            {result.goods ? (
                                <Value v={result.goods} />
                            ) : (
                                <p className="text-sm text-slate-400">No data returned.</p>
                            )}
                        </div>
                    </section>
                )}

                {verificationId && !registrationResult && (
                    <div className="mt-6 space-y-3">
                        <button
                            type="button"
                            onClick={handleConfirmRegistration}
                            disabled={registering || !result?.verificationRecordId}
                            className="inline-flex w-full items-center justify-center rounded-lg bg-emerald-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                        >
                            {registering
                                ? "Registering Company..."
                                : "Confirm & Register Company"}
                        </button>

                        {confirmError && (
                            <div
                                role="alert"
                                className="flex items-start justify-between gap-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3.5 text-sm text-red-800"
                            >
                                <div>
                                    <p className="font-semibold text-red-900">Registration failed</p>
                                    <p className="mt-0.5 text-red-700">{confirmError}</p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setConfirmError("")}
                                    className="shrink-0 text-xs font-semibold text-red-700 underline hover:text-red-900"
                                >
                                    Dismiss
                                </button>
                            </div>
                        )}
                    </div>
                )}
                {registrationResult && (
                    <div className="mx-auto mt-8 rounded-2xl border border-emerald-200 bg-white p-6 shadow-sm sm:p-8">
                        <div className="mb-4 flex items-center gap-2.5">
                            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                                </svg>
                            </span>
                            <h2 className="text-2xl font-bold tracking-tight text-emerald-700">
                                Company Registered Successfully!
                            </h2>
                        </div>

                        <p className="mb-6 text-sm text-slate-600">
                            Your company has been registered and your admin membership
                            has been created.
                        </p>

                        <div className="mb-6 rounded-xl border border-slate-200 bg-slate-50/70 p-5">
                            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-slate-500">
                                Company Details
                            </h3>

                            <div className="space-y-3 text-sm">
                                <p className="text-slate-700">
                                    <strong className="text-slate-900">Company Name:</strong>{" "}
                                    {registrationResult.company?.legalName}
                                </p>

                                <p className="text-slate-700">
                                    <strong className="text-slate-900">GSTIN:</strong>{" "}
                                    <span className="font-mono font-medium text-indigo-700">
                                        {registrationResult.company?.gstin}
                                    </span>
                                </p>

                                <p className="text-slate-700">
                                    <strong className="text-slate-900">Company ID:</strong>{" "}
                                    <span className="font-mono text-xs text-slate-800">
                                        {registrationResult.company?.id}
                                    </span>
                                </p>

                                <p className="text-slate-700">
                                    <strong className="text-slate-900">Membership ID:</strong>{" "}
                                    <span className="font-mono text-xs text-slate-800">
                                        {registrationResult.membershipId}
                                    </span>
                                </p>

                                <p className="text-slate-700">
                                    <strong className="text-slate-900">Role:</strong>{" "}
                                    <span className="inline-block rounded-full border border-indigo-200 bg-indigo-50 px-3 py-0.5 text-xs font-semibold text-indigo-700">
                                        Admin
                                    </span>
                                </p>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={() => {
                                window.location.href = "/dashboard";
                            }}
                            className="w-full rounded-lg bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                        >
                            Go to Dashboard
                        </button>
                    </div>
                )}
            </main>
        </div>
    );
}