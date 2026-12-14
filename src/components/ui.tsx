import Image from "next/image";
import { supabaseUrl } from "@/lib/env";
import type { Project } from "@/lib/types";

export function PageHeader({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="wrap pt-14 pb-10 sm:pt-20">
      <h1 className="text-4xl font-bold sm:text-6xl">{title}</h1>
      {children && <p className="mt-5 max-w-2xl text-lg text-muted">{children}</p>}
    </div>
  );
}

export function Ext({ href, children, className = "link" }: { href: string; children: React.ReactNode; className?: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
      {children}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

export const mediaUrl = (path: string) => `${supabaseUrl}/storage/v1/object/public/media/${path}`;

export function ProjectRow({ project, heading: H = "h2" }: { project: Project; heading?: "h2" | "h3" }) {
  return (
    <article className="group grid gap-4 border-t border-line py-8 md:grid-cols-[1fr_1.6fr] md:gap-10">
      <div>
        <H className="text-2xl font-semibold transition-colors group-hover:text-accent-text">{project.title}</H>
        {project.tags.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-2" aria-label="Topics">
            {project.tags.map((t) => (
              <li key={t} className="rounded bg-surface px-2 py-0.5 text-sm text-muted">{t}</li>
            ))}
          </ul>
        )}
      </div>
      <div>
        <p>{project.description}</p>
        {project.highlights.length > 0 && (
          <ul className="mt-4 list-disc space-y-1.5 pl-5 marker:text-accent">
            {project.highlights.map((h) => <li key={h}>{h}</li>)}
          </ul>
        )}
        {project.images.length > 0 && (
          <ul className="mt-5 grid grid-cols-2 gap-3">
            {project.images.map((path, i) => (
              <li key={path}>
                <a href={mediaUrl(path)} target="_blank" rel="noopener noreferrer">
                  <Image src={mediaUrl(path)} alt={`${project.title}, evidence image ${i + 1}`} width={640} height={400} className="aspect-[16/10] w-full rounded-md border border-line object-cover" />
                </a>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-4 flex flex-wrap gap-5">
          {project.repo_url && <Ext href={project.repo_url}>View evidence on GitHub<span className="sr-only">: {project.title}</span></Ext>}
          {project.docs_url && <Ext href={project.docs_url}>Read documentation<span className="sr-only">: {project.title}</span></Ext>}
        </p>
      </div>
    </article>
  );
}
