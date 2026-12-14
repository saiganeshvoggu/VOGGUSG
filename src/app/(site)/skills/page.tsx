import { Reveal } from "@/components/motion";
import { PageHeader } from "@/components/ui";
import { getContent } from "@/lib/content";

export const metadata = { title: "Technical skills", alternates: { canonical: "/skills" } };

export default async function Skills() {
  const { skills } = await getContent();
  return (
    <>
      <PageHeader title="Technical skills">Tools and methods used on the job and in the lab.</PageHeader>
      <Reveal className="wrap">
        <dl>
          {skills.map((g) => (
            <div key={g.id} className="grid gap-1 border-t border-line py-5 transition-colors hover:bg-surface md:grid-cols-[1fr_2.4fr] md:gap-10">
              <dt className="font-display text-xl font-semibold">{g.name}</dt>
              <dd>{g.items}</dd>
            </div>
          ))}
        </dl>
      </Reveal>
    </>
  );
}
