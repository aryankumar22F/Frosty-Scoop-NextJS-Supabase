import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase/server";

function getDestination(request: NextRequest) {
  const origin = request.nextUrl.origin;
  const requestedPath = request.nextUrl.searchParams.get("next");
  if (!requestedPath?.startsWith("/") || requestedPath.startsWith("//")) {
    return new URL("/account/favourites", origin);
  }

  const destination = new URL(requestedPath, origin);
  return destination.origin === origin
    ? destination
    : new URL("/account/favourites", origin);
}

function redirectToLogin(request: NextRequest, authError: string) {
  const loginUrl = new URL("/login", request.nextUrl.origin);
  loginUrl.searchParams.set("auth_error", authError);
  return NextResponse.redirect(loginUrl);
}

export async function GET(request: NextRequest) {
  const providerError = request.nextUrl.searchParams.get("error");
  if (providerError) {
    return redirectToLogin(
      request,
      providerError === "access_denied" ? "oauth_cancelled" : "oauth_failed",
    );
  }

  const code = request.nextUrl.searchParams.get("code");
  if (!code) {
    return redirectToLogin(request, "oauth_code_missing");
  }

  const supabase = await getSupabaseServerClient();
  if (!supabase) {
    return redirectToLogin(request, "auth_unavailable");
  }

  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) {
    console.error("Could not exchange the OAuth authorization code.", error);
    return redirectToLogin(request, "oauth_failed");
  }

  return NextResponse.redirect(getDestination(request));
}
