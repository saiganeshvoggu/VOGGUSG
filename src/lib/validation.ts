import { z } from "zod";

// Strip control characters (keeps tab and newline). Output is escaped by React at render time.
const clean = (s: string) => s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").replace(/\r\n/g, "\n").trim();
const text = (max: number, min = 1) =>
  z.string().transform(clean).pipe(z.string().min(min, min === 1 ? "Required" : `At least ${min} characters`).max(max, `At most ${max} characters`));
const optional = (max: number) => text(max, 0);
const httpsUrl = z.string().trim().max(500).refine((v) => v === "" || /^https:\/\/[^\s"'<>]+$/.test(v), "Use a full https:// link");
const checkbox = z.preprocess((v) => v === "on" || v === true, z.boolean());
const order = z.coerce.number().int().min(0).max(10000);
const lines = z.string().transform((s) => clean(s).split("\n").map((l) => l.trim()).filter(Boolean)).pipe(z.array(z.string().max(600)).max(40));
const csv = z.string().transform((s) => clean(s).split(",").map((l) => l.trim()).filter(Boolean)).pipe(z.array(z.string().max(60)).max(20));
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Pick a date");

export const contactSchema = z.object({
  name: text(100, 2),
  email: z.string().trim().max(254).pipe(z.email("Enter a valid email address")),
  subject: text(150, 3).transform((s) => s.replace(/\n/g, " ")),
  message: text(4000, 10),
});

export const loginSchema = z.object({
  email: z.string().trim().max(254).pipe(z.email("Enter a valid email address")),
  password: z.string().min(1, "Required").max(200),
});

export const settingsSchema = z.object({
  name: text(100),
  headline: text(200),
  location: text(100),
  email: z.string().trim().pipe(z.email("Enter a valid email address")),
  phone: optional(30),
  github_url: httpsUrl,
  portfolio_repo_url: httpsUrl,
  hero_title: text(160),
  hero_intro: text(500),
  availability: optional(300),
  summary: text(3000),
  learning: optional(200),
  seo_title: text(70),
  seo_description: text(180),
});

export const entitySchemas = {
  skill_groups: z.object({ name: text(80), items: text(600), visible: checkbox, sort_order: order }),
  experience: z
    .object({
      role: text(120),
      company: text(160),
      start_date: date,
      end_date: z.union([date, z.literal("").transform(() => null)]),
      bullets: lines,
      visible: checkbox,
      sort_order: order,
    })
    .refine((v) => !v.end_date || v.end_date >= v.start_date, { path: ["end_date"], message: "Ends before it starts" }),
  projects: z.object({
    category: z.enum(["soc", "personal"]),
    title: text(120),
    description: text(1000),
    highlights: lines,
    tags: csv,
    repo_url: httpsUrl,
    docs_url: httpsUrl,
    featured: checkbox,
    visible: checkbox,
    sort_order: order,
  }),
  certifications: z.object({
    title: text(160),
    issuer: text(100),
    status: z.enum(["active", "in_progress", "expired", "completed"]),
    date_label: optional(60),
    visible: checkbox,
    sort_order: order,
  }),
  education: z.object({ qualification: text(160), institution: text(200), date_label: optional(60), visible: checkbox, sort_order: order }),
};
export type Entity = keyof typeof entitySchemas;

export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;

/** Identify a file by its magic bytes; the browser-supplied MIME type is not trusted. */
export function sniffFile(b: Uint8Array): { ext: "png" | "jpg" | "webp" | "pdf"; mime: string } | null {
  const at = (offset: number, sig: number[]) => sig.every((v, i) => b[offset + i] === v);
  if (at(0, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return { ext: "png", mime: "image/png" };
  if (at(0, [0xff, 0xd8, 0xff])) return { ext: "jpg", mime: "image/jpeg" };
  if (at(0, [0x52, 0x49, 0x46, 0x46]) && at(8, [0x57, 0x45, 0x42, 0x50])) return { ext: "webp", mime: "image/webp" };
  if (at(0, [0x25, 0x50, 0x44, 0x46, 0x2d])) return { ext: "pdf", mime: "application/pdf" };
  return null;
}
