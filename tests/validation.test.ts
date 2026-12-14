import { describe, expect, it } from "vitest";
import { seed } from "@/lib/seed";
import { contactSchema, entitySchemas, settingsSchema, sniffFile } from "@/lib/validation";

const message = { name: "Ada", email: "ada@example.com", subject: "Role", message: "We have an opening for you." };

describe("contact validation", () => {
  it("accepts a normal message", () => expect(contactSchema.safeParse(message).success).toBe(true));
  it.each([
    ["email", "not-an-email"],
    ["name", " "],
    ["message", "short"],
    ["message", "x".repeat(4001)],
  ])("rejects bad %s", (field, value) => expect(contactSchema.safeParse({ ...message, [field]: value }).success).toBe(false));
  it("removes control characters and subject newlines", () => {
    const out = contactSchema.parse({ ...message, subject: "Hi\r\nBcc: x@y.z\u0000" });
    expect(out.subject).toBe("Hi Bcc: x@y.z");
  });
});

describe("admin validation", () => {
  it("rejects script and http links", () => {
    for (const repo_url of ["javascript:alert(1)", "http://example.com", "data:text/html,x"])
      expect(entitySchemas.projects.safeParse({ category: "soc", title: "t", description: "d", highlights: "", tags: "", repo_url, docs_url: "", sort_order: "1" }).success).toBe(false);
  });
  it("turns form strings into typed values", () => {
    const out = entitySchemas.experience.parse({ role: "r", company: "c", start_date: "2022-11-01", end_date: "", bullets: "one\n\ntwo", visible: "on", sort_order: "2" });
    expect(out).toMatchObject({ end_date: null, bullets: ["one", "two"], visible: true, sort_order: 2 });
  });
  it("rejects an end date before the start", () => {
    expect(entitySchemas.experience.safeParse({ role: "r", company: "c", start_date: "2023-01-01", end_date: "2022-01-01", bullets: "", sort_order: "0" }).success).toBe(false);
  });
  it("accepts the seeded settings", () => expect(settingsSchema.safeParse(seed.settings).success).toBe(true));
});

describe("upload sniffing", () => {
  it("identifies real signatures only", () => {
    expect(sniffFile(new TextEncoder().encode("%PDF-1.7"))?.ext).toBe("pdf");
    expect(sniffFile(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))?.ext).toBe("png");
    expect(sniffFile(new TextEncoder().encode("<svg onload=alert(1)>"))).toBeNull();
    expect(sniffFile(new TextEncoder().encode("<html>"))).toBeNull();
  });
});

describe("content rules", () => {
  const all = JSON.stringify(seed);
  it("never mentions LinkedIn", () => expect(all.toLowerCase()).not.toContain("linkedin"));
  it("shows no open-ended (current) job", () => expect(seed.experience.every((e) => e.end_date)).toBe(true));
});
