// Every release, newest first. 0.1 to 0.99 were rebuilt from the git history on
// 27 December 2026; "was" is the number a release carried before. Next: 1.2.
export type Release = { version: string; date: string; headline: string; commit?: string; was?: string; bullets: string[] };

export const RELEASES: Release[] = [
  {
    "version": "1.1",
    "date": "2026-12-27",
    "headline": "Flex App Dev look, much faster, and it always says what's loading",
    "bullets": [
      "Pictures arrive small first, then sharp: about 30 KB each on a phone instead of about 1.3 MB",
      "Home only draws the cards near you, so the page itself is far lighter",
      "The feed list is kept for five minutes instead of being fetched again on each visit",
      "The same font and blue as AIOS on every page, and a dice as the logo",
      "A tagline and short description, from Wikipedia, under each title and in the details panel",
      "The total number of assets for whatever you've selected",
      "A rolling dice says what's loading, from the moment you pick something",
      "Header title lined up with the logo and version",
      "Versions renumbered: 0.1 to 0.99 for everything before this, then 1.1, 1.2 and on"
    ]
  },
  {
    "version": "0.99",
    "date": "2026-11-08",
    "headline": "Full list, random order, swipe play view; fix header overlap on phones",
    "commit": "085f1af",
    "bullets": []
  },
  {
    "version": "0.98",
    "date": "2026-11-08",
    "headline": "Host the vidai Scroller at /vidai",
    "commit": "c8dcfef",
    "bullets": []
  },
  {
    "version": "0.97",
    "date": "2026-10-09",
    "headline": "New lists to scroll",
    "commit": "be62fe9",
    "bullets": [
      "ScrollAI Daily — 2026-10-09 AI agents get their own accounts"
    ]
  },
  {
    "version": "0.96",
    "date": "2026-10-08",
    "headline": "New lists to scroll",
    "commit": "55abcdb",
    "bullets": [
      "ScrollAI Daily — 2026-10-08 Haiku 5.5 and GPT-6 for everyone"
    ]
  },
  {
    "version": "0.95",
    "date": "2026-10-07",
    "headline": "Add Top 100 Cities to Visit pack (from mslists content-factory/top100)",
    "commit": "d4a4f9b",
    "bullets": []
  },
  {
    "version": "0.94",
    "date": "2026-10-07",
    "headline": "New lists to scroll",
    "commit": "179e450",
    "bullets": [
      "ScrollAI Daily — 2026-10-07 AI cyber power gets gatekept"
    ]
  },
  {
    "version": "0.93",
    "date": "2026-10-06",
    "headline": "New lists to scroll",
    "commit": "595cf35",
    "bullets": [
      "Index ScrollAI Daily packs: sitemap entries, RSS feed, Search Console tag"
    ]
  },
  {
    "version": "0.92",
    "date": "2026-10-06",
    "headline": "Google Consent Mode v2 defaults before GA and AdSense (MSB-008)",
    "commit": "b19dc4a",
    "bullets": []
  },
  {
    "version": "0.91",
    "date": "2026-09-28",
    "headline": "Merge ChatGPT image archive onto current main",
    "commit": "e55bead",
    "bullets": []
  },
  {
    "version": "0.90",
    "date": "2026-09-28",
    "headline": "New lists to scroll",
    "commit": "1e07ced",
    "bullets": [
      "ScrollAI Daily — 2026-09-16 AI safety coordination",
      "ScrollAI Daily — 2026-09-18 Claude builds next Claude",
      "ScrollAI Daily — 2026-09-28 rogue AI agents"
    ]
  },
  {
    "version": "0.89",
    "date": "2026-09-26",
    "headline": "New lists to scroll",
    "commit": "0eef019",
    "bullets": [
      "Add Sep 26 ScrollAI Daily: AI enters the lab"
    ]
  },
  {
    "version": "0.88",
    "date": "2026-09-23",
    "headline": "Add Top 100 cinema gallery to Scroller",
    "commit": "df3043c",
    "bullets": []
  },
  {
    "version": "0.87",
    "date": "2026-09-20",
    "headline": "New lists to scroll",
    "commit": "a709c63",
    "bullets": [
      "Add Endeavour 1768 TikTok KBIT manifest",
      "Add Endeavour 1768 TikTok KBIT item",
      "Add Endeavour 1768 TikTok KBIT details",
      "Add Sep 20 ScrollAI Daily: AI slowdown meets competition"
    ]
  },
  {
    "version": "0.86",
    "date": "2026-09-19",
    "headline": "Add ChatGPT image archive to Scroller",
    "commit": "71ab630",
    "bullets": []
  },
  {
    "version": "0.85",
    "date": "2026-09-16",
    "headline": "Add shared TV and global Scroller surfaces",
    "commit": "9cddd5b",
    "bullets": []
  },
  {
    "version": "0.84",
    "date": "2026-09-15",
    "headline": "Add TTShop 3D product catalog",
    "commit": "ba5b1d3",
    "bullets": []
  },
  {
    "version": "0.83",
    "date": "2026-09-15",
    "headline": "Render 10 interactive procedural product models",
    "commit": "cb276cb",
    "bullets": []
  },
  {
    "version": "0.82",
    "date": "2026-09-15",
    "headline": "Add interactive TTShop 3D product viewer",
    "commit": "391061e",
    "bullets": []
  },
  {
    "version": "0.81",
    "date": "2026-09-15",
    "headline": "Add Scroller 3D products page",
    "commit": "c548906",
    "bullets": []
  },
  {
    "version": "0.80",
    "date": "2026-09-14",
    "headline": "Track AdSense slot impressions without ad-click instrumentation",
    "commit": "38fcbe8",
    "bullets": []
  },
  {
    "version": "0.79",
    "date": "2026-09-14",
    "headline": "Add AdSense ads.txt publisher declaration",
    "commit": "1788004",
    "bullets": []
  },
  {
    "version": "0.78",
    "date": "2026-09-14",
    "headline": "Mount ScrollAI GA4 event bridge",
    "commit": "1bc088c",
    "bullets": []
  },
  {
    "version": "0.77",
    "date": "2026-09-14",
    "headline": "Add ScrollAI GA4 event bridge",
    "commit": "4531ddf",
    "bullets": []
  },
  {
    "version": "0.76",
    "date": "2026-09-14",
    "headline": "Expose GA4 and AdSense readiness in ScrollAI status",
    "commit": "2ae9977",
    "bullets": []
  },
  {
    "version": "0.75",
    "date": "2026-09-12",
    "headline": "Sidebar header w/ full hero + tags + short desc; scroll-sync open sheet",
    "commit": "cf9a33a",
    "was": "3.6.5",
    "bullets": []
  },
  {
    "version": "0.74",
    "date": "2026-09-12",
    "headline": "Register Top100 AI news reference movie job",
    "commit": "38b3bf8",
    "bullets": []
  },
  {
    "version": "0.73",
    "date": "2026-09-12",
    "headline": "Add reusable reference movie skill",
    "commit": "86d6d6f",
    "bullets": []
  },
  {
    "version": "0.72",
    "date": "2026-09-12",
    "headline": "MediaDetailSheet uses accordion, not flat article dump",
    "commit": "77945f9",
    "was": "3.6.4",
    "bullets": []
  },
  {
    "version": "0.71",
    "date": "2026-09-11",
    "headline": "Sidebar — drop hero, compact header so all 5 accordion rows fit above the fold",
    "commit": "9b2d6fb",
    "bullets": []
  },
  {
    "version": "0.70",
    "date": "2026-09-11",
    "headline": "Topics chips in BrowseModal",
    "commit": "238ceb7",
    "was": "3.6.3",
    "bullets": []
  },
  {
    "version": "0.69",
    "date": "2026-09-11",
    "headline": "New lists to scroll",
    "commit": "0408516",
    "bullets": [
      "Add OpenAI slowdown news manifest",
      "Add 100-card OpenAI slowdown list",
      "Add weekly AI news manifest",
      "Add weekly AI news ranked list",
      "Add September AI news manifest",
      "Add September AI news ranked list",
      "Add 100-story AI news child-job queue"
    ]
  },
  {
    "version": "0.68",
    "date": "2026-09-11",
    "headline": "Define bare command as control-plane dashboard",
    "commit": "e2cd863",
    "bullets": []
  },
  {
    "version": "0.67",
    "date": "2026-09-11",
    "headline": "Feed sort/view listeners, grid+table, haptic, version SoT",
    "commit": "aa635d6",
    "was": "3.6.2",
    "bullets": []
  },
  {
    "version": "0.66",
    "date": "2026-09-11",
    "headline": "New lists to scroll",
    "commit": "335bd45",
    "bullets": [
      "Add 11 Sep UAE AI resilience daily manifest",
      "Add 100-card UAE AI resilience daily list"
    ]
  },
  {
    "version": "0.65",
    "date": "2026-09-11",
    "headline": "Pink like on feed, 5-section sidebar, bigger logo",
    "commit": "8368ada",
    "was": "3.6.1",
    "bullets": []
  },
  {
    "version": "0.64",
    "date": "2026-09-11",
    "headline": "New lists to scroll",
    "commit": "9dd0f07",
    "bullets": [
      "Add Top 100 AI News 2026 ScrollAI manifest",
      "Add Top 100 AI News 2026 ScrollAI page",
      "Add Top 100 AI News 2026 ScrollAI items"
    ]
  },
  {
    "version": "0.63",
    "date": "2026-09-11",
    "headline": "Header sort/view/gen/about/login, footer dice, explore stats",
    "commit": "0e5b291",
    "was": "3.6",
    "bullets": []
  },
  {
    "version": "0.62",
    "date": "2026-09-10",
    "headline": "Mediai standardization, fav/like + saved/me pages, asset feeds",
    "commit": "d3e55af",
    "bullets": []
  },
  {
    "version": "0.61",
    "date": "2026-09-10",
    "headline": "Private Scroller Live page",
    "commit": "a3fa511",
    "bullets": [
      "Seed 3-site live dashboard tasks",
      "Add live dashboard data provider",
      "Add live private dashboard UI",
      "Add private Scroller Live page",
      "Add private live dashboard API",
      "Protect Scroller Live routes",
      "Link private Scroller Live from Me"
    ]
  },
  {
    "version": "0.60",
    "date": "2026-09-09",
    "headline": "Ads every 20 cards for signed-out visitors",
    "commit": "f5ffe69",
    "bullets": [
      "Add responsive AdSense feed card",
      "Pass anonymous AdSense policy to Home",
      "Insert anonymous ads every 20 Home items",
      "Apply anonymous ad policy to Scroller packs",
      "Insert AdSense every 20 pack items"
    ]
  },
  {
    "version": "0.59",
    "date": "2026-09-09",
    "headline": "Expose authenticated viewer state",
    "commit": "2571e73",
    "bullets": []
  },
  {
    "version": "0.58",
    "date": "2026-09-09",
    "headline": "Make repeated logo taps refresh Home",
    "commit": "9abd515",
    "bullets": []
  },
  {
    "version": "0.57",
    "date": "2026-09-09",
    "headline": "Saved page works",
    "commit": "f404c33",
    "bullets": [
      "Make Saved route functional",
      "Add local saved-items UI"
    ]
  },
  {
    "version": "0.56",
    "date": "2026-09-09",
    "headline": "Make Explore a real discovery page",
    "commit": "f6df8e1",
    "bullets": []
  },
  {
    "version": "0.55",
    "date": "2026-09-09",
    "headline": "Add Home reshuffle effect and card saving",
    "commit": "0915a0f",
    "bullets": []
  },
  {
    "version": "0.54",
    "date": "2026-09-09",
    "headline": "Make five-button footer navigation functional",
    "commit": "8eb018d",
    "bullets": []
  },
  {
    "version": "0.53",
    "date": "2026-09-09",
    "headline": "Make Home dynamic and fresh every visit",
    "commit": "58747e6",
    "bullets": []
  },
  {
    "version": "0.52",
    "date": "2026-09-09",
    "headline": "New lists to scroll",
    "commit": "f0b519b",
    "bullets": [
      "Add 9 Sep daily news manifest",
      "Add 9 Sep Google Finland AI Top 100"
    ]
  },
  {
    "version": "0.51",
    "date": "2026-09-08",
    "headline": "New lists to scroll",
    "commit": "4a543d6",
    "bullets": [
      "Add 8 Sep daily news manifest",
      "Add 8 Sep daily news Top 100"
    ]
  },
  {
    "version": "0.50",
    "date": "2026-09-08",
    "headline": "Add live fleet status and daily news workflow",
    "commit": "172f8a0",
    "bullets": []
  },
  {
    "version": "0.49",
    "date": "2026-09-08",
    "headline": "Load AdSense when configured",
    "commit": "2d0bb8e",
    "bullets": []
  },
  {
    "version": "0.48",
    "date": "2026-09-08",
    "headline": "ScrollAI status, live",
    "commit": "ef078f4",
    "bullets": [
      "Add typed runtime status",
      "Expose status endpoint",
      "Add live scroller fleet probe"
    ]
  },
  {
    "version": "0.47",
    "date": "2026-09-08",
    "headline": "Add monetisation and ABC reporting loop",
    "commit": "82aa601",
    "bullets": []
  },
  {
    "version": "0.46",
    "date": "2026-09-08",
    "headline": "Extract Feed/Card/Chrome to @fleet/scroller",
    "commit": "2d92b1a",
    "was": "4.0",
    "bullets": []
  },
  {
    "version": "0.45",
    "date": "2026-09-03",
    "headline": "VaultAI SDK façade (getContentItems)",
    "commit": "778b5ee",
    "was": "4.0",
    "bullets": []
  },
  {
    "version": "0.44",
    "date": "2026-09-03",
    "headline": "ScrollAI v4.1: universal Top 100 control plane",
    "commit": "e522f9c",
    "was": "4.1",
    "bullets": []
  },
  {
    "version": "0.43",
    "date": "2026-09-02",
    "headline": "ContentItem + SiteConfig",
    "commit": "5da9b7e",
    "was": "4.0",
    "bullets": []
  },
  {
    "version": "0.42",
    "date": "2026-08-31",
    "headline": "Home polish — deep-link URL on open, IO-based active card, drop dead AppNav",
    "commit": "4356693",
    "was": "3.5",
    "bullets": []
  },
  {
    "version": "0.41",
    "date": "2026-08-30",
    "headline": "Header + full article + inline video + pink favicon",
    "commit": "58a2153",
    "was": "3.4",
    "bullets": []
  },
  {
    "version": "0.40",
    "date": "2026-08-30",
    "headline": "All sources + sticky-chrome consistency + inline video playback",
    "commit": "a401c9f",
    "was": "3.3",
    "bullets": []
  },
  {
    "version": "0.39",
    "date": "2026-08-29",
    "headline": "Pink accent, article-rich detail sheet, folded nav, wrap-around scroll",
    "commit": "c3c17c3",
    "was": "3.2.0",
    "bullets": [
      "Sticky app header exposes every media, knowledge, source, S3 and Mediai destination without a permanent sidebar",
      "Persistent footer makes Next scroll the primary CTA and adds animated Random dice plus wrap-around previous/next navigation",
      "Priority publish menu links Gorai, Siems Production, WIKAI and Mediai",
      "Mediai detail sheet adds Wikipedia context, inline motion and narration, article actions and restorable card deep links",
      "Pink signal system, mobile-safe card text and responsive desktop/mobile detail layouts"
    ]
  },
  {
    "version": "0.38",
    "date": "2026-08-29",
    "headline": "Tap-to-details on home feed + ultimate-scroller backlog",
    "commit": "922b0d6",
    "was": "3.1.0",
    "bullets": [
      "Generated Mediai assets became the default full-screen snap feed",
      "All asset stores and publishing destinations were consolidated into sticky app chrome",
      "Random feed shuffling preserves order while later Mediai pages append",
      "Mobile E2E coverage added for the core feed, navigation and publishing controls"
    ]
  },
  {
    "version": "0.37",
    "date": "2026-08-27",
    "headline": "Stabilize MediaAI random infinite feed",
    "commit": "7265302",
    "bullets": []
  },
  {
    "version": "0.36",
    "date": "2026-08-25",
    "headline": "Make MediaAI the default immersive Scroller feed",
    "commit": "5dff90f",
    "bullets": []
  },
  {
    "version": "0.35",
    "date": "2026-08-22",
    "headline": "Wikai skin — dark tokens, 60px icon rail, ambient bg",
    "commit": "ca9a792",
    "was": "3.1",
    "bullets": []
  },
  {
    "version": "0.34",
    "date": "2026-08-14",
    "headline": "Add local Siema image scroller",
    "commit": "274fd97",
    "bullets": []
  },
  {
    "version": "0.33",
    "date": "2026-08-14",
    "headline": "Add Siema image scroller page",
    "commit": "4c84ddd",
    "bullets": []
  },
  {
    "version": "0.32",
    "date": "2026-08-14",
    "headline": "Add Scroller skill fallback builder",
    "commit": "c111118",
    "bullets": []
  },
  {
    "version": "0.31",
    "date": "2026-08-14",
    "headline": "Install ChatGPT image scroller skill",
    "commit": "183ebc4",
    "bullets": []
  },
  {
    "version": "0.30",
    "date": "2026-08-12",
    "headline": "Ship v2.6 UI and daily video skill",
    "commit": "95bf150",
    "was": "2.5.0",
    "bullets": [
      "Light mode is now the default theme; dark mode moves to opt-in via a footer Sun/Moon ThemeToggle",
      "FOUC-safe pre-hydration <script> sets data-theme on <html> before first paint, backed by localStorage.scroller-theme",
      "CSS-variable token layer in globals.css: --surface / --ink / --hairline etc. for both themes; existing zinc classes flipped by [data-theme=\"light\"] attribute selectors so no component sweep required",
      "New /diagrams page — 8 inline-SVG editorial panels in the abc-diagrams style (Stack overview, System architecture, Cache flow, Source fetchers, imageFor resolver, Mobile ArticleCard anatomy, Auth gate, Content pipeline)",
      "Diagram components under src/components/admin/diagrams/ + a shared _primitives.tsx (Node / Edge / Pill)",
      "/about architecture section rebuilt: 3 iframe embeds replaced by a single 'See all diagrams →' link to /diagrams",
      "Page skeletons: PageBrowserSkeleton (12-tile grid) + DiagramsSkeleton wired via loading.tsx in /wiki /images /prompts /videos /sites /apps /github /amazon /diagrams",
      "Playwright E2E scaffold — playwright.config.ts (baseURL 19013 + webServer reuse) + e2e/smoke.spec.ts (5 route smoke checks + light-mode-default check + 8-SVG count check)",
      "next/image migration: remotePatterns extended for opengraph.githubassets.com + image.thum.io + raw.githubusercontent.com; WikiCard + VideoCard + AmazonCard + ImageCard converted to <Image fill>; remaining sites with onError-hide fallback pattern (StarCard, PromptCard, AppCard, SiteCard, plus per-source Client tiles) deferred to v2.6",
      "Vercel Analytics removed 2026-09-03 to cut Observability event cost",
      "docs/MOBILE-V16.md scoping document for the v2.6 mobile port based on wikai v1.6 Feed.tsx (deferred to a separate session per user's original v2.23 goal)",
      "BACKLOG.md at repo root — living list of v2.6 (mobile port, Sentry, full next/image sweep), v2.7 (10K item universe, /audio + /podcasts sources), v2.8 (admin CMS extensions), and housekeeping items"
    ]
  },
  {
    "version": "0.29",
    "date": "2026-08-10",
    "headline": "Add revenue-first Scroller Pack runtime",
    "commit": "9ee1289",
    "bullets": []
  },
  {
    "version": "0.28",
    "date": "2026-07-26",
    "headline": "Mobile home = wikai clone",
    "commit": "7c7de5d",
    "was": "2.4.0",
    "bullets": [
      "MobileWikiScroll rewritten to match wikai's ArticleCard anatomy",
      "Right-side action rail: Like / Read / Save / Share (42px round backdrop-blur pills with label under each)",
      "Bottom-left overlay: Wikipedia eyebrow chip · 32px bold title · 4-line extract clamp · read-min + points meta · Tap for details chevron",
      "Wikai-parity gradient fallback palette (aquatic/mechanism/aurora/manuscript/abyss)",
      "Points HUD in TopBar — +1 per new card seen, +2 like, +3 save; persists via localStorage",
      "Like/Save persist to localStorage (scroller.wiki.liked.v1 / scroller.wiki.saved.v1)",
      "Native Web Share API with clipboard fallback"
    ]
  },
  {
    "version": "0.27",
    "date": "2026-07-26",
    "headline": "Images on every card kind",
    "commit": "12dbb7e",
    "was": "2.3.0",
    "bullets": [
      "New src/lib/scroll/card-images.ts — single imageFor(card) resolver covering all 8 kinds",
      "star → https://opengraph.githubassets.com/1/<full_name> (GitHub's public OG endpoint)",
      "prompt → s3://com27/scroller/prompts/<slug>.png (the 100 FLUX heroes from v0.6.0)",
      "app + site → s3://com27/scroller/screenshots/<id>.png (the thum.io pipeline from v0.5.0)",
      "Deterministic gradientFor(seed) fallback rendered under every <img>; on 404 the img hides itself and the gradient shows through",
      "Wired into HomeTile (grid), ScrollerFeed StarCard/PromptCard/AppCard/SiteCard (snap feed)"
    ]
  },
  {
    "version": "0.26",
    "date": "2026-07-26",
    "headline": "Mobile wiki-scroll clipped by fixed sidebar",
    "commit": "fd9ff8f",
    "was": "2.2.1",
    "bullets": [
      "MobileWikiScroll wrapper bumped to z-50 so the wiki feed layers above AppNav (z-40) and Sticky*Header/Footer (z-30) on mobile",
      "Before the fix, the fixed sidebar covered the left ~180 px of every article card and clipped the title/description/CTA text",
      "Verified in served HTML under a mobile UA — all 16 QA routes still 200"
    ]
  },
  {
    "version": "0.25",
    "date": "2026-07-26",
    "headline": "/version release-notes page + footer link",
    "commit": "0dda2e7",
    "was": "2.2.0",
    "bullets": [
      "New /version page listing every release with dated feature bullets",
      "StickyFooter version chip now links to /version",
      "Home + all 15 routes re-verified 200 under curl smoke"
    ]
  },
  {
    "version": "0.24",
    "date": "2026-07-25",
    "headline": "Mobile wiki-scroll default + home crash fix + caching",
    "commit": "18e9f82",
    "was": "2.1.0",
    "bullets": [
      "MobileWikiScroll component — wikai-pattern snap feed served as default at / on mobile UAs",
      "?view=desktop escape hatch back to the mixed feed on any device",
      "Home page: per-source .catch() fallbacks on all 9 fetchers — one bad source no longer pops error.tsx",
      "Dropped force-dynamic on / (revalidate=300 ISR); cleared contradictory force-dynamic + revalidate=600 on /wiki",
      "New /api/wiki/scroll?n=8 endpoint powers the mobile feed's near-end append",
      "QA: all 15 routes 200 including with stale S3 keys + failing Supabase fetch"
    ]
  },
  {
    "version": "0.23",
    "date": "2026-06-10",
    "headline": "Content drop — video loops, wiki backfill, SourceHero",
    "commit": "37916e1",
    "was": "0.7.0",
    "bullets": [
      "10 ambient 5s 864×480 MP4 loops on s3://com27/scroller/video-loops/ (Seedance bytedance:2@2)",
      "SourceHero component wired into 9 source pages",
      "Wiki Supabase backfill: 68,176 articles into scroller_wiki_index in 54s",
      "Third architecture diagram (content-pipeline.html) on /about"
    ]
  },
  {
    "version": "0.22",
    "date": "2026-06-10",
    "headline": "Cache-flow diagram + 100 FLUX prompt heroes",
    "commit": "591e7c9",
    "bullets": [
      "Wiki Supabase migration applied + Seedance video-loops script"
    ]
  },
  {
    "version": "0.21",
    "date": "2026-06-10",
    "headline": "Content — architecture diagram + FLUX OG hero + Runware prompt script",
    "commit": "3bf763b",
    "was": "0.6.0",
    "bullets": [
      "Desktop side-panel preview (lg+ screens shift <main> so grid + panel coexist)",
      "15-field S3 image metadata via HeadObjectCommand on /items/image:*",
      "/wiki converted to PageBrowser (same scroller/list/grid views as every other source page)",
      "WikiVoyage bulk cache — 67,856 articles via generator=allpages",
      "Runware FLUX OG hero + 100 FLUX prompt heroes on s3://com27/scroller/prompts/",
      "Two Cleverfox HTML+SVG architecture diagrams on /about (data-flow, cache-flow)"
    ]
  },
  {
    "version": "0.20",
    "date": "2026-06-10",
    "headline": "Wiki page → PageBrowser + v0.6.0 README",
    "commit": "6ac9ab9",
    "was": "0.6.0",
    "bullets": []
  },
  {
    "version": "0.19",
    "date": "2026-06-10",
    "headline": "Add icon.svg — feed lines on emerald green",
    "commit": "521b135",
    "bullets": []
  },
  {
    "version": "0.18",
    "date": "2026-06-07",
    "headline": "Side-panel preview on desktop + full S3 image metadata",
    "commit": "3f5b5d5",
    "bullets": []
  },
  {
    "version": "0.17",
    "date": "2026-06-07",
    "headline": "/amazon zgbs catalog + v0.5 README",
    "commit": "7a4cda8",
    "was": "0.5",
    "bullets": []
  },
  {
    "version": "0.16",
    "date": "2026-06-07",
    "headline": "Populate v1 data layer — S3 screenshots/prompts + Mongo wiki cache",
    "commit": "e730159",
    "bullets": []
  },
  {
    "version": "0.15",
    "date": "2026-06-07",
    "headline": "New routes (amazon, wikivoyage, images), screenshots, GA enrichment",
    "commit": "c419180",
    "was": "0.5.0",
    "bullets": [
      "Dedicated /amazon, /wikivoyage, /images routes with their own browser/scroller views",
      "17 site screenshots + 100 prompt PNGs shipped to com27",
      "Global view-persistence (default = scroller on mobile, grid on desktop)",
      "Dual-channel YouTube (RSS + handle resolver)",
      "Mongo wiki cache fallback + com27 PublicReadScroller bucket policy"
    ]
  },
  {
    "version": "0.14",
    "date": "2026-06-07",
    "headline": "Wikipedia page loads reliably",
    "commit": "8242439",
    "bullets": [
      "Live-fallback when scroller_wiki_index is empty",
      "Switch to generator=random Action API (1 call, reliably 24+ items)",
      "Defeat Next.js fetch dedup in fetchWikiRandom paginator"
    ]
  },
  {
    "version": "0.13",
    "date": "2026-06-01",
    "headline": "CTAs everywhere, content polish, wiki master index",
    "commit": "f1072cc",
    "was": "0.4.0",
    "bullets": [
      "Error boundaries (error.tsx, global-error.tsx, not-found.tsx)",
      "robots.txt + sitemap.xml + security headers + per-route OG metadata",
      "Supabase auth middleware + /admin shell + curated /sites",
      "First Vercel deploy to scroller-psi + scroller-bay"
    ]
  },
  {
    "version": "0.12",
    "date": "2026-05-30",
    "headline": "Prod-readiness Phase 6 (errors, SEO, security headers, OG)",
    "commit": "6f73494",
    "was": "0.3.0",
    "bullets": []
  },
  {
    "version": "0.11",
    "date": "2026-05-29",
    "headline": "Mongo Amazon (AzDB+AmazonDB), wiki 100+cache, full-width sites, loader",
    "commit": "d9061f6",
    "was": "0.2.2",
    "bullets": []
  },
  {
    "version": "0.10",
    "date": "2026-05-29",
    "headline": "Home browser parity, fresh random, S3 images source, sources in nav",
    "commit": "cabb78a",
    "was": "0.2.1",
    "bullets": []
  },
  {
    "version": "0.9",
    "date": "2026-05-29",
    "headline": "Unified view+sort, modal-first nav, /items/[id], Amazon source",
    "commit": "3ea194a",
    "was": "0.2.0",
    "bullets": []
  },
  {
    "version": "0.8",
    "date": "2026-05-29",
    "headline": "Soften CMS reads when supabase envs absent (fix server-side exception)",
    "commit": "3d97627",
    "bullets": []
  },
  {
    "version": "0.7",
    "date": "2026-05-29",
    "headline": "Add sticky header/footer, wiki+wikivoyage sources, /sites merge, per-page search",
    "commit": "2bf2648",
    "bullets": []
  },
  {
    "version": "0.6",
    "date": "2026-05-29",
    "headline": "Guard middleware against missing supabase env (fix MIDDLEWARE_INVOCATION_FAILED)",
    "commit": "895fa2e",
    "bullets": []
  },
  {
    "version": "0.5",
    "date": "2026-05-27",
    "headline": "Add mongo+s3 admin consoles, fix branding, redirect /scroller→/",
    "commit": "7574190",
    "bullets": []
  },
  {
    "version": "0.4",
    "date": "2026-05-24",
    "headline": "Add supabase auth + /admin shell + /sites curated content",
    "commit": "352eba1",
    "bullets": []
  },
  {
    "version": "0.3",
    "date": "2026-05-24",
    "headline": "Drop basePath + bundle apps-registry for vercel",
    "commit": "0ab8d05",
    "bullets": []
  },
  {
    "version": "0.2",
    "date": "2026-05-18",
    "headline": "Bump next to ^15.5.18 (CVE-2025-66478)",
    "commit": "2ad305a",
    "bullets": []
  },
  {
    "version": "0.1",
    "date": "2026-05-17",
    "headline": "Scroller — FAD scroller engine",
    "commit": "04805d4",
    "bullets": []
  }
];
