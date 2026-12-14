import Link from "next/link";
import { Reveal } from "@/components/motion";
import { Ext, ProjectRow } from "@/components/ui";
import { getContent } from "@/lib/content";
import { siteUrl } from "@/lib/env";
import { monthYear } from "@/lib/format";

// Taken from the public lab repository: 11_microsoft_sentinel/kql-soc-queries.md
const QUERY = `SecurityEvent
| where EventID == 4625
| summarize FailedLogins = count() by Account
| sort by FailedLogins desc`;

export default async function Home() {
  const { settings: s, experience, projects } = await getContent();
  const job = experience[0];
  const featured = projects.filter((p) => p.featured && p.category === "soc");
  const person = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: s.name,
    description: s.seo_description,
    url: siteUrl,
    email: `mailto:${s.email}`,
    address: { "@type": "PostalAddress", addressLocality: s.location },
    sameAs: [s.github_url].filter(Boolean),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person).replace(/</g, "\\u003c") }} />
      <section className="wrap grid items-center gap-12 py-14 sm:py-24 lg:grid-cols-[1.25fr_1fr]">
        <div>
          <p className="max-w-xl font-semibold text-accent-text">{s.headline}</p>
          <h1 className="mt-5 text-4xl font-extrabold sm:text-6xl">{s.hero_title}</h1>
          <p className="mt-6 max-w-xl text-lg text-muted">{s.hero_intro}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="/resume" className="btn-primary" download>Download resume</a>
            <Link href="/contact" className="btn-ghost">Contact me</Link>
            <Ext href={s.github_url} className="btn-ghost">GitHub</Ext>
          </div>
        </div>
        <figure className="overflow-hidden rounded-xl bg-[#17191c] text-[#f4f5f6] dark:border dark:border-line">
          <figcaption className="flex items-center justify-between gap-3 border-b border-white/15 px-5 py-3 text-sm">
            <span>Failed sign-ins by account, Microsoft Sentinel lab</span>
            <span className="rounded bg-[#f26a1b] px-2 py-0.5 font-semibold text-[#17191c]">KQL</span>
          </figcaption>
          <pre tabIndex={0} aria-label="KQL query" className="overflow-x-auto p-5 text-sm leading-8"><code>{QUERY}</code></pre>
          <p className="border-t border-white/15 px-5 py-3 text-sm text-[#b9bfc6]">
            Event ID 4625 records a failed logon.{" "}
            <Ext href={`${s.portfolio_repo_url}/blob/main/11_microsoft_sentinel/kql-soc-queries.md`} className="underline underline-offset-4">See the lab queries</Ext>
          </p>
        </figure>
      </section>

      {job && (
        <section className="bg-surface py-14">
          <Reveal className="wrap grid gap-6 md:grid-cols-[1fr_1.6fr] md:gap-10">
            <h2 className="text-3xl font-bold">Commercial SOC experience</h2>
            <div>
              <p className="text-xl font-semibold">{job.role}, {job.company}</p>
              <p className="text-muted">{monthYear(job.start_date)} to {job.end_date ? monthYear(job.end_date) : "present"}</p>
              <p className="mt-4">{job.bullets[0]}</p>
              <Link href="/experience" className="link mt-4 inline-block">Read the full role</Link>
            </div>
          </Reveal>
        </section>
      )}

      {featured.length > 0 && (
        <section className="wrap pt-20">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <h2 className="text-3xl font-bold sm:text-4xl">From the hands-on lab</h2>
            <Link href="/projects" className="link">All lab work</Link>
          </div>
          {featured.map((p) => <Reveal key={p.id}><ProjectRow project={p} heading="h3" /></Reveal>)}
        </section>
      )}
    </>
  );
}
