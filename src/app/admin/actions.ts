"use server";
import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/env";
import { allow, clientKey } from "@/lib/request";
import { sessionClient } from "@/lib/supabase/server";
import { entitySchemas, loginSchema, MAX_UPLOAD_BYTES, settingsSchema, sniffFile, type Entity } from "@/lib/validation";

export type FormState = { ok?: boolean; message?: string };

const fail = (message: string): FormState => ({ ok: false, message });
const describe = (e: z.ZodError) => e.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join(". ");
// Database and storage errors can reveal schema details, so they are only logged.
const dbFail = (what: string, error: { message: string }) => {
  console.error(`${what} failed:`, error);
  return fail(`${what} failed. Try again, and check the server logs if it keeps happening.`);
};
function published(message: string): FormState {
  revalidatePath("/", "layout");
  return { ok: true, message };
}
const uuid = z.uuid();
const isEntity = (v: string): v is Entity => Object.hasOwn(entitySchemas, v);

export async function login(_: FormState, form: FormData): Promise<FormState> {
  if (!isSupabaseConfigured) return fail("Supabase is not configured. See README.md.");
  const parsed = loginSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return fail("Enter your email and password.");
  const visitor = await clientKey();
  if (!visitor) return fail("Sign-in is temporarily unavailable. Check the server configuration.");
  const byIp = await allow(`login:${visitor}`, 5, 900);
  if (!byIp || !(await allow("login:all", 100, 900))) return fail("Too many attempts. Wait 15 minutes and try again.");

  const db = await sessionClient();
  const { error } = await db.auth.signInWithPassword(parsed.data);
  if (error) return fail("Email or password is incorrect.");
  const { data: isAdmin } = await db.rpc("is_admin");
  if (isAdmin !== true) {
    await db.auth.signOut();
    return fail("Email or password is incorrect.");
  }
  redirect("/admin");
}

export async function logout() {
  const db = await sessionClient();
  await db.auth.signOut();
  redirect("/admin/login");
}

export async function saveSettings(_: FormState, form: FormData): Promise<FormState> {
  const db = await requireAdmin();
  const parsed = settingsSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return fail(describe(parsed.error));
  const { error } = await db.from("site_settings").upsert({ id: 1, ...parsed.data, updated_at: new Date().toISOString() });
  return error ? dbFail("Saving", error) : published("Saved and published.");
}

async function readUpload(form: FormData, allowed: string[]) {
  const file = form.get("file");
  if (!(file instanceof File) || file.size === 0) return { error: "Choose a file first." };
  if (file.size > MAX_UPLOAD_BYTES) return { error: "The file must be 4 MB or smaller." };
  const bytes = new Uint8Array(await file.arrayBuffer());
  const type = sniffFile(bytes);
  if (!type || !allowed.includes(type.ext)) return { error: `Only ${allowed.join(", ")} files are accepted.` };
  return { bytes, type };
}

/** Best-effort removal of files nothing points to. A failure is logged and never shown to the user. */
async function discard(db: Awaited<ReturnType<typeof requireAdmin>>, bucket: "resume" | "media", path: string) {
  const { error } = await db.storage.from(bucket).remove([path]);
  if (error) console.error(`Could not remove unused file ${bucket}/${path}:`, error);
}

export async function uploadResume(_: FormState, form: FormData): Promise<FormState> {
  const db = await requireAdmin();
  const upload = await readUpload(form, ["pdf"]);
  if ("error" in upload) return fail(upload.error!);
  const { data: current, error: readError } = await db.from("site_settings").select("resume_path").eq("id", 1).single();
  if (readError) return fail("Run supabase/seed.sql before uploading a resume.");

  const path = `${randomUUID()}.pdf`;
  const { error } = await db.storage.from("resume").upload(path, upload.bytes, { contentType: upload.type.mime });
  if (error) return dbFail("Upload", error);
  const { data: saved, error: saveError } = await db.from("site_settings").update({ resume_path: path }).eq("id", 1).select("id");
  if (saveError || !saved.length) {
    await discard(db, "resume", path);
    return dbFail("Saving", saveError ?? { message: "No settings row was updated." });
  }
  if (current.resume_path) await discard(db, "resume", current.resume_path);
  return published("Resume replaced.");
}

export async function saveRow(entity: string, id: string | null, _: FormState, form: FormData): Promise<FormState> {
  const db = await requireAdmin();
  if (!isEntity(entity) || (id !== null && !uuid.safeParse(id).success)) return fail("Unknown item.");
  const parsed = entitySchemas[entity].safeParse(Object.fromEntries(form));
  if (!parsed.success) return fail(describe(parsed.error));
  const values: Record<string, unknown> = parsed.data;
  const query = id ? db.from(entity).update(values).eq("id", id) : db.from(entity).insert(values);
  const { data, error } = await query.select("id");
  if (error) return dbFail("Saving", error);
  if (!data.length) return fail("Nothing was saved. The item may have been deleted.");
  return published(id ? "Saved and published." : "Added and published.");
}

export async function deleteRow(entity: string, id: string): Promise<FormState> {
  const db = await requireAdmin();
  if (!isEntity(entity) || !uuid.safeParse(id).success) return fail("Unknown item.");
  const { data, error } = await db.from(entity).delete().eq("id", id).select();
  if (error) return dbFail("Deleting", error);
  const images: string[] = entity === "projects" ? (data[0]?.images ?? []) : [];
  if (images.length) await db.storage.from("media").remove(images);
  return published("Deleted.");
}

async function projectImages(db: Awaited<ReturnType<typeof requireAdmin>>, id: string) {
  if (!uuid.safeParse(id).success) return null;
  const { data } = await db.from("projects").select("images").eq("id", id).single();
  return (data?.images ?? null) as string[] | null;
}

export async function addImage(projectId: string, _: FormState, form: FormData): Promise<FormState> {
  const db = await requireAdmin();
  const images = await projectImages(db, projectId);
  if (!images) return fail("Unknown project.");
  if (images.length >= 12) return fail("A project can hold up to 12 images.");
  const upload = await readUpload(form, ["png", "jpg", "webp"]);
  if ("error" in upload) return fail(upload.error!);
  const path = `${projectId}/${randomUUID()}.${upload.type.ext}`;
  const { error } = await db.storage.from("media").upload(path, upload.bytes, { contentType: upload.type.mime });
  if (error) return dbFail("Upload", error);
  const { data: saved, error: saveError } = await db.from("projects").update({ images: [...images, path] }).eq("id", projectId).select("id");
  if (saveError || !saved.length) {
    await discard(db, "media", path);
    return dbFail("Saving", saveError ?? { message: "No project row was updated." });
  }
  return published("Image added.");
}

export async function removeImage(projectId: string, path: string): Promise<FormState> {
  const db = await requireAdmin();
  const images = await projectImages(db, projectId);
  if (!images?.includes(path)) return fail("Unknown image.");
  const { error } = await db.from("projects").update({ images: images.filter((p) => p !== path) }).eq("id", projectId);
  if (error) return dbFail("Saving", error);
  await db.storage.from("media").remove([path]);
  return published("Image removed.");
}

export async function deleteMessage(id: string): Promise<FormState> {
  const db = await requireAdmin();
  if (!uuid.safeParse(id).success) return fail("Unknown message.");
  const { error } = await db.from("contact_messages").delete().eq("id", id);
  if (error) return dbFail("Deleting", error);
  revalidatePath("/admin/messages");
  return { ok: true, message: "Deleted." };
}
