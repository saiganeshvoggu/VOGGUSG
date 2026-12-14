import { Reveal } from "@/components/motion";
import { PageHeader } from "@/components/ui";
import { getContent } from "@/lib/content";

export const metadata = { title: "Education", alternates: { canonical: "/education" } };

export default async function EducationPage() {
  const { education, settings: s } = await getContent();
  return (
    <>
      <PageHeader title="Education" />
      <Reveal className="wrap">
        <ul>
          {education.map((e) => (
            <li key={e.id} className="grid gap-2 border-t border-line py-7 md:grid-cols-[1fr_2.4fr] md:gap-10">
              <p className="font-semibold text-accent-text">{e.date_label}</p>
              <div>
                <h2 className="text-2xl font-semibold">{e.qualification}</h2>
                <p className="mt-1 text-muted">{e.institution}</p>
              </div>
            </li>
          ))}
        </ul>
        {s.learning && (
          <section className="mt-10 rounded-lg bg-surface p-6">
            <h2 className="text-xl font-semibold">Additional learning</h2>
            <p className="mt-2">{s.learning}</p>
          </section>
        )}
      </Reveal>
    </>
  );
}
