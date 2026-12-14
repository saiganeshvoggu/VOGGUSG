import { Reveal } from "@/components/motion";
import { PageHeader } from "@/components/ui";
import { getContent } from "@/lib/content";
import { monthYear } from "@/lib/format";

export const metadata = { title: "Professional experience", alternates: { canonical: "/experience" } };

export default async function ExperiencePage() {
  const { experience } = await getContent();
  return (
    <>
      <PageHeader title="Professional experience" />
      <ol className="wrap space-y-12">
        {experience.map((e) => (
          <li key={e.id}>
            <Reveal className="grid gap-5 border-t-4 border-ink pt-6 md:grid-cols-[1fr_2fr] md:gap-10">
              <div>
                <p className="font-semibold text-accent-text">{monthYear(e.start_date)} to {e.end_date ? monthYear(e.end_date) : "present"}</p>
                <h2 className="mt-2 text-3xl font-bold">{e.role}</h2>
                <p className="mt-2 text-muted">{e.company}</p>
              </div>
              <ul className="list-disc space-y-3 pl-5 marker:text-accent">
                {e.bullets.map((b) => <li key={b}>{b}</li>)}
              </ul>
            </Reveal>
          </li>
        ))}
      </ol>
    </>
  );
}
