"use client";

import { createBrowserClient } from "@supabase/ssr";
import type { Database } from "@/lib/supabase/database.types";
import { SUPABASE_AUTH_COOKIE_OPTIONS } from "@/lib/supabase/config";

let client: ReturnType<typeof createBrowserClient<Database>> | null = null;

export function getSupabaseBrowserClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) return null;

  client ??= createBrowserClient<Database>(url, key, {
    cookieOptions: SUPABASE_AUTH_COOKIE_OPTIONS,
    auth: { flowType: "pkce" },
  });
  return client;
}
