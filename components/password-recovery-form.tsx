"use client";

import Link from "next/link";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { getAuthCallbackUrl } from "@/lib/supabase/config";

type RecoveryMode = "request" | "reset";
type RecoveryField = "email" | "password" | "confirmPassword";
type RecoveryErrors = Partial<Record<RecoveryField, string>>;
type AuthErrorDetails = { code?: string | null; status?: number };

function getRecoveryErrorMessage(error: AuthErrorDetails) {
  if (error.status === 429) {
    return "There have been too many attempts. Please wait a moment and try again.";
  }
  if (error.code === "weak_password") {
    return "Choose a stronger password with at least 8 characters, including a letter and a number.";
  }
  return "We couldn’t complete that request. Please try again.";
}

export function PasswordRecoveryForm({
  mode,
  initialError,
}: {
  mode: RecoveryMode;
  initialError?: string;
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState(initialError ?? "");
  const [message, setMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState<RecoveryErrors>({});
  const [busy, setBusy] = useState(false);
  const [checkingSession, setCheckingSession] = useState(mode === "reset");
  const [recoveryReady, setRecoveryReady] = useState(mode === "request");
  const [passwordUpdated, setPasswordUpdated] = useState(false);
  const requestInProgress = useRef(false);

  useEffect(() => {
    if (mode !== "reset") return;

    let active = true;
    async function checkRecoverySession() {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) {
        setError("Password recovery is not available because Supabase is not configured.");
        setCheckingSession(false);
        return;
      }

      try {
        const { data, error: sessionError } = await supabase.auth.getSession();
        if (!active) return;
        if (sessionError) {
          console.error("Could not verify the password recovery session.", sessionError);
          setError("This recovery session could not be verified. Request a new reset link.");
        } else if (!data.session) {
          setError("This password reset link is invalid or expired. Request a new link.");
        } else {
          setRecoveryReady(true);
        }
      } catch (sessionError) {
        console.error("Could not check the password recovery session.", sessionError);
        if (active) {
          setError("This recovery session could not be verified. Request a new reset link.");
        }
      } finally {
        if (active) setCheckingSession(false);
      }
    }

    void checkRecoverySession();
    return () => {
      active = false;
    };
  }, [mode]);

  function clearFieldError(field: RecoveryField) {
    setFieldErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
  }

  async function requestReset(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (requestInProgress.current) return;
    setError("");
    setMessage("");
    setFieldErrors({});

    const formData = new FormData(event.currentTarget);
    const normalizedEmail = String(formData.get("email") ?? "").trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setFieldErrors({ email: "Enter a valid email address." });
      return;
    }

    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setError("Supabase isn’t configured. Add the project URL and anon key, then try again.");
      return;
    }

    requestInProgress.current = true;
    setBusy(true);
    try {
      const { error: requestError } = await supabase.auth.resetPasswordForEmail(
        normalizedEmail,
        {
          redirectTo: getAuthCallbackUrl(
            window.location.origin,
            "/reset-password",
          ),
        },
      );
      if (requestError) {
        setError(getRecoveryErrorMessage(requestError));
        return;
      }
      setEmail(normalizedEmail);
      setMessage("If an account exists for that email, a reset link is on its way. Check your inbox and spam folder.");
    } catch (requestError) {
      console.error("Could not request a password reset.", requestError);
      setError("We couldn’t send the reset link. Check your connection and try again.");
    } finally {
      requestInProgress.current = false;
      setBusy(false);
    }
  }

  async function updatePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (requestInProgress.current) return;
    setError("");
    setMessage("");
    setFieldErrors({});

    const errors: RecoveryErrors = {};
    if (password.length < 8 || password.length > 72) {
      errors.password = "Use a password between 8 and 72 characters.";
    } else if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
      errors.password = "Include at least one letter and one number.";
    }
    if (confirmPassword !== password) {
      errors.confirmPassword = "Your passwords do not match.";
    }
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setError("Supabase isn’t configured. Add the project URL and anon key, then try again.");
      return;
    }

    requestInProgress.current = true;
    setBusy(true);
    try {
      const { error: updateError } = await supabase.auth.updateUser({ password });
      if (updateError) {
        setError(getRecoveryErrorMessage(updateError));
        return;
      }
      setPasswordUpdated(true);
      setMessage("Your password has been updated.");
    } catch (updateError) {
      console.error("Could not update the password.", updateError);
      setError("We couldn’t update your password. Request a new reset link and try again.");
    } finally {
      requestInProgress.current = false;
      setBusy(false);
    }
  }

  return (
    <section className="account-page auth-recovery-page">
      <div className="section-wrap">
        <div className="auth-recovery-card">
          <div className="auth-intro">
            <span className="section-kicker">
              {mode === "request" ? "Account help" : "Choose a new password"}
            </span>
            <h1>{mode === "request" ? "Reset your password." : "Make it a good one."}</h1>
            <p>
              {mode === "request"
                ? "We’ll email you a secure link to choose a new password."
                : "Use at least 8 characters, including a letter and a number."}
            </p>
          </div>

          {error && <p className="error-message" role="alert">{error}</p>}
          {message && <p className="success-message" role="status">{message}</p>}

          {mode === "request" && !message && (
            <form className="form-stack auth-form" onSubmit={requestReset} noValidate>
              <label className="form-label">
                Email address
                <input
                  className="form-input"
                  name="email"
                  type="email"
                  autoComplete="email"
                  maxLength={254}
                  required
                  value={email}
                  aria-invalid={Boolean(fieldErrors.email)}
                  aria-describedby={fieldErrors.email ? "recovery-email-error" : undefined}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    clearFieldError("email");
                  }}
                />
                {fieldErrors.email && (
                  <span className="field-error" id="recovery-email-error">{fieldErrors.email}</span>
                )}
              </label>
              <button className="button-primary form-submit" type="submit" disabled={busy}>
                {busy ? "Sending link…" : "Send reset link"}
              </button>
            </form>
          )}

          {mode === "reset" && checkingSession && (
            <p className="loading-state">Checking your secure reset link…</p>
          )}

          {mode === "reset" && error && (
            <p className="auth-switch">
              <Link href="/forgot-password">Request a new reset link</Link>
            </p>
          )}

          {mode === "reset" && recoveryReady && !passwordUpdated && (
            <form className="form-stack auth-form" onSubmit={updatePassword} noValidate>
              <label className="form-label">
                New password
                <input
                  className="form-input"
                  name="password"
                  type="password"
                  autoComplete="new-password"
                  minLength={8}
                  maxLength={72}
                  required
                  value={password}
                  aria-invalid={Boolean(fieldErrors.password)}
                  aria-describedby={fieldErrors.password ? "recovery-password-error" : undefined}
                  onChange={(event) => {
                    setPassword(event.target.value);
                    clearFieldError("password");
                  }}
                />
                {fieldErrors.password && (
                  <span className="field-error" id="recovery-password-error">{fieldErrors.password}</span>
                )}
              </label>
              <label className="form-label">
                Confirm new password
                <input
                  className="form-input"
                  name="confirmPassword"
                  type="password"
                  autoComplete="new-password"
                  maxLength={72}
                  required
                  value={confirmPassword}
                  aria-invalid={Boolean(fieldErrors.confirmPassword)}
                  aria-describedby={fieldErrors.confirmPassword ? "recovery-confirm-error" : undefined}
                  onChange={(event) => {
                    setConfirmPassword(event.target.value);
                    clearFieldError("confirmPassword");
                  }}
                />
                {fieldErrors.confirmPassword && (
                  <span className="field-error" id="recovery-confirm-error">{fieldErrors.confirmPassword}</span>
                )}
              </label>
              <button className="button-primary form-submit" type="submit" disabled={busy}>
                {busy ? "Updating password…" : "Update password"}
              </button>
            </form>
          )}

          {passwordUpdated && (
            <Link className="button-primary auth-recovery-continue" href="/account/favourites">
              Continue to your account
            </Link>
          )}

          <p className="auth-switch">
            <Link href="/login">Back to sign in</Link>
          </p>
        </div>
      </div>
    </section>
  );
}
