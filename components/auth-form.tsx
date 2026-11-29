"use client";

import Link from "next/link";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { getAuthCallbackUrl } from "@/lib/supabase/config";

type FieldName = "name" | "email" | "password" | "confirmPassword" | "terms";
type FieldErrors = Partial<Record<FieldName, string>>;
type AuthErrorDetails = { code?: string | null; status?: number };

function getOAuthErrorMessage(authError?: string) {
  if (!authError) return "";
  if (authError === "oauth_cancelled") {
    return "Google sign-in was cancelled. You can try again.";
  }
  if (authError === "auth_unavailable") {
    return "Sign-in is temporarily unavailable. Please try again later.";
  }
  return "Google couldn’t complete the verification. Try another option on Google’s sign-in page, or use email and password instead.";
}

function getAuthErrorMessage(
  error: AuthErrorDetails,
  isRegister: boolean,
) {
  if (error.status === 429) {
    return "There have been too many attempts. Please wait a moment and try again.";
  }
  if (error.code === "weak_password") {
    return "Choose a stronger password with at least 8 characters, including a letter and a number.";
  }
  if (error.code === "email_not_confirmed") {
    return "Please confirm your email address before signing in.";
  }
  return isRegister
    ? "We couldn’t create your account. Check your details or try signing in if you already have an account."
    : "Your email or password could not be verified. Please check them and try again.";
}

function getAuthReturnPath() {
  const requestedPath = new URLSearchParams(window.location.search).get("next");
  if (!requestedPath?.startsWith("/") || requestedPath.startsWith("//")) {
    return "/account/favourites";
  }

  const destination = new URL(requestedPath, window.location.origin);
  if (destination.origin !== window.location.origin) return "/account/favourites";
  return `${destination.pathname}${destination.search}${destination.hash}`;
}

function GoogleMark() {
  return (
    <svg className="google-mark" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z" transform="translate(0 5)" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94a11.05 11.05 0 0 1-4.8 7.24l7.73 5.99c4.51-4.17 7.11-10.31 7.11-17.7Z" transform="translate(0 0)" />
      <path fill="#FBBC05" d="M10.54 28.59a14.4 14.4 0 0 1 0-9.18l-7.98-6.19a23.95 23.95 0 0 0 0 21.56l7.98-6.19Z" transform="translate(0 5)" />
      <path fill="#34A853" d="M24 48c6.47 0 11.91-2.13 15.87-5.76l-7.73-5.99c-2.14 1.43-4.88 2.28-8.14 2.28-6.26 0-11.57-4.22-13.46-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z" transform="translate(0 -5)" />
    </svg>
  );
}

