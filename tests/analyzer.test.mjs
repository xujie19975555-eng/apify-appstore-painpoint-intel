import assert from "node:assert/strict";
import test from "node:test";
import {
  buildAppPainSummary,
  classifyPainPoint,
  extractAppIdFromInput,
  fetchAppReviews,
  resolveApps,
} from "../src/analyzer.js";

test("extractAppIdFromInput parses numeric IDs, App Store URLs, and rejects plain names", () => {
  assert.equal(extractAppIdFromInput("1232780281"), "1232780281");
  assert.equal(
    extractAppIdFromInput("https://apps.apple.com/us/app/notion-notes-tasks-ai/id1232780281?mt=8"),
    "1232780281"
  );
  assert.equal(extractAppIdFromInput("Notion"), null);
  assert.equal(extractAppIdFromInput(""), null);
});

test("classifyPainPoint detects pain categories, churn signals, competitors, and feature requests", () => {
  const result = classifyPainPoint({
    appName: "Notion",
    rating: 1,
    title: "Paywall and crashes forced me to switch",
    content: "Constant crashes when syncing offline and expensive subscription fee. I cancelled my subscription and switched to Obsidian. Please add local backup export.",
  });

  assert.ok(result.painCategories.includes("pricing_paywall"));
  assert.ok(result.painCategories.includes("bugs_crashes"));
  assert.ok(result.painCategories.includes("sync_performance"));
  assert.ok(result.painCategories.includes("missing_feature"));
  assert.equal(result.churnSignal, true);
  assert.equal(result.featureRequest, true);
  assert.ok(result.competitorsMentioned.includes("Obsidian"));
  assert.ok(result.severityScore >= 85 && result.severityScore <= 100);
});

test("resolveApps uses /lookup for IDs and /search for terms cleanly", async () => {
  const seenUrls = [];
  const mockFetch = async (url) => {
    seenUrls.push(String(url));
    if (String(url).includes("/lookup?")) {
      return new Response(
        JSON.stringify({
          results: [{ trackId: 1232780281, trackName: "Notion", artistName: "Notion Labs", primaryGenreName: "Productivity", averageUserRating: 4.7, userRatingCount: 50000 }],
        }),
        { status: 200 }
      );
    }
    return new Response(
      JSON.stringify({
        results: [{ trackId: 999888777, trackName: "Habitify", artistName: "Unstatic", primaryGenreName: "Health" }],
      }),
      { status: 200 }
    );
  };

  const apps = await resolveApps({
    appIds: ["https://apps.apple.com/us/app/notion/id1232780281"],
    searchTerms: ["habit tracker"],
    country: "us",
    fetchImpl: mockFetch,
  });

  assert.equal(apps.length, 2);
  assert.equal(apps[0].trackId, "1232780281");
  assert.equal(apps[1].trackName, "Habitify");
  assert.ok(seenUrls.some((u) => u.includes("/lookup?id=1232780281")));
  assert.ok(seenUrls.some((u) => u.includes("/search?term=habit%20tracker")));
});

