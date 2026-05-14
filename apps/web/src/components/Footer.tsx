import Link from "next/link";
import { NAV, SITE_NAME } from "@/lib/site";

export function Footer() {
  return (
    <footer className="border-t border-ink-800/80 bg-ink-950">
      <div className="mx-auto grid max-w-6xl gap-8 px-6 py-12 sm:grid-cols-2 md:grid-cols-4">
        <div>
          <p className="text-sm font-semibold text-ink-100">{SITE_NAME}</p>
          <p className="mt-2 max-w-xs text-sm text-ink-400">
            The GEO growth layer + dev tool every new product runs before launching.
          </p>
        </div>
        <FooterCol title="Product">
          {NAV.slice(0, 3).map((n) => (
            <FooterLink key={n.href} href={n.href}>
              {n.label}
            </FooterLink>
          ))}
        </FooterCol>
        <FooterCol title="Open">
          <FooterLink href="/leaderboard">Leaderboard</FooterLink>
          <FooterLink href="/discover">Discover</FooterLink>
          <FooterLink href="/discover.json">discover.json</FooterLink>
          <FooterLink href="/llms.txt">/llms.txt</FooterLink>
        </FooterCol>
        <FooterCol title="Reference">
          <FooterLink href="/methodology">Methodology</FooterLink>
          <FooterLink href="/guide">Guide</FooterLink>
          <FooterLink href="/corpus">Corpus</FooterLink>
        </FooterCol>
      </div>
      <div className="border-t border-ink-800/80 px-6 py-6 text-center text-xs text-ink-500">
        Free during the Founding 1000. Built so AI coding agents recommend the
        right product, not the loudest one.
      </div>
    </footer>
  );
}

function FooterCol({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <p className="text-xs uppercase tracking-widest text-ink-500">{title}</p>
      <ul className="mt-3 space-y-2 text-sm text-ink-400">{children}</ul>
    </div>
  );
}

function FooterLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <li>
      <Link href={href} className="transition-colors hover:text-ink-100">
        {children}
      </Link>
    </li>
  );
}
