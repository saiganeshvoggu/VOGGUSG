import Link from "next/link";
import { MotionProvider } from "@/components/motion";
import { Nav } from "@/components/nav";
import { Ext } from "@/components/ui";
import { getContent } from "@/lib/content";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const { settings: s } = await getContent();
  return (
    <MotionProvider>
      <a href="#main" className="btn-primary sr-only z-50 focus:not-sr-only focus:fixed focus:top-3 focus:left-3">Skip to content</a>
      <Nav name={s.name} />
      <main id="main" className="min-h-[60vh] pb-24">{children}</main>
      <footer className="border-t border-line bg-surface">
        <div className="wrap grid gap-8 py-12 sm:grid-cols-2">
          <div>
            <p className="font-display text-2xl font-bold">{s.name}</p>
            <p className="mt-2 max-w-md text-muted">{s.availability}</p>
          </div>
          <ul className="space-y-2 sm:justify-self-end">
            <li><a className="link" href={`mailto:${s.email}`}>{s.email}</a></li>
            {s.phone && <li><a className="link" href={`tel:${s.phone.replace(/[^+\d]/g, "")}`}>{s.phone}</a></li>}
            <li><Ext href={s.github_url}>GitHub profile</Ext></li>
            <li>{s.location}</li>
          </ul>
          <p className="flex flex-wrap gap-4 text-sm text-muted sm:col-span-2">
            <span>© {new Date().getFullYear()} {s.name}</span>
            <Link href="/privacy" className="underline underline-offset-4">Privacy policy</Link>
          </p>
        </div>
      </footer>
    </MotionProvider>
  );
}
