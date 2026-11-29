import { redirect } from "next/navigation";
import { AdminDashboard } from "@/components/admin-dashboard";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { isMissingSupabaseSession } from "@/lib/supabase/config";

export const metadata = { title: "Admin dashboard" };
export const instant = false;

export default async function AdminPage() {
  const supabase = await getSupabaseServerClient();
  if (!supabase) {
    return <AdminDashboard initialError="Supabase is not configured. Add the project URL and anon key, then apply supabase/schema.sql." />;
  }

  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError && !isMissingSupabaseSession(userError)) {
    console.error("Could not verify the admin session.", userError);
    return <AdminDashboard initialError="Your session could not be verified. Please try signing in again." />;
  }
  if (!userData.user) redirect("/login");

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", userData.user.id)
    .maybeSingle();

  if (error) {
    console.error("Could not verify admin role.", error);
    return <AdminDashboard initialError="Admin access could not be verified. Apply the database schema and try again." />;
  }
  if (profile?.role !== "admin") redirect("/");

  return <AdminDashboard />;
}
