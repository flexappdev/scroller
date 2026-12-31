"use client";

// The five views every Scroller pack gets: the vertical feed for phones, and Grid, Table, 3D and TV
// for desktops and tellies. One dataset and one rank order; the view lives in ?view= so a link opens it.
// The page decides which items reach the browser (the pack's gate applies to every view), and the
// colours follow the pack's theme like ScrollerFeed, using neutrals that read on both.
import { Fragment, useCallback, useEffect, useState } from "react";
import type { ScrollerItem, ScrollerManifest } from "@/lib/scroller";
import AdSenseFeedCard from "@/components/AdSenseFeedCard";
import ScrollerFeed from "./ScrollerFeed";

export const VIEWS = ["scroller", "grid", "table", "3d", "tv"] as const;
export type PackView = (typeof VIEWS)[number];
const LABELS: Record<PackView, string> = { scroller: "Scroller", grid: "Grid", table: "Table", "3d": "3D", tv: "TV" };
const AD_EVERY = 20;

// Optional ranking fields a pack may carry (Tech Bros does); views show them only when present.
type Metrics = { score?: number; wikipedia_views_30d?: number; wikipedia_trend_wow_pct?: number | null; news_articles_7d?: number | null };
type RankedItem = ScrollerItem & { rank?: number; metrics?: Metrics };
type Ads = { client: string; slot: string } | null;

const fmt = (n?: number | null) => (n == null ? "–" : new Intl.NumberFormat("en-GB").format(n));
const initials = (name: string) => name.split(/\s+/).map((w) => w[0]).slice(0, 2).join("");
const subtitle = (it: RankedItem) => it.hook?.replace(/^#\d+ · /, "");

function Trend({ pct }: { pct?: number | null }) {
  if (pct == null) return <span className="opacity-40">–</span>;
  if (pct > 5) return <span className="text-emerald-500">▲ {pct}%</span>;
  if (pct < -5) return <span className="text-rose-500">▼ {Math.abs(pct)}%</span>;
  return <span className="opacity-60">steady</span>;
}

function Face({ item, className }: { item: RankedItem; className: string }) {
  return item.image ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={item.image} alt={item.title} className={`${className} object-cover`} loading="lazy" />
  ) : (
    <div className={`${className} grid place-items-center bg-gradient-to-br from-[#006699] to-[#004166] font-semibold text-white`}>{initials(item.title)}</div>
  );
}

function Switcher({ view, setView, views }: { view: PackView; setView: (v: PackView) => void; views: readonly PackView[] }) {
  return (
    <nav aria-label="Views" className="flex overflow-hidden rounded-full border border-zinc-500/30 bg-zinc-500/10 text-xs backdrop-blur">
      {views.map((v) => (
        <button key={v} type="button" onClick={() => setView(v)} aria-pressed={view === v}
          className={`px-3 py-1.5 ${view === v ? "bg-[#006699] text-white" : "opacity-70 hover:opacity-100"}`}>
          {LABELS[v]}
        </button>
      ))}
    </nav>
  );
}

function Grid({ items, ads }: { items: RankedItem[]; ads: Ads }) {
  return (
    <div className="mx-auto grid max-w-7xl grid-cols-2 gap-3 px-4 pb-8 pt-4 sm:grid-cols-3 lg:grid-cols-5">
      {items.map((it, i) => (
        <Fragment key={it.id}>
          <article className="overflow-hidden rounded-2xl border border-zinc-500/20 bg-zinc-500/5">
            <div className="relative"><Face item={it} className="aspect-square w-full text-3xl" />
              <span className="absolute left-2 top-2 rounded-full bg-black/70 px-2 py-0.5 text-xs font-semibold text-white">#{it.rank ?? i + 1}</span></div>
            <div className="p-3">
              <h2 className="truncate font-semibold">{it.title}</h2>
              <p className="truncate text-xs opacity-60">{subtitle(it) ?? it.tags?.[0]}</p>
              {it.metrics?.score != null ? <p className="mt-1 text-xs"><b className="text-[#0088bb]">{it.metrics.score}</b> <span className="opacity-50">/100</span> · <Trend pct={it.metrics.wikipedia_trend_wow_pct} /></p> : null}
            </div>
          </article>
          {ads && (i + 1) % AD_EVERY === 0 ? <div className="col-span-full"><AdSenseFeedCard client={ads.client} slot={ads.slot} afterItem={i + 1} /></div> : null}
        </Fragment>
      ))}
    </div>
  );
}

