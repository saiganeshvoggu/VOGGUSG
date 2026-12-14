import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { logout } from "../actions";

const links = [
  ["/admin", "Profile, homepage, SEO and resume"],
  ["/admin/content/experience", "Experience"],
  ["/admin/content/projects", "Projects"],
  ["/admin/content/skill_groups", "Skills"],
  ["/admin/content/certifications", "Certifications"],
  ["/admin/content/education", "Education"],
  ["/admin/messages", "Messages"],
] as const;

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <>
      <header className="mb-8 border-b border-line pb-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="font-display text-2xl font-bold">Site admin</p>
          <div className="flex gap-3">
            <Link href="/" className="btn-ghost text-sm">View site</Link>
            <form action={logout}><button className="btn-ghost text-sm">Sign out</button></form>
          </div>
        </div>
        <nav aria-label="Admin" className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
          {links.map(([href, label]) => <Link key={href} href={href} className="link">{label}</Link>)}
        </nav>
      </header>
      <main>{children}</main>
    </>
  );
}
