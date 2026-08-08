import { redirect } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { fetchRole } from "@/hooks/useAuth";
import { ROLE_HOME, type AppRole } from "@/lib/types";

/**
 * Client-only route gate used by each role layout route (ssr: false).
 * Redirects unauthenticated users to /login and wrong-role users to their own home.
 */
export async function requireRole(role: AppRole) {
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) throw redirect({ to: "/login" });

  const actual = await fetchRole(data.user.id);
  if (!actual) throw redirect({ to: "/login" });
  if (actual !== role && actual !== "admin") throw redirect({ to: ROLE_HOME[actual] });
  if (actual === "admin" && role !== "admin") throw redirect({ to: ROLE_HOME.admin });

  return { userId: data.user.id, role: actual };
}
