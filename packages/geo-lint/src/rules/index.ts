import type { Rule } from "../types.js";
import { rule as r01 } from "./rule_01_llms_txt_exists.js";
import { rule as r02 } from "./rule_02_llms_full_txt_exists.js";
import { rule as r03 } from "./rule_03_homepage_clarity.js";
import { rule as r04 } from "./rule_04_software_application_schema.js";
import { rule as r05 } from "./rule_05_organization_schema.js";
import { rule as r06 } from "./rule_06_article_or_product_schema.js";
import { rule as r07 } from "./rule_07_faq_schema.js";
import { rule as r08 } from "./rule_08_breadcrumb_schema.js";
import { rule as r09 } from "./rule_09_agent_answer_endpoint.js";
import { rule as r10 } from "./rule_10_sitemap_xml.js";
import { rule as r11 } from "./rule_11_robots_txt_ai_bots.js";
import { rule as r12 } from "./rule_12_use_case_mapping.js";
import { rule as r13 } from "./rule_13_canonical_url.js";
import { rule as r14 } from "./rule_14_meta_description.js";
import { rule as r15 } from "./rule_15_open_graph.js";
import { rule as r16 } from "./rule_16_twitter_card.js";
import { rule as r17 } from "./rule_17_heading_hierarchy.js";
import { rule as r18 } from "./rule_18_internal_link_density.js";
import { rule as r19 } from "./rule_19_external_citations.js";
import { rule as r20 } from "./rule_20_image_alt_text.js";
import { rule as r21 } from "./rule_21_publication_date.js";
import { rule as r22 } from "./rule_22_author_byline.js";
import { rule as r23 } from "./rule_23_mobile_viewport.js";
import { rule as r24 } from "./rule_24_https_enforced.js";

export const ALL_RULES: Rule[] = [
  r01, r02, r03, r04, r05, r06, r07, r08,
  r09, r10, r11, r12, r13, r14, r15, r16,
  r17, r18, r19, r20, r21, r22, r23, r24,
];

export function rulesByCategory(): Record<string, Rule[]> {
  const out: Record<string, Rule[]> = {};
  for (const r of ALL_RULES) {
    (out[r.category] ??= []).push(r);
  }
  return out;
}
