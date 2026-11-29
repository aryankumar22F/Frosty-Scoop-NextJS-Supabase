import { NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { isMissingSupabaseSession } from "@/lib/supabase/config";

type SupabaseServerClient = NonNullable<Awaited<ReturnType<typeof getSupabaseServerClient>>>;

export type AdminAccess =
  | { supabase: SupabaseServerClient; response: null }
  | { supabase: null; response: NextResponse };

export async function requireAdmin(): Promise<AdminAccess> {
  const supabase = await getSupabaseServerClient();
  if (!supabase) {
    return {
      supabase: null,
      response: NextResponse.json({ error: "Supabase is not configured." }, { status: 503 }),
    };
  }

  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError && !isMissingSupabaseSession(userError)) {
    console.error("Could not verify the current session for admin access.", userError);
    return {
      supabase: null,
      response: NextResponse.json(
        { error: "Authentication could not be verified." },
        { status: 503 },
      ),
    };
  }
  if (!userData.user) {
    return {
      supabase: null,
      response: NextResponse.json({ error: "Please log in." }, { status: 401 }),
    };
  }

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", userData.user.id)
    .maybeSingle();

  if (error) {
    console.error("Could not verify admin access.", error);
    return {
      supabase: null,
      response: NextResponse.json({ error: "Admin access could not be verified." }, { status: 503 }),
    };
  }

  if (profile?.role !== "admin") {
    return {
      supabase: null,
      response: NextResponse.json({ error: "Admin access is required." }, { status: 403 }),
    };
  }

  return { supabase, response: null };
}
