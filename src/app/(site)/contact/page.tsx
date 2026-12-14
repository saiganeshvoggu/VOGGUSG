import { Ext, PageHeader } from "@/components/ui";
import { getContent } from "@/lib/content";
import { isSupabaseConfigured } from "@/lib/env";
import { ContactForm } from "./form";

export const metadata = { title: "Contact", alternates: { canonical: "/contact" } };

export default async function Contact() {
  const { settings: s } = await getContent();
  const enabled = isSupabaseConfigured && Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY);
  return (
    <>
      <PageHeader title="Contact">{s.availability}</PageHeader>
      <div className="wrap grid gap-12 md:grid-cols-[1.6fr_1fr]">
        <ContactForm enabled={enabled} />
        <dl className="h-fit space-y-4 border-l-4 border-accent pl-6">
          <div><dt className="text-sm text-muted">Email</dt><dd><a className="link" href={`mailto:${s.email}`}>{s.email}</a></dd></div>
          {s.phone && <div><dt className="text-sm text-muted">Phone</dt><dd><a className="link" href={`tel:${s.phone.replace(/[^+\d]/g, "")}`}>{s.phone}</a></dd></div>}
          <div><dt className="text-sm text-muted">Code and lab evidence</dt><dd><Ext href={s.github_url}>GitHub profile</Ext></dd></div>
          <div><dt className="text-sm text-muted">Location</dt><dd>{s.location}</dd></div>
        </dl>
      </div>
    </>
  );
}
