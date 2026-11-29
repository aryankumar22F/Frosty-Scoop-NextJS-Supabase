import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { getAuthRedirectOrigin } from "@/lib/supabase/config";

function getDestination(request: NextRequest) {
  const origin = getAuthRedirectOrigin(request.nextUrl.origin);
  const requestedPath = request.nextUrl.searchParams.get("next");
  if (!requestedPath?.startsWith("/") || requestedPath.startsWith("//")) {
    return new URL("/account/favourites", origin);
  }

  const destination = new URL(requestedPath, origin);
  return destination.origin === origin
    ? destination
    : new URL("/account/favourites", origin);
}

function redirectWithCookies(
  destination: URL,
  cookiesResponse?: NextResponse,
) {
  const response = NextResponse.redirect(destination);
  if (!cookiesResponse) return response;

  cookiesResponse.cookies.getAll().forEach((cookie) =>
    response.cookies.set(cookie),
  );
  for (const header of ["cache-control", "expires", "pragma"]) {
    const value = cookiesResponse.headers.get(header);
    if (value) response.headers.set(header, value);
  }
  return response;
}

function redirectToLogin(
  request: NextRequest,
  authError: string,
  cookiesResponse?: NextResponse,
) {
  const isRecovery = request.nextUrl.searchParams.get("next") === "/reset-password";
  const destination = new URL(
    isRecovery ? "/forgot-password" : "/login",
    getAuthRedirectOrigin(request.nextUrl.origin),
  );
  destination.searchParams.set(
    isRecovery ? "recovery_error" : "auth_error",
    isRecovery ? "recovery_failed" : authError,
  );
  return redirectWithCookies(destination, cookiesResponse);
}

export async function GET(request: NextRequest) {
  const providerError =
    request.nextUrl.searchParams.get("error") ??
    request.nextUrl.searchParams.get("error_code");
  if (providerError) {
    return redirectToLogin(
      request,
      ["access_denied", "user_cancelled"].includes(providerError)
        ? "oauth_cancelled"
        : "oauth_failed",
    );
  }

  const code = request.nextUrl.searchParams.get("code");
  if (!code) {
    return redirectToLogin(request, "oauth_code_missing");
  }

  let supabaseResponse = NextResponse.next({ request });
  const supabase = await getSupabaseServerClient({
    getAll: () => request.cookies.getAll(),
    setAll(cookiesToSet, headers) {
      cookiesToSet.forEach(({ name, value }) =>
        request.cookies.set(name, value),
      );
      supabaseResponse = NextResponse.next({ request });
      cookiesToSet.forEach(({ name, value, options }) =>
        supabaseResponse.cookies.set(name, value, options),
      );
      Object.entries(headers).forEach(([name, value]) =>
        supabaseResponse.headers.set(name, value),
      );
    },
  });
  if (!supabase) {
    return redirectToLogin(request, "auth_unavailable");
  }

  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) {
    console.error("Could not exchange the OAuth authorization code.", error);
    return redirectToLogin(request, "oauth_failed", supabaseResponse);
  }

  return redirectWithCookies(getDestination(request), supabaseResponse);
}
