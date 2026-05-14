import Link from "next/link";
import { NAV, SITE_NAME } from "@/lib/site";

export function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-ink-800/80 bg-ink-950/70 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center gap-2">
          <span aria-hidden="true" className="inline-block h-2.5 w-2.5 rounded-full bg-accent shadow-[0_0_18px_4px_rgba(34,211,238,0.45)]" />
          <span className="font-semibold tracking-tight">{SITE_NAME}</span>
        </Link>
        <nav aria-label="Primary" className="hidden gap-6 text-sm text-ink-400 md:flex">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="transition-colors hover:text-ink-50">
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <Link
            href="/install"
            className="rounded-md border border-ink-800 px-3 py-1.5 text-sm font-medium text-ink-100 transition-colors hover:border-accent hover:text-accent"
          >
            Install
          </Link>
        </div>
      </div>
    </header>
  );
}
