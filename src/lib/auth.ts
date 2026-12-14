import "server-only";
import { redirect } from "next/navigation";
import { isSupabaseConfigured } from "./env";
import { sessionClient } from "./supabase/server";

/**
 * Authorization gate for every admin page and action. Verifies the token with the
 * auth server, then checks the admins table. RLS enforces the same rule in the database.
 */
export async function requireAdmin() {
  if (!isSupabaseConfigured) redirect("/admin/login");
  const db = await sessionClient();
  const { data } = await db.auth.getUser();
  if (!data.user) redirect("/admin/login");
  const { data: isAdmin, error } = await db.rpc("is_admin");
  if (error || isAdmin !== true) redirect("/admin/login?denied=1");
  return db;
}
