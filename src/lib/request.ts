import "server-only";
import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { serviceClient } from "./supabase/server";

const MIN_SALT_LENGTH = 32;

/** In production the salt must be long and must not be the .env.example placeholder. */
function ipHashSalt() {
  const salt = process.env.IP_HASH_SALT?.trim() ?? "";
  const weak = salt.length < MIN_SALT_LENGTH || salt === "replace-with-a-long-random-string";
  if (salt && !(process.env.NODE_ENV === "production" && weak)) return salt;
  console.error(`IP_HASH_SALT is missing or invalid. Set a random value of at least ${MIN_SALT_LENGTH} characters.`);
  return null;
}

/** Hashed visitor IP, or null when no usable salt is configured. Callers must refuse the request on null. */
export async function clientKey() {
  const salt = ipHashSalt();
  if (!salt) return null;
  const h = await headers();
  // On Vercel x-forwarded-for is set by the platform. Behind another proxy, make sure it is overwritten.
  const ip = h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  return createHash("sha256").update(`${salt}:${ip}`).digest("hex").slice(0, 32);
}

/** Fails closed: if the limiter cannot be reached, the request is refused. */
export async function allow(key: string, max: number, windowSeconds: number) {
  const db = serviceClient();
  if (!db) return false;
  const { data, error } = await db.rpc("check_rate_limit", { p_key: key, p_max: max, p_window_seconds: windowSeconds });
  if (error) console.error("rate limit:", error.message);
  return data === true;
}