test("fetchAppReviews filters by maxRating, churnOnly, deduplicates, and computes buildAppPainSummary", async () => {
  const page1Entries = [
    { id: { label: "meta-entry" }, title: { label: "App Feed Meta" } },
    {
      id: { label: "rev-1" },
      "im:rating": { label: "1" },
      title: { label: "Unusable after update" },
      content: { label: "App keeps freezing and customer support never replied. Uninstalled and moved to Linear." },
      author: { name: { label: "alex" } },
      "im:version": { label: "2.4.1" },
      updated: { label: "2026-11-30T10:00:00Z" },
    },
    {
      id: { label: "rev-2" },
      "im:rating": { label: "5" },
      title: { label: "Love it" },
      content: { label: "Works great" },
      author: { name: { label: "pat" } },
    },
    {
      id: { label: "rev-3" },
      "im:rating": { label: "3" },
      title: { label: "Missing dark mode widget" },
      content: { label: "Please add a home screen widget." },
      author: { name: { label: "sam" } },
    },
  ];

  const mockFetch = async (url) => {
    if (String(url).includes("page=1")) {
      return new Response(JSON.stringify({ feed: { entry: page1Entries } }), { status: 200 });
    }
    return new Response(JSON.stringify({ feed: {} }), { status: 200 });
  };

  const app = { trackId: "1232780281", trackName: "TestApp", artistName: "Maker", primaryGenreName: "Productivity", averageUserRating: 4.2, userRatingCount: 1200 };

  const allPain = await fetchAppReviews({ app, country: "us", maxPages: 2, maxRating: 3, churnOnly: false, fetchImpl: mockFetch });
  assert.equal(allPain.length, 2);
  assert.equal(allPain[0].reviewId, "rev-1");
  assert.ok(allPain[0].painCategories.includes("bugs_crashes"));
  assert.ok(allPain[0].painCategories.includes("customer_support"));
  assert.ok(allPain[0].competitorsMentioned.includes("Linear"));
  assert.equal(allPain[1].featureRequest, true);

  const churnOnly = await fetchAppReviews({ app, country: "us", maxPages: 2, maxRating: 3, churnOnly: true, fetchImpl: mockFetch });
  assert.equal(churnOnly.length, 1);
  assert.equal(churnOnly[0].reviewId, "rev-1");

  const summary = buildAppPainSummary(app, allPain);
  assert.equal(summary.matchedPainReviews, 2);
  assert.equal(summary.churnSignalsCount, 1);
  assert.equal(summary.churnRatePct, 50);
  assert.equal(summary.featureRequestsCount, 1);
  assert.equal(summary.topCompetitorsMentioned.Linear, 1);
});

test("fetchAppReviews falls back to MZStore userReviewsRow when RSS returns empty feed", async () => {
  const captured = [];
  const mockFetch = async (url, init) => {
    const s = String(url);
    captured.push({ url: s, headers: init?.headers || {} });
    if (s.includes("/rss/customerreviews/")) {
      return new Response(JSON.stringify({ feed: { title: { label: "empty" } } }), { status: 200 });
    }
    if (s.includes("userReviewsRow") && s.includes("startIndex=0")) {
      return new Response(
        JSON.stringify({
          userReviewList: [
            {
              userReviewId: "mz-1",
              rating: 1,
              title: "Expensive paywall",
              body: "Cancelled subscription after price hike and moved to Obsidian.",
              name: "taylor",
              date: "2026-11-29T20:10:37Z",
              voteCount: 3,
            },
            {
              userReviewId: "mz-2",
              rating: 5,
              title: "Great app",
              body: "Love it",
              name: "casey",
              date: "2026-11-28T10:00:00Z",
              voteCount: 0,
            },
          ],
        }),
        { status: 200 }
      );
    }
    return new Response(JSON.stringify({ userReviewList: [] }), { status: 200 });
  };

  const app = { trackId: "1232780281", trackName: "Notion", artistName: "Notion Labs", primaryGenreName: "Productivity" };
  const reviews = await fetchAppReviews({ app, country: "us", maxPages: 2, maxRating: 3, churnOnly: false, fetchImpl: mockFetch });

  assert.equal(reviews.length, 1);
  assert.equal(reviews[0].reviewId, "mz-1");
  assert.equal(reviews[0].churnSignal, true);
  assert.ok(reviews[0].painCategories.includes("pricing_paywall"));
  assert.ok(reviews[0].competitorsMentioned.includes("Obsidian"));
  const mzCall = captured.find((c) => c.url.includes("userReviewsRow"));
  assert.ok(mzCall, "Expected MZStore userReviewsRow fallback request");
  assert.equal(mzCall.headers["X-Apple-Store-Front"], "143441-1,29");
});
