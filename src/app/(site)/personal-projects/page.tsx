import { Reveal } from "@/components/motion";
import { PageHeader, ProjectRow } from "@/components/ui";
import { getContent } from "@/lib/content";

export const metadata = { title: "Personal projects", alternates: { canonical: "/personal-projects" } };

export default async function PersonalProjects() {
  const { projects } = await getContent();
  const list = projects.filter((p) => p.category === "personal");
  return (
    <>
      <PageHeader title="Personal projects">Self-directed work outside my security lab.</PageHeader>
      <div className="wrap">
        {list.length === 0 && <p className="text-muted">No public projects yet.</p>}
        {list.map((p) => <Reveal key={p.id}><ProjectRow project={p} /></Reveal>)}
      </div>
    </>
  );
}
