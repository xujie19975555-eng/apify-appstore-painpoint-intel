import { Actor } from "apify";
import { buildAppPainSummary, fetchAppReviews, resolveApps } from "./analyzer.js";

await Actor.init();

try {
  const rawInput = (await Actor.getInput()) || {};
  const hasAppTargets =
    (Array.isArray(rawInput.appIds) && rawInput.appIds.length > 0) ||
    (Array.isArray(rawInput.searchTerms) && rawInput.searchTerms.length > 0);

  const appIds = hasAppTargets ? rawInput.appIds || [] : ["1232780281"];
  const searchTerms = rawInput.searchTerms || [];
  const countries =
    Array.isArray(rawInput.countries) && rawInput.countries.length > 0
      ? rawInput.countries
      : ["us"];
  const maxRating = Number(rawInput.maxRating ?? 3);
  const maxPages = Number(rawInput.maxPagesPerApp ?? 3);
  const maxAppsPerSearch = Number(rawInput.maxAppsPerSearch ?? 3);
  const churnOnly = Boolean(rawInput.churnOnly);

  const allSummaries = [];
  let totalReviewsPushed = 0;

  for (const country of countries) {
    const apps = await resolveApps({
      appIds,
      searchTerms,
      country,
      maxAppsPerSearch,
    });

    for (const app of apps) {
      const reviews = await fetchAppReviews({
        app,
        country,
        maxPages,
        maxRating,
        churnOnly,
      });

      if (reviews.length > 0) {
        await Actor.pushData(reviews);
        if (typeof Actor.charge === "function") {
          await Actor.charge({ eventName: "review-analyzed", count: reviews.length }).catch(() => {});
        }
        totalReviewsPushed += reviews.length;
      }

      allSummaries.push({
        country: String(country).toLowerCase(),
        ...buildAppPainSummary(app, reviews),
      });
    }
  }

  await Actor.setValue("SUMMARY", {
    generatedAt: new Date().toISOString(),
    totalReviewsPushed,
    apps: allSummaries,
  });

  console.log(
    `[appstore-painpoint-intel] Done: ${totalReviewsPushed} pain reviews pushed across ${allSummaries.length} app-storefront pairs.`
  );
} finally {
  await Actor.exit();
}
