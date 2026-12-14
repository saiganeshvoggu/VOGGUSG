import { PageHeader } from "@/components/ui";
import { getContent } from "@/lib/content";

export const metadata = { title: "Privacy policy", alternates: { canonical: "/privacy" } };

export default async function Privacy() {
  const { settings: s } = await getContent();
  return (
    <>
      <PageHeader title="Privacy policy">How this site handles personal information. Last updated 14 December 2026.</PageHeader>
      <div className="wrap max-w-3xl! space-y-8 [&_h2]:mb-2 [&_h2]:text-2xl [&_h2]:font-semibold">
        <section><h2>Who is responsible</h2><p>This is the personal website of {s.name}, {s.location}. Contact: <a className="link" href={`mailto:${s.email}`}>{s.email}</a>.</p></section>
        <section><h2>Contact form</h2><p>The form collects your name, email address, subject and message so that I can reply. Messages are stored in a Supabase database and, if email notifications are enabled, delivered to my inbox through Resend. I do not sell this information or use it for marketing.</p></section>
        <section><h2>Spam protection</h2><p>To limit abuse, a one-way hash derived from your IP address is kept with a request counter for up to about a day. The raw IP address is not stored by this application.</p></section>
        <section><h2>Hosting</h2><p>The site is hosted on Vercel, which processes technical request data such as IP addresses in its server logs under its own privacy policy.</p></section>
        <section><h2>Cookies and browser storage</h2><p>There are no analytics or advertising cookies. Your light or dark theme choice is kept in your browser. Sign-in cookies are used only for the site administrator.</p></section>
        <section><h2>Retention and your rights</h2><p>Contact messages are kept while the conversation is relevant and then deleted. Email me to access, correct or delete your information.</p></section>
      </div>
    </>
  );
}
