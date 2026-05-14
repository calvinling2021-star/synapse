export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ??
  "https://runsynapse.dev";

export const SITE_NAME = "Synapse";
export const SITE_TAGLINE = "The GEO growth layer every new product runs before launching.";

export const NAV = [
  { href: "/install", label: "Install" },
  { href: "/guide", label: "Guide" },
  { href: "/leaderboard", label: "Leaderboard" },
  { href: "/discover", label: "Discover" },
  { href: "/corpus", label: "Corpus" },
  { href: "/methodology", label: "Methodology" },
] as const;
