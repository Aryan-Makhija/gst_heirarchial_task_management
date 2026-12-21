"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import styles from "./GSTVerificationForm.module.css";

export default function GSTVerificationForm() {
  const router = useRouter();

  const [gstin, setGstin] = useState("");
  const [captcha, setCaptcha] = useState("");

  const [challengeId, setChallengeId] = useState("");
  const [captchaImage, setCaptchaImage] = useState("");

  const [taxpayer, setTaxpayer] = useState(null);
  const [verificationId, setVerificationId] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Request CAPTCHA
  async function handleGetCaptcha() {
    setError("");
    setSuccess("");
    setTaxpayer(null);
    setVerificationId("");
    setCaptcha("");
    setCaptchaImage("");
    setChallengeId("");

    if (!/^[0-9A-Z]{15}$/.test(gstin.trim().toUpperCase())) {
      setError("Please enter a valid 15-character GSTIN.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/gst/captcha", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          gstin: gstin.trim().toUpperCase(),
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to fetch CAPTCHA.");
      }

      setChallengeId(result.challengeId);
      setCaptchaImage(result.captchaImage);
      setSuccess("CAPTCHA loaded successfully.");
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  // Refresh CAPTCHA
  async function handleRefreshCaptcha() {
    setError("");
    setCaptcha("");
    setCaptchaImage("");

    setLoading(true);

    try {
      const response = await fetch("/api/gst/refresh", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          challengeId,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to refresh CAPTCHA.");
      }

      setChallengeId(result.challengeId);
      setCaptchaImage(result.captchaImage);
    } catch (err) {
      setError(err.message || "Unable to refresh CAPTCHA.");
    } finally {
      setLoading(false);
    }
  }

  // Verify GSTIN and CAPTCHA
  async function handleVerifyGSTIN(event) {
    event.preventDefault();

    setError("");
    setSuccess("");
    setTaxpayer(null);
    setVerificationId("");

    if (!challengeId || !captcha.trim()) {
      setError("Please enter the CAPTCHA.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/gst/verify", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          gstin: gstin.trim().toUpperCase(),
          captcha: captcha.trim(),
          challengeId,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "GST verification failed.");
      }

      setTaxpayer(result.taxpayer);
      setVerificationId(result.verificationId);
      setSuccess("GSTIN verified successfully.");
      setCaptcha("");
      setCaptchaImage("");
      setChallengeId("");
    } catch (err) {
      setError(err.message || "GST verification failed.");
    } finally {
      setLoading(false);
    }
  }

  // Confirm taxpayer details and register company
  async function handleConfirmRegistration() {
    if (!verificationId || !taxpayer) {
      setError("Please verify your GSTIN first.");
      return;
    }

    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const response = await fetch("/api/companies", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          verificationId,
          confirmed: true,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Company registration failed."
        );
      }

      setSuccess("Company registered successfully.");

      router.replace("/dashboard");
      router.refresh();
    } catch (err) {
      setError(err.message || "Company registration failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className={styles.container}>
      <section className={styles.card}>
        <div className={styles.header}>
          <h1>Create your company</h1>
          <p>
            Verify your GSTIN to retrieve your registered taxpayer
            information and create your company workspace.
          </p>
        </div>

        {error && <div className={styles.error}>{error}</div>}

        {success && <div className={styles.success}>{success}</div>}

        {!taxpayer && (
          <form onSubmit={handleVerifyGSTIN}>
            <div className={styles.field}>
              <label htmlFor="gstin">GSTIN</label>

              <input
                id="gstin"
                type="text"
                placeholder="Enter your 15-character GSTIN"
                value={gstin}
                onChange={(event) => {
                  setGstin(event.target.value.toUpperCase());
                  setCaptchaImage("");
                  setChallengeId("");
                  setCaptcha("");
                }}
                maxLength={15}
                disabled={loading}
                required
              />
            </div>

            {!captchaImage ? (
              <button
                type="button"
                className={styles.primaryButton}
                onClick={handleGetCaptcha}
                disabled={loading}
              >
                {loading ? "Loading..." : "Get CAPTCHA"}
              </button>
            ) : (
              <>
                <div className={styles.captchaSection}>
                  <label>Enter the CAPTCHA shown below</label>

                  <div className={styles.captchaImage}>
                    <img
                      src={captchaImage}
                      alt="GST portal CAPTCHA"
                    />

                    <button
                      type="button"
                      onClick={handleRefreshCaptcha}
                      disabled={loading}
                    >
                      Refresh CAPTCHA
                    </button>
                  </div>

                  <input
                    type="text"
                    placeholder="Enter CAPTCHA"
                    value={captcha}
                    onChange={(event) =>
                      setCaptcha(event.target.value)
                    }
                    required
                    disabled={loading}
                  />
                </div>

                <button
                  type="submit"
                  className={styles.primaryButton}
                  disabled={loading}
                >
                  {loading ? "Verifying..." : "Verify GSTIN"}
                </button>
              </>
            )}
          </form>
        )}

        {taxpayer && (
          <div className={styles.reviewSection}>
            <div className={styles.verifiedHeading}>
              <h2>Taxpayer details</h2>
              <span>Verified</span>
            </div>

            <p className={styles.reviewDescription}>
              Review the details retrieved from the GST verification
              service before registering your company.
            </p>

            <div className={styles.details}>
              <Detail label="GSTIN" value={taxpayer.gstin} />

              <Detail
                label="Legal name"
                value={taxpayer.legalName}
              />

              <Detail
                label="Trade name"
                value={taxpayer.tradeName}
              />

              <Detail
                label="Registration date"
                value={taxpayer.registrationDate}
              />

              <Detail
                label="Registration status"
                value={taxpayer.gstRegistrationStatus}
              />

              <Detail
                label="Constitution"
                value={taxpayer.constitution}
              />

              <div className={styles.detail}>
                <span>Principal place of business</span>
                <pre>
                  {JSON.stringify(
                    taxpayer.principalPlace,
                    null,
                    2
                  )}
                </pre>
              </div>
            </div>

            <div className={styles.actions}>
              <button
                type="button"
                className={styles.secondaryButton}
                onClick={() => {
                  setTaxpayer(null);
                  setVerificationId("");
                  setSuccess("");
                  setError("");
                }}
                disabled={loading}
              >
                Verify another GSTIN
              </button>

              <button
                type="button"
                className={styles.primaryButton}
                onClick={handleConfirmRegistration}
                disabled={loading}
              >
                {loading
                  ? "Registering..."
                  : "Confirm and register company"}
              </button>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}

function Detail({ label, value }) {
  return (
    <div className={styles.detail}>
      <span>{label}</span>
      <strong>{value || "Not provided"}</strong>
    </div>
  );
}