export function AuthForm({
  mode,
  oauthError,
}: {
  mode: "login" | "register";
  oauthError?: string;
}) {
  const router = useRouter();
  const oauthRequestInProgress = useRef(false);
  const [error, setError] = useState(() => getOAuthErrorMessage(oauthError));
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState<"email" | "google" | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const isRegister = mode === "register";
  const passwordChecks = [
    password.length >= 8,
    /[A-Za-z]/.test(password),
    /\d/.test(password),
  ];
  const passwordStrength = passwordChecks.filter(Boolean).length;
  const strengthLabels = ["Too short", "Getting there", "Good", "Strong"];

  useEffect(() => {
    function restoreOAuthButton() {
      oauthRequestInProgress.current = false;
      setBusy((current) => (current === "google" ? null : current));
    }

    window.addEventListener("pageshow", restoreOAuthButton);
    return () => window.removeEventListener("pageshow", restoreOAuthButton);
  }, []);

  function setFieldError(field: FieldName, value: string) {
    setFieldErrors((current) => ({ ...current, [field]: value }));
  }

  function clearFieldError(field: FieldName) {
    setFieldErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");
    setFieldErrors({});

    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("name") ?? "").trim();
    const email = String(formData.get("email") ?? "").trim().toLowerCase();
    const errors: FieldErrors = {};

    if (isRegister && name.length < 2) {
      errors.name = "Enter your name (at least 2 characters).";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.email = "Enter a valid email address.";
    }
    if (!isRegister && !password) {
      errors.password = "Enter your password.";
    } else if (isRegister && (password.length < 8 || password.length > 72)) {
      errors.password = "Use a password between 8 and 72 characters.";
    } else if (isRegister && (!/[A-Za-z]/.test(password) || !/\d/.test(password))) {
      errors.password = "Include at least one letter and one number.";
    }
    if (isRegister && confirmPassword !== password) {
      errors.confirmPassword = "Your passwords do not match.";
    }
    if (isRegister && !termsAccepted) {
      errors.terms = "Please acknowledge the Terms and Privacy Policy to continue.";
    }
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setError("Please review the highlighted fields.");
      return;
    }

    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setError("Supabase isn’t configured yet. Add the project URL and anon key to your environment, then try again.");
      return;
    }

    setBusy("email");
    try {
      const result = isRegister
        ? await supabase.auth.signUp({
            email,
            password,
            options: {
              data: { display_name: name },
              emailRedirectTo: getAuthCallbackUrl(
                window.location.origin,
                getAuthReturnPath(),
              ),
            },
          })
        : await supabase.auth.signInWithPassword({ email, password });

      if (result.error) {
        setError(getAuthErrorMessage(result.error, isRegister));
        return;
      }

      if (isRegister && !result.data.session) {
        setMessage("Your account request is ready. Check your email for a confirmation link before signing in.");
        return;
      }

      if (isRegister) {
        setMessage("Your account is ready. Welcome to Frosty Scoop!");
        const returnPath = getAuthReturnPath();
        window.setTimeout(() => {
          router.push(returnPath);
          router.refresh();
        }, 700);
        return;
      }

      router.push(getAuthReturnPath());
      router.refresh();
    } catch (requestError) {
      console.error("Authentication request failed.", requestError);
      setError("We couldn’t complete sign-in. Please check your connection and try again.");
    } finally {
      setBusy(null);
    }
  }

  async function signInWithGoogle() {
    if (oauthRequestInProgress.current) return;
    setError("");
    setMessage("");
    if (isRegister && !termsAccepted) {
      setFieldError("terms", "Please acknowledge the Terms and Privacy Policy to continue.");
      setError("Please review the highlighted fields.");
      return;
    }

    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setError("Supabase isn’t configured yet. Add the project URL and anon key to your environment, then try again.");
      return;
    }

    oauthRequestInProgress.current = true;
    setBusy("google");
    let redirectStarted = false;
    try {
      const { error: oauthError } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: getAuthCallbackUrl(
            window.location.origin,
            getAuthReturnPath(),
          ),
        },
      });

      if (oauthError) {
        console.error("Google OAuth could not be started.", oauthError);
        setError("Google sign-in couldn’t be started. Please try again.");
      } else {
        redirectStarted = true;
      }
    } catch (oauthError) {
      console.error("Google OAuth request failed.", oauthError);
      setError("Google sign-in couldn’t be started. Please try again.");
    } finally {
      if (!redirectStarted) {
        oauthRequestInProgress.current = false;
        setBusy(null);
      }
    }
  }

  return (
    <div className="auth-page">
      <section className="auth-image" aria-label="Frosty Scoop, a little scoop of happy">
        <div className="auth-image-content">
          <Link className="brand auth-brand" href="/" aria-label="Frosty Scoop home">
            <span className="brand-mark" aria-hidden="true">✳</span>
            <span>frosty<span className="brand-serif">scoop</span></span>
          </Link>
          <div className="auth-image-copy">
            <span className="auth-image-kicker">A parlour for happy moments</span>
            <h2>A little scoop<br />of <em>happy.</em></h2>
            <p>Save the flavours you love and make every visit a little sweeter.</p>
          </div>
          <span className="auth-image-note">Made with a little extra joy</span>
        </div>
      </section>

      <section className="auth-content">
        <div className="auth-card">
          <div className="auth-intro">
            <span className="section-kicker">{isRegister ? "Join the scoop club" : "Welcome back"}</span>
            <h1>{isRegister ? "Your happy place awaits." : "Good to see you."}</h1>
            <p>
              {isRegister
                ? "Create an account to keep your favourite flavours close."
                : "Sign in to revisit your saved flavours and orders."}
            </p>
          </div>

          {error && <p className="error-message" role="alert">{error}</p>}
          {message && <p className="success-message" role="status">{message}</p>}

          {isRegister && (
            <div className="auth-terms-wrap">
              <label className="auth-terms">
                <input
                  type="checkbox"
                  name="terms"
                  checked={termsAccepted}
                  aria-invalid={Boolean(fieldErrors.terms)}
                  aria-describedby={fieldErrors.terms ? "terms-error" : undefined}
                  onChange={(event) => {
                    setTermsAccepted(event.target.checked);
                    clearFieldError("terms");
                  }}
                />
                <span>I agree to Frosty Scoop&apos;s Terms and Privacy Policy.</span>
              </label>
              {fieldErrors.terms && <span className="field-error" id="terms-error">{fieldErrors.terms}</span>}
            </div>
          )}

          <button
            className="google-auth-button"
            type="button"
            onClick={signInWithGoogle}
            disabled={busy !== null}
          >
            <GoogleMark />
            {busy === "google" ? "Connecting to Google…" : "Continue with Google"}
          </button>

          {!isRegister && (
            <p className="auth-email-alternative">
              <Link href="#email-login">Try email and password instead</Link>
            </p>
          )}

          <div className="auth-divider"><span>or continue with email</span></div>

          <form id="email-login" className="form-stack auth-form" onSubmit={submit} noValidate>
            {isRegister && (
              <label className="form-label">
                Full name
                <input
                  className="form-input"
                  name="name"
                  autoComplete="name"
                  minLength={2}
                  maxLength={100}
                  required
                  aria-invalid={Boolean(fieldErrors.name)}
                  aria-describedby={fieldErrors.name ? "name-error" : undefined}
                  onChange={() => clearFieldError("name")}
                />
                {fieldErrors.name && <span className="field-error" id="name-error">{fieldErrors.name}</span>}
              </label>
            )}

            <label className="form-label">
              Email address
              <input
                className="form-input"
                name="email"
                type="email"
                autoComplete="email"
                maxLength={254}
                required
                aria-invalid={Boolean(fieldErrors.email)}
                aria-describedby={fieldErrors.email ? "email-error" : undefined}
                onChange={() => clearFieldError("email")}
              />
              {fieldErrors.email && <span className="field-error" id="email-error">{fieldErrors.email}</span>}
            </label>

            <label className="form-label">
              Password
              <span className="auth-input-wrap">
                <input
                  className="form-input"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete={isRegister ? "new-password" : "current-password"}
                  maxLength={72}
                  required
                  value={password}
                  aria-invalid={Boolean(fieldErrors.password)}
                  aria-describedby={[
                    isRegister ? "password-hint" : "",
                    fieldErrors.password ? "password-error" : "",
                  ].filter(Boolean).join(" ") || undefined}
                  onChange={(event) => {
                    setPassword(event.target.value);
                    clearFieldError("password");
                  }}
                />
                <button
                  className="password-toggle"
                  type="button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </span>
              {isRegister && (
                <>
                  <span className="form-help" id="password-hint">
                    Use 8–72 characters, including at least one letter and one number.
                  </span>
                  {password.length > 0 && (
                    <span className="password-strength" aria-live="polite">
                      <span className="password-strength-bars" aria-hidden="true">
                        {[1, 2, 3].map((level) => (
                          <span
                            key={level}
                            className={passwordStrength >= level ? `strength-level strength-${passwordStrength}` : ""}
                          />
                        ))}
                      </span>
                      Password strength: {strengthLabels[passwordStrength]}
                    </span>
                  )}
                </>
              )}
              {fieldErrors.password && <span className="field-error" id="password-error">{fieldErrors.password}</span>}
            </label>

            {isRegister && (
              <>
                <label className="form-label">
                  Confirm password
                  <span className="auth-input-wrap">
                    <input
                      className="form-input"
                      name="confirmPassword"
                      type={showConfirmPassword ? "text" : "password"}
                      autoComplete="new-password"
                      maxLength={72}
                      required
                      value={confirmPassword}
                      aria-invalid={Boolean(fieldErrors.confirmPassword)}
                      aria-describedby={fieldErrors.confirmPassword ? "confirm-password-error" : undefined}
                      onChange={(event) => {
                        setConfirmPassword(event.target.value);
                        clearFieldError("confirmPassword");
                      }}
                    />
                    <button
                      className="password-toggle"
                      type="button"
                      onClick={() => setShowConfirmPassword((visible) => !visible)}
                      aria-label={showConfirmPassword ? "Hide confirmation password" : "Show confirmation password"}
                      aria-pressed={showConfirmPassword}
                    >
                      {showConfirmPassword ? "Hide" : "Show"}
                    </button>
                  </span>
                  {fieldErrors.confirmPassword && (
                    <span className="field-error" id="confirm-password-error">{fieldErrors.confirmPassword}</span>
                  )}
                </label>

              </>
            )}

            {!isRegister && (
              <Link className="auth-recovery-link" href="/forgot-password">
                Forgot password?
              </Link>
            )}

            <button className="button-primary form-submit" type="submit" disabled={busy !== null}>
              {busy === "email"
                ? "One moment…"
                : isRegister
                  ? "Create my account"
                  : "Sign in"}
            </button>
          </form>

          <p className="auth-switch">
            {isRegister ? "Already have an account? " : "New to Frosty Scoop? "}
            <Link href={isRegister ? "/login" : "/register"}>
              {isRegister ? "Sign in" : "Create an account"}
            </Link>
          </p>
        </div>
      </section>
    </div>
  );
}
