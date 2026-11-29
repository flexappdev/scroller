#!/usr/bin/env node
// Tech Bros: a live popularity ranking of tech's best-known figures.
// Mixed score from public, keyless sources, refreshed on each run (mm4 runs it daily):
//   - Wikipedia: English user pageviews over the last 30 days (Wikimedia Analytics API)
//   - Tech news: Hacker News stories and comments naming them, last 7 days (Algolia HN Search API)
//   - YouTube: pending (needs the YouTube Data API key on mm4); its weight is reported as null, never guessed
// Each source is log-scaled to 0–100 against the top value, then weighted.
// Outputs the pack (manifest.json, items.json) plus dataset.csv and provenance.json, kept as training data.

import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const UA = "ScrollerTechBros/1.0 (https://www.matsiems.com/)";
const OUT = path.resolve("data/scrollers/tech-bros");
const NOW = new Date();
const RETRIEVED_AT = NOW.toISOString();
const WEIGHTS = { wikipedia: 0.6, news: 0.4, youtube: null };

// [name, short role, organisation, group, Wikipedia title when it differs from the name]
const PEOPLE = [
  ["Elon Musk", "CEO", "Tesla, SpaceX, xAI", "Builders"],
  ["Jensen Huang", "CEO", "Nvidia", "AI"],
  ["Mark Zuckerberg", "CEO", "Meta", "Builders"],
  ["Jeff Bezos", "Founder", "Amazon, Blue Origin", "Builders"],
  ["Sam Altman", "CEO", "OpenAI", "AI"],
  ["Bill Gates", "Co-founder", "Microsoft", "Legends"],
  ["Larry Ellison", "Co-founder", "Oracle", "Legends"],
  ["Larry Page", "Co-founder", "Google", "Legends"],
  ["Sergey Brin", "Co-founder", "Google", "Legends"],
  ["Sundar Pichai", "CEO", "Alphabet", "Operators"],
  ["Satya Nadella", "CEO", "Microsoft", "Operators"],
  ["Tim Cook", "CEO", "Apple", "Operators"],
  ["Andy Jassy", "CEO", "Amazon", "Operators"],
  ["Lisa Su", "CEO", "AMD", "Operators"],
  ["Michael Dell", "Founder", "Dell", "Legends"],
  ["Steve Ballmer", "Former CEO", "Microsoft", "Legends"],
  ["Eric Schmidt", "Former CEO", "Google", "Legends"],
  ["Dario Amodei", "CEO", "Anthropic", "AI"],
  ["Demis Hassabis", "CEO", "Google DeepMind", "AI"],
  ["Mustafa Suleyman", "CEO", "Microsoft AI", "AI"],
  ["Ilya Sutskever", "Co-founder", "Safe Superintelligence", "AI"],
  ["Mira Murati", "Founder", "Thinking Machines Lab", "AI"],
  ["Greg Brockman", "President", "OpenAI", "AI"],
  ["Alexandr Wang", "Chief AI Officer", "Meta", "AI"],
  ["Liang Wenfeng", "Founder", "DeepSeek", "AI"],
  ["Arthur Mensch", "CEO", "Mistral AI", "AI"],
  ["Aravind Srinivas", "CEO", "Perplexity", "AI"],
  ["Geoffrey Hinton", "Researcher", "University of Toronto", "Scientists"],
  ["Yann LeCun", "Researcher", "NYU", "Scientists"],
  ["Fei-Fei Li", "Founder", "World Labs", "Scientists"],
  ["Andrej Karpathy", "Founder", "Eureka Labs", "Scientists"],
  ["Peter Thiel", "Investor", "Founders Fund, Palantir", "Investors"],
  ["Marc Andreessen", "Investor", "Andreessen Horowitz", "Investors"],
  ["Reid Hoffman", "Investor", "Greylock, LinkedIn", "Investors"],
  ["Vinod Khosla", "Investor", "Khosla Ventures", "Investors"],
  ["Masayoshi Son", "CEO", "SoftBank", "Investors"],
  ["Paul Graham", "Co-founder", "Y Combinator", "Investors", "Paul Graham (programmer)"],
  ["Garry Tan", "CEO", "Y Combinator", "Investors"],
  ["David Sacks", "Investor", "Craft Ventures", "Investors"],
  ["Chamath Palihapitiya", "Investor", "Social Capital", "Investors"],
  ["Mark Cuban", "Investor", "Cost Plus Drugs", "Investors"],
  ["Alex Karp", "CEO", "Palantir", "Builders"],
  ["Palmer Luckey", "Founder", "Anduril", "Builders"],
  ["Jack Dorsey", "Co-founder", "Block, Twitter", "Builders"],
  ["Brian Chesky", "CEO", "Airbnb", "Builders"],
  ["Travis Kalanick", "Co-founder", "Uber", "Builders"],
  ["Patrick Collison", "CEO", "Stripe", "Builders"],
  ["Daniel Ek", "Founder", "Spotify", "Builders"],
  ["Evan Spiegel", "CEO", "Snap", "Builders"],
  ["Shou Zi Chew", "CEO", "TikTok", "Operators"],
  ["Jack Ma", "Co-founder", "Alibaba", "Builders"],
  ["Pony Ma", "CEO", "Tencent", "Builders"],
  ["Lei Jun", "CEO", "Xiaomi", "Builders"],
  ["Ren Zhengfei", "Founder", "Huawei", "Builders"],
  ["Vitalik Buterin", "Co-founder", "Ethereum", "Crypto"],
  ["Changpeng Zhao", "Founder", "Binance", "Crypto"],
  ["Brian Armstrong", "CEO", "Coinbase", "Crypto", "Brian Armstrong (businessman)"],
  ["Sam Bankman-Fried", "Founder", "FTX", "Crypto"],
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function fetchJson(url, attempts = 4) {
  for (let i = 1; i <= attempts; i++) {
    try {
      const res = await fetch(url, { headers: { "user-agent": UA, accept: "application/json" } });
      if (res.status === 404) return null;
      if (res.ok) {
        const text = await res.text();
        try { return JSON.parse(text); } catch { if (i === attempts) return null; }
      }
    } catch { /* retry */ }
    await sleep(1500 * i);
  }
  return null;
}

const ymd = (d) => d.toISOString().slice(0, 10).replace(/-/g, "");
const fmt = (n) => new Intl.NumberFormat("en-GB").format(n);

async function wikipedia(title) {
  const end = new Date(NOW); end.setUTCDate(end.getUTCDate() - 1);
  const start = new Date(end); start.setUTCDate(start.getUTCDate() - 29);
  const t = encodeURIComponent(title.replace(/ /g, "_"));
  const url = `https://wikimedia.org/api/rest_v1/metrics/pageviews/per-article/en.wikipedia.org/all-access/user/${t}/daily/${ymd(start)}00/${ymd(end)}00`;
  const data = await fetchJson(url);
  const days = (data?.items ?? []).map((x) => x.views);
  const summary = await fetchJson(`https://en.wikipedia.org/api/rest_v1/page/summary/${t}`);
  // Typical attention = the median day × 30, so one bot-driven or viral spike can't top the chart.
  const sorted = [...days].sort((a, b) => a - b);
  const median = sorted.length ? sorted[Math.floor(sorted.length / 2)] : 0;
  return {
    views30: days.reduce((a, b) => a + b, 0),
    typical30: median * 30,
    peakDay: sorted.at(-1) ?? 0,
    last7: days.slice(-7).reduce((a, b) => a + b, 0),
    prev7: days.slice(-14, -7).reduce((a, b) => a + b, 0),
    url,
    description: summary?.description ?? null,
    page: summary?.content_urls?.desktop?.page ?? `https://en.wikipedia.org/wiki/${t}`,
  };
}

async function news(name) {
  // Hacker News stories and comments naming the person in the last 7 days (Algolia HN Search API, keyless).
  const since = Math.floor(NOW.getTime() / 1000) - 7 * 86400;
  const params = new URLSearchParams({ query: `"${name}"`, numericFilters: `created_at_i>${since}`, hitsPerPage: "0" });
  const url = `https://hn.algolia.com/api/v1/search_by_date?${params}`;
  const data = await fetchJson(url, 3);
  return { articles7: typeof data?.nbHits === "number" ? data.nbHits : null, url };
}

const logScale = (v, max) => (v > 0 && max > 0 ? (100 * Math.log10(1 + v)) / Math.log10(1 + max) : 0);

async function main() {
  const rows = [];
  for (const [name, role, org, group, title] of PEOPLE) {
    const w = await wikipedia(title ?? name);
    const n = await news(name);
    rows.push({ name, role, org, group, w, n });
    process.stdout.write(`${name}: wiki ${w.views30}, news ${n.articles7}\n`);
    await sleep(400);
  }

  const maxW = Math.max(...rows.map((r) => r.w.typical30));
  const maxN = Math.max(...rows.map((r) => r.n.articles7 ?? 0));
  for (const r of rows) {
    r.wikiScore = logScale(r.w.typical30, maxW);
    r.newsScore = r.n.articles7 == null ? null : logScale(r.n.articles7, maxN);
    // A missing source drops out and the remaining weights are rescaled, so nothing is guessed.
    const parts = [[r.wikiScore, WEIGHTS.wikipedia], [r.newsScore, WEIGHTS.news]].filter(([s]) => s != null);
    const total = parts.reduce((a, [, wt]) => a + wt, 0);
    r.score = Math.round((10 * parts.reduce((a, [s, wt]) => a + s * wt, 0)) / total) / 10;
    r.trend = r.w.prev7 > 0 ? Math.round(((r.w.last7 - r.w.prev7) / r.w.prev7) * 100) : null;
  }
  rows.sort((a, b) => b.score - a.score);

  const items = rows.map((r, i) => {
    const rank = i + 1;
    const arrow = r.trend == null ? "" : r.trend > 5 ? `▲ ${r.trend}%` : r.trend < -5 ? `▼ ${Math.abs(r.trend)}%` : "steady";
    return {
      id: String(rank).padStart(3, "0"),
      title: r.name,
      hook: `#${rank} · ${r.role}, ${r.org}`,
      content: `${r.description ? r.description.charAt(0).toUpperCase() + r.description.slice(1) + ". " : ""}Popularity score ${r.score}/100: ${fmt(r.w.views30)} Wikipedia views in 30 days${r.n.articles7 != null ? ` and ${fmt(r.n.articles7)} Hacker News mentions in 7 days` : ""}.`,
      explanation: `Score = Wikipedia (typical day × 30: ${fmt(r.w.typical30)}) ${r.wikiScore.toFixed(1)} × ${WEIGHTS.wikipedia}${r.newsScore != null ? ` + Hacker News ${r.newsScore.toFixed(1)} × ${WEIGHTS.news}` : ""} (each log-scaled to the top figure). YouTube is not yet counted. Wikipedia week on week: ${arrow || "n/a"}.`,
      tags: [r.group],
      rank,
      metrics: {
        score: r.score,
        wikipedia_views_30d: r.w.views30,
        wikipedia_typical_30d: r.w.typical30,
        wikipedia_peak_day: r.w.peakDay,
        wikipedia_trend_wow_pct: r.trend,
        news_articles_7d: r.n.articles7,
        youtube: null,
      },
      sources: [
        { title: "Wikipedia", url: r.w.page },
        { title: "Wikipedia pageviews", url: r.w.url },
        { title: "Hacker News mentions", url: `https://hn.algolia.com/?dateRange=pastWeek&query=${encodeURIComponent(`"${r.name}"`)}&type=all` },
      ],
      // Stylised 3D bust: a figurine, never a photoreal likeness; labelled AI wherever shown.
      image_prompt: `Stylised 3D collectible figurine bust of ${r.name}, ${r.role} of ${r.org}, soft vinyl-toy proportions, clean studio lighting, plain #006699 backdrop, clearly a sculpted toy, not a photograph`,
    };
  });

  const manifest = {
    slug: "tech-bros",
    name: "Tech Bros",
    tagline: "Who tech is talking about, ranked live.",
    description: `The ${items.length} best-known figures in tech, ranked by a live popularity score from Wikipedia views and Hacker News mentions. Refreshed daily; updated ${RETRIEVED_AT.slice(0, 10)}.`,
    theme: "dark",
    updatedAt: RETRIEVED_AT,
    monetization: {
      type: "lead",
      gateAfter: 25,
      ctaLabel: "Build your own ranked app with ABC",
      ctaUrl: "https://www.flexappdev.com/",
    },
  };

  const provenance = {
    retrieved_at: RETRIEVED_AT,
    method: "Mixed popularity score. Wikipedia uses the median day × 30 to resist bot or viral spikes. Each source log-scaled to 0–100 against the top value, then weighted; a missing source is dropped and the weights rescaled.",
    weights: WEIGHTS,
    sources: [
      { name: "Wikimedia Analytics API, per-article daily user pageviews, last 30 complete days", docs: "https://doc.wikimedia.org/generated-data-platform/aqs/analytics-api/reference/page-views.html" },
      { name: "Algolia Hacker News Search API, stories and comments, last 7 days", docs: "https://hn.algolia.com/api" },
      { name: "YouTube Data API", status: "pending: key not available on mm4" },
    ],
    candidates: PEOPLE.length,
  };

  const csvCols = ["rank", "name", "role", "organisation", "group", "score", "wikipedia_typical_30d", "wikipedia_views_30d", "wikipedia_trend_wow_pct", "news_articles_7d", "retrieved_at"];
  const esc = (v) => (v == null ? "" : /[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v));
  const csv = [csvCols.join(","), ...rows.map((r, i) => [i + 1, r.name, r.role, r.org, r.group, r.score, r.w.typical30, r.w.views30, r.trend, r.n.articles7, RETRIEVED_AT].map(esc).join(","))].join("\n");

  await mkdir(OUT, { recursive: true });
  await writeFile(path.join(OUT, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n");
  await writeFile(path.join(OUT, "items.json"), JSON.stringify(items, null, 2) + "\n");
  await writeFile(path.join(OUT, "dataset.csv"), csv + "\n");
  await writeFile(path.join(OUT, "provenance.json"), JSON.stringify(provenance, null, 2) + "\n");
  console.log(`\nWrote ${items.length} items to ${OUT}. Top 5: ${items.slice(0, 5).map((x) => x.title).join(", ")}`);
}

main().catch((e) => { console.error(e); process.exit(1); });
