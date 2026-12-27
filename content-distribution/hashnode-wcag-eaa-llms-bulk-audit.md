Most web, SEO, and accessibility agencies enriching prospect lists in **Clay**, **n8n**, or **Make** make the same expensive mistake: they spin up a full **headless Chromium** container just to inspect basic WCAG 2.2 accessibility gaps, EU European Accessibility Act (EAA) readiness, or AI crawler visibility.

For 1,000 prospect domains, Chromium means slow cold starts, heavy memory usage, high proxy burn, and frequent timeouts.

In practice, **the highest-converting B2B outreach signals live straight inside the raw HTML response, `/robots.txt`, and `/llms.txt`**—and can be audited in **pure HTTP + Cheerio inside 256 MB RAM** in ~1–2 seconds per site.

---

## The 18 High-Signal Static Checks (WCAG 2.2 / EU EAA / US ADA)

Without rendering a single pixel, static DOM analysis cleanly catches the violations most frequently flagged in automated US ADA and EU EAA pre-audits:

- **Critical (Level A/AA)**: `html-has-lang` (3.1.1), `meta-viewport-zoom` (`user-scalable=no` / `maximum-scale=1` blocking low-vision zoom, 1.4.4), `image-alt` (1.1.1), `button-name` (4.1.2), and `form-label` (1.3.1 / 3.3.2).
- **Serious**: `document-title` (2.4.2), `link-name` (2.4.4), `iframe-title` (4.1.2), `duplicate-ids` (4.1.1), `autoplay-media` without `muted` (1.4.2), and non-HTTPS URLs.
- **Moderate / EU EAA**: missing `<main>` landmark, missing **Skip to main content** link (2.4.1), missing or multiple `<h1>`, skipped heading levels (`h1 -> h3`), positive `tabindex > 0`, data tables missing `<th>`, and **no Accessibility Statement link** (`/accessibility`, `barrierefreiheit`, `accessibilité`, etc.—a clear EU EAA readiness signal).

## Adding AI-Crawler & GEO Readiness (`/robots.txt` + `/llms.txt` + Schema)

Agencies increasingly pitch **GEO / AI search visibility** alongside accessibility fixes. Fetching two tiny plain-text endpoints in parallel with the homepage immediately tells you:

1. Whether **`robots.txt`** accidentally blocks `GPTBot`, `ClaudeBot`, `PerplexityBot`, or `OAI-SearchBot`.
2. Whether the site publishes **`/llms.txt`** for LLM discovery.
3. Whether **JSON-LD structured data**, meta description, canonical URL, and OpenGraph tags are present.
4. Which **CMS / e-commerce stack** the prospect runs (`Shopify`, `WooCommerce`, `WordPress`, `Webflow`, `Wix`, `Squarespace`, `Magento`, `Next.js`, `Astro`, `Cloudflare`) plus clean public contact emails (filtering out `.png`/`.svg` false positives like `icon@2x.png`).

---

## Real Case Study: Taking `packcrop.com` From `92 / 80` to `100 / 100`

We ran our own bulk auditor against our sister tool site **[PackCrop](https://packcrop.com)** (a 105-page browser-local shipping label and packaging utility site). On the first live cloud pass (completed in **2 seconds** at negligible compute):

- **`complianceScore`: `92/100`** — zero critical or serious bugs, **but** it flagged two real moderate gaps: no keyboard `skip-link` and no `/accessibility` statement link.
- **`aiReadinessScore`: `80/100`** — valid `robots.txt` and `WebApplication` JSON-LD were present, **but** `/llms.txt` returned 404.

Adding three small fixes—a Tailwind `sr-only focus:not-sr-only` skip link in `BaseLayout.astro`, a concise `/accessibility` statement page, and a structured `/llms.txt` tool index—brought the site straight to **`100/100` WCAG/EAA static compliance** and **`100/100` AI-crawler readiness**.

---

## Open-Source Code & Hosted API / MCP Tool

If you want to run bulk accessibility + EU EAA + AI-readiness audits inside **Clay**, **n8n**, or an **AI agent via MCP**:

- **Hosted Pay-Per-Event Actor**: [WCAG 2.2 / EU EAA / ADA & AI-Readiness Bulk Website Auditor on Apify](https://apify.com/sequined_antechinus_pte/wcag-eaa-ada-compliance-auditor) — **`$0.01` per successfully audited page** (zero charge for failed or unreachable URLs), returning typed JSON plus a ready-to-send 2-sentence `agencyPitchSummary`.
- **Open-Source Repo (MIT)**: [sikuaiwuBoy/wcag-eaa-ada-compliance-auditor](https://github.com/sikuaiwuBoy/wcag-eaa-ada-compliance-auditor)
- **Live Example Site**: [PackCrop — Zero-Upload Shipping Label & Packaging Tools](https://packcrop.com)

*Disclaimer: Automated static HTML checks identify common WCAG 2.2 AA, EU EAA, and US ADA indicators quickly at scale, but do not replace manual screen-reader testing or legal compliance advice.*
