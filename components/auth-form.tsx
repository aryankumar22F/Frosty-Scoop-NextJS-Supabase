"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const isRegister = mode === "register";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setError("Supabase isn’t configured yet. Add the public project URL and anon key to your environment, then try again.");
      return;
    }

    setBusy(true);
    const data = new FormData(event.currentTarget);
    const email = String(data.get("email") ?? "").trim();
    const password = String(data.get("password") ?? "");
    try {
      const result = isRegister
        ? await supabase.auth.signUp({
            email,
            password,
            options: {
              data: { display_name: String(data.get("name") ?? "").trim() },
            },
          })
        : await supabase.auth.signInWithPassword({ email, password });

      if (result.error) {
        setError(result.error.message);
        return;
      }
      if (isRegister && !result.data.session) {
        setMessage("Your sign-up was submitted. Check your email to confirm your account before logging in.");
        return;
      }
      if (isRegister) {
        setMessage("Your account is ready. Welcome to Frosty Scoop!");
      }
      router.push("/account/favourites");
      router.refresh();
    } catch (requestError) {
      console.error("Authentication request failed.", requestError);
      setError("We couldn’t reach the authentication service. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-page">
      <div
        className="auth-image"
        role="img"
        aria-label="Ice cream served in a cone"
        style={{ backgroundImage: 'url("/images/strawberry-cloud.jpg")' }}
      />
      <div className="auth-content">
        <div className="auth-card">
          <div className="auth-intro">
            <span className="section-kicker">{isRegister ? "Join the scoop club" : "Welcome back"}</span>
            <h1>{isRegister ? "Your happy place awaits." : "Good to see you."}</h1>
            <p>
              {isRegister
                ? "Create an account to keep your favourite flavours close."
                : "Log in to revisit your saved flavours and orders."}
            </p>
          </div>
          {error && <p className="error-message" role="alert">{error}</p>}
          {message && <p className="success-message" role="status">{message}</p>}
          <form className="form-stack" onSubmit={submit}>
            {isRegister && (
              <label className="form-label">
                Your name
                <input className="form-input" name="name" autoComplete="name" minLength={2} maxLength={100} required />
              </label>
            )}
            <label className="form-label">
              Email address
              <input className="form-input" name="email" type="email" autoComplete="email" maxLength={254} required />
            </label>
            <label className="form-label">
              Password
              <input
                className="form-input"
                name="password"
                type="password"
                autoComplete={isRegister ? "new-password" : "current-password"}
                minLength={8}
                maxLength={72}
                required
              />
            </label>
            <button className="button-primary form-submit" type="submit" disabled={busy}>
              {busy ? "One moment…" : isRegister ? "Create my account" : "Log in"}
            </button>
          </form>
          <p className="auth-switch">
            {isRegister ? "Already have an account? " : "New to Frosty Scoop? "}
            <Link href={isRegister ? "/login" : "/register"}>
              {isRegister ? "Log in" : "Create an account"}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
