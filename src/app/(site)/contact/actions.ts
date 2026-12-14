"use server";
import { allow, clientKey } from "@/lib/request";
import { serviceClient } from "@/lib/supabase/server";
import { contactSchema } from "@/lib/validation";

export type ContactState = {
  ok?: boolean;
  message?: string;
  errors?: Partial<Record<"name" | "email" | "subject" | "message", string[]>>;
  values?: Record<string, string>;
};

const SENT = "Message sent. I will reply to the email address you gave.";

export async function sendMessage(_: ContactState, form: FormData): Promise<ContactState> {
  const values = Object.fromEntries(["name", "email", "subject", "message"].map((k) => [k, String(form.get(k) ?? "")]));
  const fail = (message: string): ContactState => ({ ok: false, message, values });

  // Honeypot: real visitors never see this field. Answer as if it worked.
  if (form.get("website")) return { ok: true, message: SENT };

  const parsed = contactSchema.safeParse(values);
  if (!parsed.success) return { ...fail("Check the highlighted fields."), errors: parsed.error.flatten().fieldErrors };

  const db = serviceClient();
  if (!db) return fail("The form is not connected yet. Please email me directly instead.");

  const visitor = await clientKey();
  if (!visitor) return fail("The form is temporarily unavailable. Please email me directly.");
  // Per visitor first, then a global cap against distributed spam.
  if (!(await allow(`contact:${visitor}`, 3, 3600)) || !(await allow("contact:all", 50, 3600))) {
    return fail("Too many messages right now. Try again later or email me directly.");
  }

  const { error } = await db.from("contact_messages").insert(parsed.data);
  if (error) {
    console.error("contact insert:", error.message);
    return fail("Your message could not be saved. Please email me directly.");
  }
  await notify(parsed.data);
  return { ok: true, message: SENT };
}

/** Best effort: the message is already stored, so a mail failure is only logged. */
async function notify(m: { name: string; email: string; subject: string; message: string }) {
  const { RESEND_API_KEY: key, CONTACT_NOTIFY_EMAIL: to, CONTACT_FROM_EMAIL: from } = process.env;
  if (!key || !to) return;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: from || "Portfolio <onboarding@resend.dev>",
        to,
        reply_to: m.email,
        subject: `Portfolio: ${m.subject}`,
        text: `${m.name} <${m.email}>\n\n${m.message}`,
      }),
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) console.error("resend:", res.status);
  } catch (e) {
    console.error("resend:", e);
  }
}
