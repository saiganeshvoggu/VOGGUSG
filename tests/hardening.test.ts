// Server actions with Supabase and Next.js replaced by mocks.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ requireAdmin: vi.fn(), rpc: vi.fn(), signIn: vi.fn(), insert: vi.fn(), revalidate: vi.fn() }));

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ headers: async () => new Headers({ "x-real-ip": "203.0.113.7" }) }));
vi.mock("next/cache", () => ({ revalidatePath: mocks.revalidate }));
vi.mock("next/navigation", () => ({ redirect: vi.fn() }));
vi.mock("@/lib/auth", () => ({ requireAdmin: mocks.requireAdmin }));
vi.mock("@/lib/env", () => ({ isSupabaseConfigured: true }));
vi.mock("@/lib/supabase/server", () => ({
  serviceClient: () => ({ rpc: mocks.rpc, from: () => ({ insert: mocks.insert }) }),
  sessionClient: async () => ({ auth: { signInWithPassword: mocks.signIn } }),
}));

import { sendMessage } from "@/app/(site)/contact/actions";
import { addImage, login, saveSettings, uploadResume } from "@/app/admin/actions";
import { clientKey } from "@/lib/request";
import { seed } from "@/lib/seed";

const SALT = "s".repeat(32);
const SECRET = 'relation "public.secret_table" violates constraint';
const PROJECT = "00000000-0000-4000-8000-000000000001";
const OLD_RESUME = "old-resume.pdf";
const OLD_IMAGE = `${PROJECT}/old.png`;

const form = (fields: Record<string, string | Blob>) => {
  const data = new FormData();
  for (const [key, value] of Object.entries(fields)) data.set(key, value);
  return data;
};
const pdf = () => form({ file: new File(["%PDF-1.7 test"], "cv.pdf") });
const png = () => form({ file: new File([new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])], "a.png") });

type Result = { data: unknown; error: { message: string } | null };

/** Fake admin client. `update` is what the row update returns. */
function fakeDb(update: Result, removeError: { message: string } | null = null) {
  const remove = vi.fn(async (paths: string[]) => ({ data: paths, error: removeError }));
  const upload = vi.fn(async (path: string) => ({ data: { path }, error: null }));
  const row = { resume_path: OLD_RESUME, images: [OLD_IMAGE] };
  mocks.requireAdmin.mockResolvedValue({
    storage: { from: () => ({ upload, remove }) },
    from: () => ({
      select: () => ({ eq: () => ({ single: async () => ({ data: row, error: null }) }) }),
      update: () => ({ eq: () => ({ select: async () => update }) }),
      upsert: async () => update,
    }),
  });
  const uploaded = () => upload.mock.calls[0][0];
  return { remove, uploaded };
}

const ok: Result = { data: [{ id: 1 }], error: null };
const failures: [string, Result][] = [
  ["returns an error", { data: null, error: { message: SECRET } }],
  ["matches no row", { data: [], error: null }],
];
let log: ReturnType<typeof vi.spyOn>;

beforeEach(() => {
  vi.resetAllMocks();
  log = vi.spyOn(console, "error").mockImplementation(() => {});
  vi.stubEnv("NODE_ENV", "production");
  vi.stubEnv("IP_HASH_SALT", SALT);
});
afterEach(() => vi.unstubAllEnvs());

describe("IP hash salt", () => {
  const bad = ["", "   ", "short", "s".repeat(31), "replace-with-a-long-random-string"];

  it.each(bad)("returns no key in production for %j", async (salt) => {
    vi.stubEnv("IP_HASH_SALT", salt);
    expect(await clientKey()).toBeNull();
  });

  it("has no fallback outside production either", async () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("IP_HASH_SALT", undefined);
    expect(await clientKey()).toBeNull();
  });

  it("hashes the address with a valid salt", async () => {
    const key = await clientKey();
    expect(key).toMatch(/^[0-9a-f]{32}$/);
    vi.stubEnv("IP_HASH_SALT", "t".repeat(32));
    expect(await clientKey()).not.toBe(key);
  });

  it("refuses sign-in and contact without touching the database", async () => {
    vi.stubEnv("IP_HASH_SALT", "short");
    const signIn = await login({}, form({ email: "a@example.com", password: "pw" }));
    const contact = await sendMessage({}, form({ name: "Ada", email: "ada@example.com", subject: "Role", message: "We have an opening for you." }));
    expect(signIn.ok).toBe(false);
    expect(contact.ok).toBe(false);
    for (const call of [mocks.rpc, mocks.signIn, mocks.insert]) expect(call).not.toHaveBeenCalled();
  });

  it("keeps the sign-in limits unchanged", async () => {
    mocks.rpc.mockResolvedValue({ data: true, error: null });
    mocks.signIn.mockResolvedValue({ error: { message: "bad" } });
    await login({}, form({ email: "a@example.com", password: "pw" }));
    expect(mocks.rpc.mock.calls.map(([, a]) => [a.p_key.split(":")[0], a.p_max, a.p_window_seconds])).toEqual([
      ["login", 5, 900],
      ["login", 100, 900],
    ]);
  });
});

describe("database errors", () => {
  it("are logged but not returned to the browser", async () => {
    fakeDb({ data: null, error: { message: SECRET } });
    const settings = Object.fromEntries(Object.entries(seed.settings).map(([k, v]) => [k, v ?? ""]));
    const result = await saveSettings({}, form(settings));
    expect(result).toEqual({ ok: false, message: expect.stringContaining("Saving failed.") });
    expect(result.message).not.toContain("secret_table");
    expect(log).toHaveBeenCalledWith("Saving failed:", { message: SECRET });
  });
});

describe.each([
  ["resume upload", () => uploadResume({}, pdf()), OLD_RESUME],
  ["project image upload", () => addImage(PROJECT, {}, png()), OLD_IMAGE],
])("%s", (_name, run, oldFile) => {
  it.each(failures)("removes only the new file when the update %s", async (_case, update) => {
    const { remove, uploaded } = fakeDb(update);
    const result = await run();
    expect(result.ok).toBe(false);
    expect(result.message).not.toContain("secret_table");
    expect(remove.mock.calls).toEqual([[[uploaded()]]]);
    expect(uploaded()).not.toBe(oldFile);
    expect(mocks.revalidate).not.toHaveBeenCalled();
  });

  it("logs a failed cleanup without exposing it", async () => {
    fakeDb({ data: null, error: { message: SECRET } }, { message: "bucket internals" });
    const result = await run();
    expect(result.message).not.toContain("bucket internals");
    expect(log).toHaveBeenCalledWith(expect.stringContaining("Could not remove unused file"), { message: "bucket internals" });
  });
});

describe("successful uploads", () => {
  it("replaces the resume, then removes the old file", async () => {
    const { remove } = fakeDb(ok);
    expect((await uploadResume({}, pdf())).ok).toBe(true);
    expect(remove.mock.calls).toEqual([[[OLD_RESUME]]]);
  });

  it("adds an image and removes nothing", async () => {
    const { remove } = fakeDb(ok);
    expect((await addImage(PROJECT, {}, png())).ok).toBe(true);
    expect(remove).not.toHaveBeenCalled();
  });
});
