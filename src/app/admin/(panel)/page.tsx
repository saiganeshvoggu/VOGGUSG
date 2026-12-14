import { ActionForm } from "@/components/admin";
import { requireAdmin } from "@/lib/auth";
import { seed } from "@/lib/seed";
import type { Settings } from "@/lib/types";
import { saveSettings, uploadResume } from "../actions";

type Field = [keyof Settings, string, ("area" | "email" | "url")?];
const sections: [string, Field[]][] = [
  ["Profile and contact", [["name", "Name"], ["headline", "Professional headline"], ["location", "Location"], ["email", "Email", "email"], ["phone", "Phone (leave empty to hide)"], ["github_url", "GitHub profile", "url"], ["portfolio_repo_url", "SOC portfolio repository", "url"]]],
  ["Homepage", [["hero_title", "Main heading"], ["hero_intro", "Introduction", "area"], ["availability", "Availability line", "area"]]],
  ["About", [["summary", "Professional summary (blank line between paragraphs)", "area"], ["learning", "Additional learning"]]],
  ["Search and sharing", [["seo_title", "Page title (up to 70 characters)"], ["seo_description", "Description (up to 180 characters)", "area"]]],
];

export default async function AdminSettings() {
  const db = await requireAdmin();
  const { data, error } = await db.from("site_settings").select("*").eq("id", 1).maybeSingle();
  if (error) throw new Error(error.message);
  const s: Settings = data ?? seed.settings;

  return (
    <div className="grid gap-12 lg:grid-cols-[1.7fr_1fr]">
      <ActionForm action={saveSettings} submit="Save changes">
        {sections.map(([title, fields]) => (
          <fieldset key={title} className="space-y-4 border-t border-line pt-4">
            <legend className="pr-3 font-display text-xl font-semibold">{title}</legend>
            {fields.map(([name, label, kind]) => (
              <label key={name} className="block font-medium">
                {label}
                {kind === "area" ? (
                  <textarea className="field" name={name} rows={name === "summary" ? 12 : 3} defaultValue={s[name] ?? ""} />
                ) : (
                  <input className="field" name={name} type={kind ?? "text"} defaultValue={s[name] ?? ""} />
                )}
              </label>
            ))}
          </fieldset>
        ))}
      </ActionForm>
      <section className="h-fit rounded-lg bg-surface p-6">
        <h2 className="text-xl font-semibold">Resume PDF</h2>
        <p className="my-3">
          {s.resume_path ? "Your uploaded resume is live." : "The bundled starter resume is live."}{" "}
          <a className="link" href="/resume">Download the current file</a>
        </p>
        <ActionForm action={uploadResume} submit="Upload and replace" resetOnOk>
          <label className="block font-medium">PDF, up to 4 MB<input className="field" type="file" name="file" accept="application/pdf" required /></label>
        </ActionForm>
      </section>
    </div>
  );
}
