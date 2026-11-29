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
