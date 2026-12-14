"use client";
import { motion } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const links = [
  ["/", "Home"],
  ["/about", "About"],
  ["/skills", "Skills"],
  ["/experience", "Experience"],
  ["/projects", "SOC lab"],
  ["/certifications", "Certifications"],
  ["/education", "Education"],
  ["/personal-projects", "Projects"],
  ["/contact", "Contact"],
] as const;

function toggleTheme() {
  const dark = document.documentElement.classList.toggle("dark");
  try {
    localStorage.setItem("theme", dark ? "dark" : "light");
  } catch {}
}

export function Nav({ name }: { name: string }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/95 backdrop-blur">
      <div className="wrap flex min-h-16 items-center justify-between gap-4 !max-w-7xl">
        <Link href="/" className="font-display text-lg font-bold whitespace-nowrap">
          <span aria-hidden className="mr-2 inline-block size-3 bg-accent" />
          {name}
        </Link>
        <div className="flex items-center gap-2 xl:order-2">
          <button type="button" onClick={toggleTheme} className="btn-ghost !min-h-10 !px-3 text-sm" aria-label="Switch between light and dark theme">
            <span className="dark:hidden">Dark</span>
            <span className="hidden dark:inline">Light</span>
          </button>
          <button type="button" className="btn-ghost !min-h-10 !px-3 text-sm xl:hidden" aria-expanded={open} aria-controls="site-nav" onClick={() => setOpen(!open)}>
            {open ? "Close" : "Menu"}
          </button>
        </div>
        <nav
          id="site-nav"
          aria-label="Main"
          className={`${open ? "flex" : "hidden"} absolute inset-x-0 top-full max-h-[75vh] flex-col overflow-auto border-b border-line bg-bg p-4 xl:static xl:ml-auto xl:flex xl:flex-row xl:border-0 xl:p-0`}
        >
          {links.map(([href, label]) => {
            const active = path === href;
            return (
              <Link
                key={href}
                href={href}
                onClick={() => setOpen(false)}
                aria-current={active ? "page" : undefined}
                className={`relative px-3 py-2 text-sm font-medium ${active ? "text-ink" : "text-muted hover:text-ink"}`}
              >
                {label}
                {active && <motion.span layoutId="nav-mark" className="absolute inset-x-3 bottom-0 h-0.5 bg-accent" />}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
