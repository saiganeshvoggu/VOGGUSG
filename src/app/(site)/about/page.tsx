import Link from "next/link";
import { PageHeader } from "@/components/ui";
import { getContent } from "@/lib/content";

export const metadata = { title: "About", alternates: { canonical: "/about" } };

export default async function About() {
  const { settings: s } = await getContent();
  return (
    <>
      <PageHeader title="About me">{s.headline}</PageHeader>
      <div className="wrap grid gap-12 md:grid-cols-[1.6fr_1fr]">
        <div className="max-w-2xl space-y-5 text-lg">
          {s.summary.split("\n\n").map((p) => <p key={p}>{p}</p>)}
          <div className="flex flex-wrap gap-3 pt-4">
            <a href="/resume" className="btn-primary" download>Download resume</a>
            <Link href="/experience" className="btn-ghost">See experience</Link>
          </div>
        </div>
        <dl className="h-fit space-y-4 border-l-4 border-accent pl-6">
          <div><dt className="text-sm text-muted">Location</dt><dd className="font-semibold">{s.location}</dd></div>
          <div><dt className="text-sm text-muted">Looking for</dt><dd>{s.availability}</dd></div>
          {s.learning && <div><dt className="text-sm text-muted">Also studying</dt><dd>{s.learning}</dd></div>}
        </dl>
      </div>
    </>
  );
}