function Table({ items, ads }: { items: RankedItem[]; ads: Ads }) {
  const has = (key: keyof Metrics) => items.some((it) => it.metrics?.[key] != null);
  const cols = { score: has("score"), wiki: has("wikipedia_views_30d"), news: has("news_articles_7d"), trend: has("wikipedia_trend_wow_pct") };
  const hasSub = items.some((it) => subtitle(it));
  return (
    <div className="mx-auto max-w-6xl px-4 pb-8 pt-4">
      <div className="overflow-x-auto rounded-2xl border border-zinc-500/20">
        <table className="w-full text-left text-sm">
          <thead className="bg-zinc-500/10 text-xs uppercase tracking-wider opacity-70">
            <tr>
              <th className="px-3 py-2">#</th><th className="px-3 py-2">Name</th>
              {hasSub ? <th className="px-3 py-2">About</th> : null}<th className="px-3 py-2">Group</th>
              {cols.score ? <th className="px-3 py-2 text-right">Score</th> : null}
              {cols.wiki ? <th className="px-3 py-2 text-right">Wikipedia 30d</th> : null}
              {cols.news ? <th className="px-3 py-2 text-right">News 7d</th> : null}
              {cols.trend ? <th className="px-3 py-2 text-right">Week on week</th> : null}
            </tr>
          </thead>
          <tbody>
            {items.map((it, i) => (
              <tr key={it.id} className="border-t border-zinc-500/15">
                <td className="px-3 py-2 font-semibold">{it.rank ?? i + 1}</td>
                <td className="px-3 py-2 font-medium">{it.title}</td>
                {hasSub ? <td className="px-3 py-2 opacity-70">{subtitle(it)}</td> : null}
                <td className="px-3 py-2 opacity-70">{it.tags?.[0]}</td>
                {cols.score ? <td className="px-3 py-2 text-right font-semibold text-[#0088bb]">{it.metrics?.score ?? "–"}</td> : null}
                {cols.wiki ? <td className="px-3 py-2 text-right tabular-nums">{fmt(it.metrics?.wikipedia_views_30d)}</td> : null}
                {cols.news ? <td className="px-3 py-2 text-right tabular-nums">{fmt(it.metrics?.news_articles_7d)}</td> : null}
                {cols.trend ? <td className="px-3 py-2 text-right"><Trend pct={it.metrics?.wikipedia_trend_wow_pct} /></td> : null}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {ads ? <div className="mt-6"><AdSenseFeedCard client={ads.client} slot={ads.slot} afterItem={items.length} /></div> : null}
    </div>
  );
}

// A carousel ring in CSS 3D: no WebGL, so it runs on a telly browser too. Offered only for 3+ items.
function Ring({ items }: { items: RankedItem[] }) {
  const ring = items.slice(0, 24);
  const [turn, setTurn] = useState(0);
  const step = 360 / ring.length;
  const radius = Math.max(200, Math.round(150 / Math.tan(Math.PI / Math.max(ring.length, 3))));
  const front = ((Math.round(-turn / step) % ring.length) + ring.length) % ring.length;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "ArrowRight") setTurn((t) => t - step); if (e.key === "ArrowLeft") setTurn((t) => t + step); };
    addEventListener("keydown", onKey); return () => removeEventListener("keydown", onKey);
  }, [step]);
  const sel = ring[front];
  return (
    <div className="flex min-h-[calc(100svh-11rem)] flex-col items-center justify-center overflow-hidden py-8" style={{ perspective: "1400px" }}>
      <div className="relative h-[340px] w-[260px]" style={{ transformStyle: "preserve-3d", transform: `translateZ(-${radius}px) rotateY(${turn}deg)`, transition: "transform .7s cubic-bezier(.2,.7,.2,1)" }}>
        {ring.map((it, i) => (
          <article key={it.id} className="absolute inset-0 overflow-hidden rounded-3xl border border-zinc-500/30 bg-zinc-900 text-white shadow-2xl"
            style={{ transform: `rotateY(${i * step}deg) translateZ(${radius}px)`, opacity: i === front ? 1 : 0.55, backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden" }}>
            <Face item={it} className="h-[250px] w-full text-6xl" />
            <div className="p-3"><p className="text-xs opacity-60">#{it.rank ?? i + 1}</p><h2 className="truncate text-lg font-semibold">{it.title}</h2></div>
          </article>
        ))}
      </div>
      <div className="mt-10 flex items-center gap-4">
        <button type="button" onClick={() => setTurn((t) => t + step)} className="rounded-full border border-zinc-500/40 px-4 py-2" aria-label="Previous">←</button>
        <p className="min-w-56 text-center text-sm"><b>{sel?.title}</b>{sel?.metrics?.score != null ? <> · {sel.metrics.score}/100</> : null}</p>
        <button type="button" onClick={() => setTurn((t) => t - step)} className="rounded-full border border-zinc-500/40 px-4 py-2" aria-label="Next">→</button>
      </div>
      <p className="mt-3 text-xs opacity-50">Top {ring.length} · arrow keys turn the ring</p>
    </div>
  );
}

// Lean-back mode for a telly: one card at a time, advancing every 8 seconds; space pauses.
function TV({ items }: { items: RankedItem[] }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const next = useCallback(() => setI((x) => (x + 1) % items.length), [items.length]);
  useEffect(() => { if (paused) return; const t = setTimeout(next, 8000); return () => clearTimeout(t); }, [i, paused, next]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === " ") { e.preventDefault(); setPaused((p) => !p); }
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") setI((x) => (x - 1 + items.length) % items.length);
    };
    addEventListener("keydown", onKey); return () => removeEventListener("keydown", onKey);
  }, [items.length, next]);
  const it = items[i];
  return (
    <div className="grid min-h-[calc(100svh-11rem)] place-items-center px-6 py-8">
      <div key={it.id} className="grid w-full max-w-6xl items-center gap-10 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]" style={{ animation: "tvIn .6s ease" }}>
        <Face item={it} className="aspect-square w-full rounded-[2.5rem] text-8xl" />
        <div className="min-w-0">
          <p className="text-2xl font-semibold text-[#0088bb]">#{it.rank ?? i + 1}</p>
          <h1 className="mt-2 text-balance text-5xl font-semibold tracking-tight md:text-7xl">{it.title}</h1>
          {subtitle(it) ? <p className="mt-3 text-xl opacity-60">{subtitle(it)}</p> : null}
          {it.metrics?.score != null ? (
            <div className="mt-8">
              <div className="h-3 overflow-hidden rounded-full bg-zinc-500/20"><div className="h-full rounded-full bg-[#006699]" style={{ width: `${it.metrics.score}%` }} /></div>
              <p className="mt-2 text-lg"><b>{it.metrics.score}</b>/100{it.metrics.wikipedia_views_30d != null ? <> · {fmt(it.metrics.wikipedia_views_30d)} Wikipedia views</> : null} · <Trend pct={it.metrics.wikipedia_trend_wow_pct} /></p>
            </div>
          ) : <p className="mt-6 text-xl opacity-75">{it.content}</p>}
        </div>
      </div>
      <p className="mt-6 text-xs opacity-50">{i + 1} / {items.length} · {paused ? "paused" : "next in 8 s"} · space pauses, arrows skip</p>
      <style>{"@keyframes tvIn{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}"}</style>
    </div>
  );
}

