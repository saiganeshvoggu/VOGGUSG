import Image from "next/image";
import { notFound } from "next/navigation";
import { ActionButton, ActionForm } from "@/components/admin";
import { mediaUrl } from "@/components/ui";
import { requireAdmin } from "@/lib/auth";
import { entitySchemas, type Entity } from "@/lib/validation";
import { addImage, deleteRow, removeImage, saveRow } from "../../../actions";

type Kind = "text" | "area" | "lines" | "date" | "number" | "url" | "check" | string[];
type Field = [name: string, label: string, kind: Kind];
type Row = Record<string, unknown> & { id: string; visible: boolean; images?: string[] };

const common: Field[] = [["sort_order", "Order (lower shows first)", "number"], ["visible", "Show on the public site", "check"]];
const config: Record<Entity, { title: string; label: string; fields: Field[] }> = {
  experience: { title: "Experience", label: "role", fields: [["role", "Role", "text"], ["company", "Company", "text"], ["start_date", "Start date", "date"], ["end_date", "End date (empty means present)", "date"], ["bullets", "Responsibilities, one per line", "lines"], ...common] },
  projects: { title: "Projects", label: "title", fields: [["category", "Page", ["soc", "personal"]], ["title", "Title", "text"], ["description", "Description", "area"], ["highlights", "Highlights, one per line", "lines"], ["tags", "Topics, comma separated", "text"], ["repo_url", "GitHub link", "url"], ["docs_url", "Documentation link", "url"], ["featured", "Feature on the homepage", "check"], ...common] },
  skill_groups: { title: "Skills", label: "name", fields: [["name", "Group", "text"], ["items", "Skills", "area"], ...common] },
  certifications: { title: "Certifications", label: "title", fields: [["title", "Title", "text"], ["issuer", "Issuer", "text"], ["status", "Status", ["active", "in_progress", "completed", "expired"]], ["date_label", "Dates, as shown", "text"], ...common] },
  education: { title: "Education", label: "qualification", fields: [["qualification", "Qualification", "text"], ["institution", "Institution", "text"], ["date_label", "Date, as shown", "text"], ...common] },
};

function Fields({ fields, row, nextOrder }: { fields: Field[]; row?: Row; nextOrder: number }) {
  return fields.map(([name, label, kind]) => {
    const raw = row?.[name] ?? (name === "sort_order" ? nextOrder : "");
    const value = Array.isArray(raw) ? raw.join(kind === "lines" ? "\n" : ", ") : String(raw);
    if (kind === "check")
      return (
        <label key={name} className="flex items-center gap-2 font-medium">
          <input type="checkbox" name={name} defaultChecked={row ? Boolean(row[name]) : name === "visible"} className="size-5 accent-[#f26a1b]" />
          {label}
        </label>
      );
    return (
      <label key={name} className="block font-medium">
        {label}
        {Array.isArray(kind) ? (
          <select className="field" name={name} defaultValue={value || kind[0]}>
            {kind.map((o) => <option key={o} value={o}>{o.replace("_", " ")}</option>)}
          </select>
        ) : kind === "area" || kind === "lines" ? (
          <textarea className="field" name={name} rows={kind === "lines" ? 8 : 3} defaultValue={value} />
        ) : (
          <input className="field" name={name} type={kind} defaultValue={value} min={kind === "number" ? 0 : undefined} />
        )}
      </label>
    );
  });
}

export default async function EntityPage({ params }: { params: Promise<{ entity: string }> }) {
  const { entity } = await params;
  if (!Object.hasOwn(entitySchemas, entity)) notFound();
  const db = await requireAdmin();
  const { title, label, fields } = config[entity as Entity];
  const { data, error } = await db.from(entity).select("*").order("sort_order");
  if (error) throw new Error(error.message);
  const rows = data as Row[];
  const nextOrder = rows.reduce((max, r) => Math.max(max, Number(r.sort_order) + 1), 0);

  return (
    <div className="max-w-3xl">
      <h1 className="mb-6 text-3xl font-bold">{title}</h1>
      {rows.map((row) => (
        <details key={row.id} className="border-t border-line py-3">
          <summary className="cursor-pointer py-1 font-semibold">
            {String(row[label])} {!row.visible && <span className="ml-2 rounded bg-surface px-2 py-0.5 text-sm">Hidden</span>}
          </summary>
          <div className="space-y-5 py-4">
            <ActionForm action={saveRow.bind(null, entity, row.id)} submit="Save changes">
              <Fields fields={fields} row={row} nextOrder={nextOrder} />
            </ActionForm>
            {entity === "projects" && (
              <div className="space-y-4 rounded-lg bg-surface p-4">
                <p className="font-semibold">Images and screenshots</p>
                <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                  {row.images?.map((path, i) => (
                    <li key={path} className="space-y-2">
                      <Image src={mediaUrl(path)} alt={`Image ${i + 1}`} width={320} height={200} className="aspect-[16/10] rounded object-cover" />
                      <ActionButton action={removeImage.bind(null, row.id, path)} label="Remove image" confirm="Remove this image?" />
                    </li>
                  ))}
                </ul>
                <ActionForm action={addImage.bind(null, row.id)} submit="Upload image" resetOnOk>
                  <label className="block font-medium">PNG, JPG or WebP, up to 4 MB. Redact anything sensitive first.
                    <input className="field" type="file" name="file" accept="image/png,image/jpeg,image/webp" required />
                  </label>
                </ActionForm>
              </div>
            )}
            <ActionButton action={deleteRow.bind(null, entity, row.id)} label="Delete item" confirm={`Delete "${String(row[label])}"? This cannot be undone.`} />
          </div>
        </details>
      ))}
      <section className="mt-10 rounded-lg border border-line p-5">
        <h2 className="mb-4 text-xl font-semibold">Add new</h2>
        <ActionForm key={nextOrder} action={saveRow.bind(null, entity, null)} submit="Add item">
          <Fields fields={fields} nextOrder={nextOrder} />
        </ActionForm>
      </section>
    </div>
  );
}
