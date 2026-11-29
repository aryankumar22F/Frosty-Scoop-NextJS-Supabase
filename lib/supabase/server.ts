import { createServerClient, type CookieMethodsServer } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { Database } from "@/lib/supabase/database.types";
import { SUPABASE_AUTH_COOKIE_OPTIONS } from "@/lib/supabase/config";

export async function getSupabaseServerClient(
  cookieMethods?: CookieMethodsServer,
) {
  const cookieStore = await cookies();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) return null;

  return createServerClient<Database>(url, key, {
    cookieOptions: SUPABASE_AUTH_COOKIE_OPTIONS,
    cookies: cookieMethods ?? {
      getAll: () => cookieStore.getAll(),
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          );
        } catch {
          // Server Components cannot write cookies; the Next.js proxy refreshes them.
        }
      },
    },
  });
}
