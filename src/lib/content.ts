import "server-only";
import { cache } from "react";
import { isSupabaseConfigured } from "./env";
import { seed } from "./seed";
import { publicClient } from "./supabase/server";
import type { Content } from "./types";

/**
 * Public content. Query errors throw on purpose: falling back to seed data could
 * re-publish items the admin has hidden. With ISR the last good page stays up.
 */
export const getContent = cache(async (): Promise<Content> => {
  if (!isSupabaseConfigured) return seed;
  const db = publicClient();
  const list = async (table: string) => {
    const { data, error } = await db.from(table).select("*").eq("visible", true).order("sort_order");
    if (error) throw new Error(`Loading ${table}: ${error.message}`);
    return data;
  };
  const [settings, skills, experience, projects, certifications, education] = await Promise.all([
    db.from("site_settings").select("*").eq("id", 1).maybeSingle(),
    list("skill_groups"),
    list("experience"),
    list("projects"),
    list("certifications"),
    list("education"),
  ]);
  if (settings.error) throw new Error(`Loading settings: ${settings.error.message}`);
  return { settings: settings.data ?? seed.settings, skills, experience, projects, certifications, education };
});