export default function PackViews(props: {
  manifest: ScrollerManifest;
  items: ScrollerItem[];
  totalCount: number;
  showAds?: boolean;
  adsenseClient?: string | null;
  adsenseSlot?: string | null;
}) {
  const { manifest, items, totalCount, showAds, adsenseClient, adsenseSlot } = props;
  const ranked = items as RankedItem[];
  const views = VIEWS.filter((v) => v !== "3d" || ranked.length >= 3);
  const ads: Ads = showAds && adsenseClient && adsenseSlot ? { client: adsenseClient, slot: adsenseSlot } : null;
  const dark = manifest.theme !== "light";
  const [view, setViewState] = useState<PackView>("scroller");
  // The page is static, so the view is chosen in the browser: ?view= wins; otherwise the device decides
  // (phone → Scroller, tablet → Grid, laptop or desktop → Table). TV and 3D are picked by hand.
  useEffect(() => {
    const v = new URLSearchParams(location.search).get("view") as PackView | null;
    if (v && (views as readonly string[]).includes(v)) setViewState(v);
    else if (innerWidth >= 1200) setViewState("table");
    else if (innerWidth >= 768) setViewState("grid");
  }, [views]);
  const setView = useCallback((v: PackView) => {
    setViewState(v);
    const url = new URL(location.href);
    if (v === "scroller") url.searchParams.delete("view"); else url.searchParams.set("view", v);
    history.replaceState(null, "", url);
  }, []);

  if (view === "scroller") {
    return (
      <>
        <div className={`fixed right-3 top-16 z-40 ${dark ? "text-white" : "text-zinc-950"}`}><Switcher view={view} setView={setView} views={views} /></div>
        <ScrollerFeed {...props} />
      </>
    );
  }
  // The site's sticky header is h-14 and its footer 4.5rem; the bar sits under the header.
  return (
    <div className={`min-h-[calc(100svh-8rem)] ${dark ? "bg-zinc-950 text-white" : "bg-zinc-50 text-zinc-950"}`}>
      <div className={`sticky top-14 z-30 flex flex-wrap items-center justify-between gap-2 border-b border-zinc-500/20 px-4 py-2 text-sm backdrop-blur md:px-8 ${dark ? "bg-zinc-950/85" : "bg-zinc-50/85"}`}>
        <div className="min-w-0">
          <a href="/scroller" className="font-semibold tracking-tight">{manifest.name}</a>
          <span className="ml-2 hidden text-xs opacity-60 sm:inline">{manifest.tagline} · {totalCount} cards{(manifest as { updatedAt?: string }).updatedAt ? ` · updated ${(manifest as { updatedAt?: string }).updatedAt!.slice(0, 10)}` : ""}</span>
        </div>
        <Switcher view={view} setView={setView} views={views} />
      </div>
      {view === "grid" ? <Grid items={ranked} ads={ads} /> : view === "table" ? <Table items={ranked} ads={ads} /> : view === "3d" ? <Ring items={ranked} /> : <TV items={ranked} />}
    </div>
  );
}
