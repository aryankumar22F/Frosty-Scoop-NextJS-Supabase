"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { useStore } from "@/components/store-provider";

const navigation = [
  { href: "/", label: "Home" },
  { href: "/menu", label: "Our menu" },
  { href: "/contact", label: "Visit us" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { cartCount } = useStore();
  const [signedIn, setSignedIn] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [authError, setAuthError] = useState("");

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;

    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setSignedIn(Boolean(session));
    });
    return () => data.subscription.unsubscribe();
  }, []);

  async function signOut() {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setAuthError("Supabase is not configured. You could not be signed out.");
      return;
    }

    setSigningOut(true);
    setAuthError("");
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      router.replace("/login");
      router.refresh();
    } catch (error) {
      console.error("Could not sign out.", error);
      setAuthError("You could not be signed out. Please try again.");
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link className="brand" href="/" aria-label="Frosty Scoop home">
          <span className="brand-mark" aria-hidden="true">✳</span>
          <span>frosty<span className="brand-serif">scoop</span></span>
        </Link>
        <nav className="main-nav" aria-label="Main navigation">
          {navigation.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={pathname === item.href ? "nav-link active" : "nav-link"}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="header-actions">
          {signedIn ? (
            <>
              <Link className="text-link account-link" href="/account/favourites">
                My scoops
              </Link>
              <button
                className="text-link account-link text-link-button"
                type="button"
                onClick={signOut}
                disabled={signingOut}
              >
                {signingOut ? "Signing out…" : "Log out"}
              </button>
            </>
          ) : (
            <Link className="text-link account-link" href="/login">Log in</Link>
          )}
          {authError && <span className="inline-message" role="alert">{authError}</span>}
          <Link className="cart-link" href="/cart" aria-label={`Cart, ${cartCount} items`}>
            <svg className="cart-icon" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 8h16l-1.2 12H5.2L4 8Z" />
              <path d="M9 8V6a3 3 0 0 1 6 0v2" />
            </svg>
            <span className="cart-label">Bag</span>
            <span className="cart-count">{cartCount}</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
