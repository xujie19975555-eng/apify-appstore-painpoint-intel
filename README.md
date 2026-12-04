# App Store Reviews & Pain-Point Scraper

> **Run in the cloud (no setup):** [Try free on Apify Store](https://apify.com/reccen/apify-appstore-painpoint-intel) — Apify's free `$5/month` tier covers ~1,600+ pain-point reviews/month with zero proxy cost.

Extract structured **1-3 star Apple App Store reviews, churn signals, competitor mentions, and feature requests** directly from Apple's public iTunes Search & Customer Reviews RSS feeds—**zero residential proxies, zero logins, zero CAPTCHAs**.

Built for SaaS founders, product managers, indie hackers, ASO teams, and AI agents turning real competitor user complaints into validated product opportunities.

---

## Why Use This Actor?

- **Zero Proxy & Fast Runtime:** Queries public Apple iTunes endpoints directly in 2–4 seconds per run (`~$0.001` platform compute).
- **Automated Pain-Point Taxonomy:** Classifies every 1–3★ review into structured categories (`pricing_paywall`, `bugs_crashes`, `sync_performance`, `ux_redesign`, `auth_account`, `customer_support`, `ads_bloat`, `missing_feature`).
- **Churn & Competitor Switch Detection:** Flags explicit cancellation, refund, uninstall, and migration mentions (`competitorsMentioned`) with a 1–100 `severityScore`.
- **Aggregated `SUMMARY` Report:** Writes a per-app & per-country JSON summary to the default Key-Value Store (`SUMMARY`) alongside individual dataset items.

## Use Cases

- **Competitor Teardown & Win-Back Campaigns:** Find exactly why paying users churn from competing iOS apps and which alternatives they adopt.
- **SaaS & Micro-SaaS Ideation:** Discover underserved feature requests and recurring paywall backlash across top App Store categories.
- **Release & ASO Monitoring:** Track sentiment drops and bug spikes across storefronts (`us`, `gb`, `ca`, `au`, `de`) right after app updates.
- **AI Agent / MCP Workflows:** Feed clean pain-point JSON directly into Claude, Cursor, LangGraph, or Apify MCP pipelines.

## Input Configuration

Provide either `appIds` (numeric trackId, App Store URL, or app name) or `searchTerms` to auto-discover apps across target `countries`.

| Field | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `appIds` | `string[]` | `["1232780281"]` | Numeric Apple trackIds, full App Store URLs, or app names. |
| `searchTerms` | `string[]` | `[]` | Keywords (e.g. `"invoice tracker"`) to auto-discover matching apps. |
| `countries` | `string[]` | `["us"]` | Two-letter App Store storefront codes (`us`, `gb`, `ca`, `au`, `de`). |
| `maxRating` | `integer` | `3` | Keep reviews with rating `<= maxRating` (`1` to `5`). |
| `maxPagesPerApp` | `integer` | `3` | RSS pages per app & storefront (`1–10`, up to `50` reviews/page). |
| `maxAppsPerSearch` | `integer` | `3` | Max matching apps resolved per `searchTerms` query (`1–10`). |
| `churnOnly` | `boolean` | `false` | Export only reviews containing explicit churn or competitor-switch signals. |

### Example Input

```json
{
  "appIds": ["1232780281"],
  "countries": ["us", "gb"],
  "maxRating": 3,
  "maxPagesPerApp": 3,
  "churnOnly": false
}
```

## Output Format

Each dataset item represents one classified App Store review, and the run writes an aggregated per-app summary to the Key-Value Store key `SUMMARY`.

### Example Dataset Record

```json
{
  "reviewId": "11892345102",
  "appId": "1232780281",
  "appName": "Notion: Notes, Tasks, AI",
  "country": "us",
  "rating": 1,
  "title": "Sync issues and subscription cost",
  "content": "Keeps losing offline notes and pricing jumped again. Switched to Obsidian.",
  "version": "2.41.0",
  "updatedAt": "2026-11-28T14:22:00Z",
  "painCategories": ["pricing_paywall", "bugs_crashes", "sync_performance"],
  "churnSignal": true,
  "competitorsMentioned": ["Obsidian"],
  "featureRequest": false,
  "severityScore": 100
}
```

## Pricing

This Actor uses **Pay-Per-Event (PPE)** pricing—you only pay for successfully exported pain-point reviews plus a small run initialization fee (no hidden proxy charges):

| Event | Base Price | Discounted (Up to Gold) | Description |
| :--- | :--- | :--- | :--- |
| `actor-start` | `$0.02` / run | Store discounts apply | Charged once per Actor run start. |
| `review-analyzed` | `$0.003` / review (`$3.00` / 1k) | Down to `$2.10` / 1k | Charged per enriched review pushed to dataset. |

*Example: Extracting `100` classified 1–3★ reviews costs `$0.32` at base rates (or less on paid Apify plans).*

## Integrations & Automation

Export results as **JSON, CSV, Excel, XML, or RSS**, or trigger automated pipelines via the **Apify REST API**, **Apify MCP Server**, **n8n**, **Make**, **Zapier**, or **Clay**.

## FAQ & Limitations

- **How many reviews can Apple RSS return per app?** Apple's public Customer Reviews RSS endpoint exposes up to 10 pages (`500` most recent reviews) per `appId` and `country` storefront.
- **Does this work without proxies?** Yes—both iTunes Search and Apple RSS/StoreFront endpoints run reliably on standard Apify Cloud compute without residential proxies.
- **What if I set `maxRating` to 5?** All star ratings (`1–5`) are exported with full pain, feature-request, and competitor tagging.

## More Zero-Proxy B2B Data Actors

- [App Store Reviews & Pain-Point Scraper](https://apify.com/reccen/apify-appstore-painpoint-intel) — 1-3★ iOS complaints, churn signals & competitor switches
- [ATS Jobs & Hiring Intent API (Greenhouse, Lever & Ashby)](https://apify.com/reccen/apify-ats-jobs-intel) — Open roles, salary bands, tech stack & hiring velocity
- [Shopify Products, Pricing & Stock Monitor](https://apify.com/reccen/apify-shopify-products-intel) — Live `/products.json` prices, discounts & SKU inventory rates
- [Y Combinator Startups & B2B Leads Scraper](https://apify.com/reccen/apify-yc-startups-intel) — 6,400+ YC companies (through 2026 batches), lead scoring & email/ATS enrichment
