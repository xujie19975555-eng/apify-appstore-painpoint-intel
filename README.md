# App Store 1-3★ Pain-Point & Churn Intelligence

Extract structured **1-3 star Apple App Store complaints, churn signals, competitor mentions, and feature requests** directly from public iTunes Search & Customer Reviews RSS feeds—**no residential proxies, no logins, no anti-bot captchas**.

Built for SaaS founders, product managers, indie hackers, and ASO teams researching competitor weaknesses and validated product opportunities.

## Key Capabilities
- **Flexible App Discovery:** Pass numeric `appIds`, full App Store URLs (`https://apps.apple.com/us/app/.../id1232780281`), app names, or category `searchTerms` across multiple `countries`.
- **Automatic Pain Classification:** Tags every 1-3★ review with:
  - `painCategories`: `pricing_paywall`, `bugs_crashes`, `sync_performance`, `ux_redesign`, `auth_account`, `customer_support`, `ads_bloat`, `missing_feature`
  - `churnSignal`: detects cancellations, uninstalls, refunds, and migration intent
  - `competitorsMentioned`: extracts alternatives reviewers switch to
  - `featureRequest`: identifies explicit feature requests
  - `severityScore`: 1–100 urgency ranking per review
- **Per-App Aggregation (`SUMMARY` Key-Value Output):** Computes churn rate %, top complaint categories, top competitors mentioned, and average severity per app & storefront.

## Example Output Record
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
  "painCategories": ["pricing_paywall", "bugs_crashes", "sync_performance"],
  "churnSignal": true,
  "competitorsMentioned": ["Obsidian"],
  "featureRequest": false,
  "severityScore": 100
}
```
