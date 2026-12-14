// Runs the real migration and seed in an in-process Postgres with minimal Supabase stubs.
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { beforeAll, describe, expect, it } from "vitest";

const ADMIN = "11111111-1111-4111-8111-111111111111";
const USER = "22222222-2222-4222-8222-222222222222";
const db = new PGlite();

async function as<T>(role: "anon" | "authenticated" | "service_role", uid: string, run: () => Promise<T>) {
  await db.exec(`set role ${role}; select set_config('test.uid', '${uid}', false);`);
  try {
    return await run();
  } finally {
    await db.exec("reset role");
  }
}
const q = (sql: string) => db.query<Record<string, unknown>>(sql);

beforeAll(async () => {
  await db.exec(`
    create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
    create schema auth; create table auth.users (id uuid primary key);
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('test.uid', true), '')::uuid $$;
    create schema storage;
    create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
    create table storage.objects (id serial primary key, bucket_id text, name text);
    alter table storage.objects enable row level security;
    grant usage on schema public, auth, storage to anon, authenticated, service_role;
    grant execute on all functions in schema auth to anon, authenticated, service_role;
    grant all on storage.objects to anon, authenticated; grant usage on sequence storage.objects_id_seq to anon, authenticated;
    insert into auth.users values ('${ADMIN}'), ('${USER}');
  `);
  await db.exec(readFileSync("supabase/migrations/0001_init.sql", "utf8"));
  await db.exec(readFileSync("supabase/seed.sql", "utf8"));
  await db.exec(readFileSync("supabase/seed.sql", "utf8")); // re-running must be harmless
  await db.exec(`insert into public.admins values ('${ADMIN}'); update public.projects set visible = false where title = 'Email Security';`);
});

describe("row level security", () => {
  it("hides unpublished projects from the public and other users", async () => {
    for (const [role, uid] of [["anon", ""], ["authenticated", USER]] as const) {
      const r = await as(role, uid, () => q("select title from public.projects"));
      expect(r.rows).toHaveLength(7);
    }
    const admin = await as("authenticated", ADMIN, () => q("select title from public.projects"));
    expect(admin.rows).toHaveLength(8);
  });

  it("refuses anonymous writes", async () => {
    await as("anon", "", async () => {
      await expect(q("update public.site_settings set name = 'x'")).rejects.toThrow(/permission denied/);
      await expect(q("delete from public.projects")).rejects.toThrow(/permission denied/);
      await expect(q("insert into public.contact_messages (name,email,subject,message) values ('a','a@b.co','s','m')")).rejects.toThrow(/permission denied/);
      await expect(q("select * from public.contact_messages")).rejects.toThrow(/permission denied/);
      await expect(q("select public.check_rate_limit('k', 1, 60)")).rejects.toThrow(/permission denied/);
    });
  });

  it("gives a signed-in non-admin no write access", async () => {
    await as("authenticated", USER, async () => {
      expect((await q("update public.projects set title = 'x' returning id")).rows).toHaveLength(0);
      expect((await q("delete from public.skill_groups returning id")).rows).toHaveLength(0);
      expect((await q("update public.site_settings set name = 'x' returning id")).rows).toHaveLength(0);
      await expect(q("insert into public.education (qualification, institution) values ('a','b')")).rejects.toThrow(/row-level security/);
      await expect(q(`insert into public.admins values ('${USER}')`)).rejects.toThrow(/permission denied/);
      await expect(q("insert into storage.objects (bucket_id, name) values ('resume','x.pdf')")).rejects.toThrow(/row-level security/);
    });
  });

  it("lets the admin manage content and files", async () => {
    await as("authenticated", ADMIN, async () => {
      expect((await q("insert into public.education (qualification, institution) values ('a','b') returning id")).rows).toHaveLength(1);
      expect((await q("delete from public.education where qualification = 'a' returning id")).rows).toHaveLength(1);
      expect((await q("update public.site_settings set location = 'Hyderabad' returning id")).rows).toHaveLength(1);
      await q("insert into storage.objects (bucket_id, name) values ('media','a.png')");
    });
  });

  it("enforces the rate limit", async () => {
    await as("service_role", "", async () => {
      const results = [];
      for (let i = 0; i < 4; i++) results.push((await q("select public.check_rate_limit('contact:test', 3, 3600) as ok")).rows[0].ok);
      expect(results).toEqual([true, true, true, false]);
    });
  });
});
