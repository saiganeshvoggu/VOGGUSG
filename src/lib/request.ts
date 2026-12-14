import "server-only";
import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { serviceClient } from "./supabase/server";

export async function clientKey() {
  const h = await headers();
  // On Vercel x-forwarded-for is set by the platform. Behind another proxy, make sure it is overwritten.
  const ip = h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  return createHash("sha256").update(`${process.env.IP_HASH_SALT ?? "dev-salt"}:${ip}`).digest("hex").slice(0, 32);
}

/** Fails closed: if the limiter cannot be reached, the request is refused. */
export async function allow(key: string, max: number, windowSeconds: number) {
  const db = serviceClient();
  if (!db) return false;
  const { data, error } = await db.rpc("check_rate_limit", { p_key: key, p_max: max, p_window_seconds: windowSeconds });
  if (error) console.error("rate limit:", error.message);
  return data === true;
}
