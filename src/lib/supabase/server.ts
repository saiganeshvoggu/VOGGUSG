import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { supabaseAnonKey, supabaseUrl } from "../env";

const noSession = { auth: { persistSession: false, autoRefreshToken: false } };

/** Anonymous client for public reads. No cookies, so pages stay cacheable. */
export const publicClient = () => createClient(supabaseUrl, supabaseAnonKey, noSession);

/** Client acting as the signed-in user. RLS applies. */
export async function sessionClient() {
  const store = await cookies();
  return createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (items) => {
        try {
          items.forEach(({ name, value, options }) => store.set(name, value, options));
        } catch {
          // Server Components cannot set cookies; proxy.ts refreshes the session.
        }
      },
    },
  });
}

/** Bypasses RLS. Only for rate limiting, contact inserts and streaming the resume. */
export function serviceClient() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  return supabaseUrl && key ? createClient(supabaseUrl, key, noSession) : null;
}
