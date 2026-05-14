// Snapshot of @calvin8miles/geo-lint's 24 rule metadata for the methodology page.
// Kept manually in sync with packages/geo-lint/src/rules/*.ts to avoid pulling
// cheerio + node:fs into the web bundle.

export type Severity = "critical" | "high" | "medium" | "low";
export type Category =
  | "discoverability"
  | "schema"
  | "answerability"
  | "trust"
  | "structure"
  | "agent-readiness";

export interface Rule {
  id: string;
  number: number;
  title: string;
  description: string;
  category: Category;
  weight: number;
  severity: Severity;
  autoFixable: boolean;
}

export const ALL_RULES: Rule[] = [
  { number: 1, id: "llms_txt_exists", title: "/llms.txt exists at site root", description: "Publishes a top-level llms.txt manifest so AI agents can quickly index the site's purpose, key URLs, and policies. Modeled on the llmstxt.org draft.", category: "agent-readiness", weight: 8, severity: "critical", autoFixable: true },
  { number: 2, id: "llms_full_txt_exists", title: "/llms-full.txt exists (long-form context for agents)", description: "Complements /llms.txt with the full prose context — product description, FAQs, key docs concatenated. Agents fetch this when they need depth.", category: "agent-readiness", weight: 4, severity: "medium", autoFixable: false },
  { number: 3, id: "homepage_clarity", title: "Homepage clearly states what the product is in the first 200 characters", description: "Generative engines extract a 1–2 sentence summary from the top of the page. If the hero is ambiguous, the agent will paraphrase incorrectly. Warning-only — not a hard fail.", category: "answerability", weight: 4, severity: "medium", autoFixable: false },
  { number: 4, id: "software_application_schema", title: "SoftwareApplication / WebApplication JSON-LD schema is present", description: "AI coding agents disambiguate products by entity type. A SoftwareApplication / WebApplication block with name, applicationCategory, operatingSystem, and offers is the strongest signal that a URL represents a tool.", category: "schema", weight: 7, severity: "high", autoFixable: false },
  { number: 5, id: "organization_schema", title: "Organization (or LocalBusiness) schema is present", description: "Anchors the brand entity so agents can reliably attribute mentions back to your organization.", category: "schema", weight: 5, severity: "high", autoFixable: false },
  { number: 6, id: "article_or_product_schema", title: "Page-type schema present (Article, Product, or SoftwareApplication)", description: "Every page should declare its primary entity type so agents know whether they're looking at a blog post, a docs page, a product, or a tool.", category: "schema", weight: 4, severity: "medium", autoFixable: false },
  { number: 7, id: "faq_schema", title: "FAQPage / QAPage schema where appropriate", description: "Answer engines disproportionately cite Q&A blocks. Even a 3-question FAQPage at the bottom of the homepage materially increases citation rate.", category: "answerability", weight: 4, severity: "medium", autoFixable: false },
  { number: 8, id: "breadcrumb_schema", title: "BreadcrumbList schema present", description: "Helps agents and search engines reconstruct site hierarchy and produce richer answer formatting.", category: "schema", weight: 2, severity: "low", autoFixable: false },
  { number: 9, id: "agent_answer_endpoint", title: "/.well-known/agent-answer endpoint exists", description: "Exposes a stable, machine-readable summary at /.well-known/agent-answer.json that agents can hit instead of scraping HTML. Includes product name, one-line pitch, primary use cases, install URL, and pricing.", category: "agent-readiness", weight: 6, severity: "high", autoFixable: true },
  { number: 10, id: "sitemap_xml_exists", title: "/sitemap.xml exists and is referenced from robots.txt", description: "AI crawlers fall back to sitemap.xml when llms.txt is absent. It also gives them an authoritative list of URLs to fetch.", category: "discoverability", weight: 4, severity: "medium", autoFixable: false },
  { number: 11, id: "robots_txt_ai_bots", title: "robots.txt explicitly allows AI agent crawlers", description: "Most stacks default to blocking or omitting GPTBot, ClaudeBot, PerplexityBot, Google-Extended, etc. If those agents are disallowed (or implicitly disallowed by a wildcard disallow with no override), the product is invisible to AI engines.", category: "agent-readiness", weight: 10, severity: "critical", autoFixable: true },
  { number: 12, id: "use_case_mapping", title: "Publishes a machine-readable use-case map", description: "Agents recommend products by matching user intent to a product's stated use cases. Sites must publish a use-case map either in /.well-known/agent-answer.json (use_cases[]) or in a dedicated section on the homepage covering ≥3 distinct intents.", category: "agent-readiness", weight: 5, severity: "high", autoFixable: true },
  { number: 13, id: "canonical_url", title: "Page declares a canonical URL", description: "Prevents agents from citing duplicate URLs (preview, query-string variants) instead of the canonical page.", category: "discoverability", weight: 3, severity: "medium", autoFixable: false },
  { number: 14, id: "meta_description", title: "Quality meta description (70–180 chars)", description: "Many AI engines fall back to meta description when extracting a one-line product summary.", category: "discoverability", weight: 3, severity: "medium", autoFixable: false },
  { number: 15, id: "open_graph_tags", title: "Open Graph tags (title, description, image, url, type)", description: "OG metadata is the canonical preview source for chat surfaces — when an agent links to your site, Claude/ChatGPT render the OG card.", category: "discoverability", weight: 3, severity: "medium", autoFixable: false },
  { number: 16, id: "twitter_card", title: "Twitter Card metadata present", description: "Improves preview cards when agents share links on X/Twitter and in some chat clients.", category: "discoverability", weight: 2, severity: "low", autoFixable: false },
  { number: 17, id: "heading_hierarchy", title: "Single H1 and at least two H2 subheadings", description: "Agents extract section structure from headings. A page with no H2s reads as a single undifferentiated wall of text.", category: "structure", weight: 3, severity: "medium", autoFixable: false },
  { number: 18, id: "internal_link_density", title: "Internal links connect related pages", description: "Crawlers find new pages by following internal links. A page with zero internal links is an orphan to most crawlers.", category: "discoverability", weight: 2, severity: "low", autoFixable: false },
  { number: 19, id: "external_citations", title: "Outbound links to authoritative sources", description: "Pages that cite at least one external authoritative source rank as more trustworthy in AI engines' downstream evaluation.", category: "trust", weight: 2, severity: "low", autoFixable: false },
  { number: 20, id: "image_alt_text", title: "Images have alt text", description: "Alt text feeds multimodal agents and accessibility tools — and improves text-only extraction.", category: "structure", weight: 2, severity: "low", autoFixable: false },
  { number: 21, id: "publication_date_exposed", title: "Page exposes a publication / updated date", description: "AI engines prefer time-anchored facts. Pages without a visible date are demoted in retrieval.", category: "trust", weight: 2, severity: "low", autoFixable: false },
  { number: 22, id: "author_byline_exposed", title: "Author / Person entity is exposed", description: "E-E-A-T: agents penalize anonymous content. Even a Person schema with name and link is enough.", category: "trust", weight: 2, severity: "low", autoFixable: false },
  { number: 23, id: "mobile_viewport", title: "Mobile viewport meta tag present", description: "Required for most modern crawlers and for previews to render correctly.", category: "structure", weight: 1, severity: "low", autoFixable: false },
  { number: 24, id: "https_enforced", title: "HTTPS is enforced", description: "Almost all AI crawlers will skip HTTP-only origins or downgrade them in retrieval. HSTS is a strong signal.", category: "trust", weight: 2, severity: "low", autoFixable: false },
];
