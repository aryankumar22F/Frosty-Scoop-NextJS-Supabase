export const SUPABASE_AUTH_COOKIE_OPTIONS = {
  path: "/",
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
};

const PRODUCTION_SITE_ORIGIN = "https://frostyscoop.vercel.app";

export function getAuthRedirectOrigin(currentOrigin: string) {
  return process.env.NODE_ENV === "development"
    ? currentOrigin
    : PRODUCTION_SITE_ORIGIN;
}

export function getAuthCallbackUrl(currentOrigin: string, nextPath: string) {
  const callbackUrl = new URL(
    "/auth/callback",
    getAuthRedirectOrigin(currentOrigin),
  );
  callbackUrl.searchParams.set("next", nextPath);
  return callbackUrl.toString();
}

export function isSupabaseConfigured() {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  );
}

export function isMissingSupabaseSession(
  error: { name?: string } | null | undefined,
) {
  return error?.name === "AuthSessionMissingError";
}
