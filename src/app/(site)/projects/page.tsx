import { Reveal } from "@/components/motion";
import { Ext, PageHeader, ProjectRow } from "@/components/ui";
import { getContent } from "@/lib/content";

export const metadata = { title: "SOC projects and hands-on lab", alternates: { canonical: "/projects" } };

export default async function Projects() {
  const { settings: s, projects } = await getContent();
  return (
    <>
      <PageHeader title="SOC projects and hands-on lab">
        An independently built, 19-module security lab with 200+ artifacts and 65+ evidence screenshots. Selected modules are below.
      </PageHeader>
      <div className="wrap">
        <Ext href={s.portfolio_repo_url} className="btn-primary mb-10">Open the full repository</Ext>
        {projects.filter((p) => p.category === "soc").map((p) => <Reveal key={p.id}><ProjectRow project={p} /></Reveal>)}
      </div>
    </>
  );
}
