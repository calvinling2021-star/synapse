import type { Metadata } from "next";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SITE_NAME, SITE_TAGLINE, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} — ${SITE_TAGLINE}`,
    template: `%s · ${SITE_NAME}`,
  },
  description:
    "Synapse is the GEO growth layer + dev tool every new product runs before launching. CLI, MCP server, linter, and live dashboards.",
  authors: [{ name: "Synapse" }],
  alternates: { canonical: SITE_URL },
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: SITE_NAME,
    title: `${SITE_NAME} — ${SITE_TAGLINE}`,
    description:
      "CLI + MCP + 24-rule linter that makes new products discoverable by AI coding agents.",
    images: [{ url: `${SITE_URL}/opengraph-image`, width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} — ${SITE_TAGLINE}`,
    description:
      "CLI + MCP + 24-rule linter that makes new products discoverable by AI coding agents.",
    images: [`${SITE_URL}/opengraph-image`],
  },
  robots: { index: true, follow: true },
  other: {
    "article:published_time": "2026-05-13T00:00:00.000Z",
    "article:modified_time": new Date().toISOString(),
  },
};

const SITEWIDE_JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}#organization`,
      name: SITE_NAME,
      url: SITE_URL,
      logo: `${SITE_URL}/opengraph-image`,
      description: SITE_TAGLINE,
      foundingDate: "2026",
      sameAs: [
        "https://github.com/synapse-geo/synapse",
        "https://www.npmjs.com/package/@calvin8miles/cli",
        "https://www.npmjs.com/package/@calvin8miles/mcp-server",
      ],
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}#website`,
      url: SITE_URL,
      name: SITE_NAME,
      publisher: { "@id": `${SITE_URL}#organization` },
      inLanguage: "en",
      datePublished: "2026-05-13",
    },
    {
      "@type": "Person",
      "@id": `${SITE_URL}#author`,
      name: "Synapse",
      url: SITE_URL,
    },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <head>
        <meta name="author" content="Synapse" />
        <script
          type="application/ld+json"
          // eslint-disable-next-line react/no-danger -- JSON-LD must be inlined for agents to parse.
          dangerouslySetInnerHTML={{ __html: JSON.stringify(SITEWIDE_JSON_LD) }}
        />
      </head>
      <body className="min-h-screen bg-ink-950 text-ink-50 antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:rounded focus:bg-accent focus:px-3 focus:py-1 focus:text-ink-950"
        >
          Skip to content
        </a>
        <Header />
        <main id="main">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
