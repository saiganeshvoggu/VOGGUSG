import { Reveal } from "@/components/motion";
import { PageHeader } from "@/components/ui";
import { getContent } from "@/lib/content";
import { statusLabel } from "@/lib/format";

export const metadata = { title: "Certifications", alternates: { canonical: "/certifications" } };

const groups = [
  ["active", "Active certifications"],
  ["in_progress", "In progress"],
  ["completed", "Programmes and job simulations"],
  ["expired", "Expired"],
] as const;

const badge = {
  active: "bg-accent text-[#17191c]",
  in_progress: "border border-accent text-accent-text",
  completed: "bg-surface text-ink",
  expired: "border border-dashed border-muted text-muted",
};

export default async function Certifications() {
  const { certifications } = await getContent();
  return (
    <>
      <PageHeader title="Certifications" />
      <div className="wrap space-y-14">
        {groups.map(([status, heading]) => {
          const list = certifications.filter((c) => c.status === status);
          if (!list.length) return null;
          return (
            <section key={status}>
              <Reveal>
                <h2 className="mb-4 text-2xl font-bold">{heading}</h2>
                <ul>
                  {list.map((c) => (
                    <li key={c.id} className="flex flex-wrap items-center justify-between gap-3 border-t border-line py-4">
                      <div>
                        <p className={`font-semibold ${status === "active" ? "text-xl" : ""}`}>{c.title}</p>
                        <p className="text-muted">{c.issuer}{c.date_label && c.date_label !== statusLabel[c.status] ? `, ${c.date_label}` : ""}</p>
                      </div>
                      <span className={`rounded px-3 py-1 text-sm font-semibold ${badge[c.status]}`}>{statusLabel[c.status]}</span>
                    </li>
                  ))}
                </ul>
              </Reveal>
            </section>
          );
        })}
      </div>
    </>
  );
}
