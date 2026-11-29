"use client";

// The five views every Scroller pack gets: the vertical feed for phones, and Grid, Table, 3D and TV
// for desktops and tellies. One dataset and one rank order; the view lives in ?view= so a link opens it.
import { useCallback, useEffect, useMemo, useState } from "react";
import type { ScrollerItem, ScrollerManifest } from "@/lib/scroller";
import ScrollerFeed from "./ScrollerFeed";

export const VIEWS = ["scroller", "grid", "table", "3d", "tv"] as const;
export type PackView = (typeof VIEWS)[number];
const LABELS: Record<PackView, string> = { scroller: "Scroller", grid: "Grid", table: "Table", "3d": "3D", tv: "TV" };

type Metrics = { score?: number; wikipedia_views_30d?: number; wikipedia_trend_wow_pct?: number | null; news_articles_7d?: number | null };
type RankedItem = ScrollerItem & { rank?: number; metrics?: Metrics };

const fmt = (n?: number | null) => (n == null ? "–" : new Intl.NumberFormat("en-GB").format(n));
const initials = (name: string) => name.split(/\s+/).map((w) => w[0]).slice(0, 2).join("");

function Trend({ pct }: { pct?: number | null }) {
  if (pct == null) return <span className="text-white/35">–</span>;
  if (pct > 5) return <span className="text-emerald-400">▲ {pct}%</span>;
  if (pct < -5) return <span className="text-rose-400">▼ {Math.abs(pct)}%</span>;
  return <span className="text-white/50">steady</span>;
}

function Face({ item, className }: { item: RankedItem; className: string }) {
  return item.image ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={item.image} alt={`${item.title} (AI-made 3D figurine)`} className={`${className} object-cover`} loading="lazy" />
  ) : (
    <div className={`${className} grid place-items-center bg-gradient-to-br from-[#006699] to-[#004166] font-semibold text-white`}>{initials(item.title)}</div>
  );
}

function Switcher({ view, setView }: { view: PackView; setView: (v: PackView) => void }) {
  return (
    <nav aria-label="Views" className="flex overflow-hidden rounded-full border border-white/15 bg-black/60 text-xs backdrop-blur">
      {VIEWS.map((v) => (
        <button key={v} type="button" onClick={() => setView(v)} aria-pressed={view === v}
          className={`px-3 py-1.5 ${view === v ? "bg-[#006699] text-white" : "text-white/70 hover:text-white"}`}>
          {LABELS[v]}
        </button>
      ))}
    </nav>
  );
}

function Grid({ items }: { items: RankedItem[] }) {
  return (
    <div className="mx-auto grid max-w-7xl grid-cols-2 gap-3 px-4 pb-8 pt-4 sm:grid-cols-3 lg:grid-cols-5">
      {items.map((it, i) => (
        <article key={it.id} className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04]">
          <div className="relative"><Face item={it} className="aspect-square w-full text-3xl" />
            <span className="absolute left-2 top-2 rounded-full bg-black/70 px-2 py-0.5 text-xs font-semibold">#{it.rank ?? i + 1}</span></div>
          <div className="p-3">
            <h2 className="truncate font-semibold">{it.title}</h2>
            <p className="truncate text-xs text-white/50">{it.hook?.replace(/^#\d+ · /, "")}</p>
            {it.metrics?.score != null ? <p className="mt-1 text-xs"><b className="text-[#6cc4e8]">{it.metrics.score}</b> <span className="text-white/40">/100</span> · <Trend pct={it.metrics.wikipedia_trend_wow_pct} /></p> : null}
          </div>
        </article>
      ))}
    </div>
  );
}

function Table({ items }: { items: RankedItem[] }) {
  return (
    <div className="mx-auto max-w-6xl px-4 pb-8 pt-4">
      <div className="overflow-x-auto rounded-2xl border border-white/10">
        <table className="w-full text-left text-sm">
          <thead className="bg-white/[0.06] text-xs uppercase tracking-wider text-white/50">
            <tr><th className="px-3 py-2">#</th><th className="px-3 py-2">Name</th><th className="px-3 py-2">Role</th><th className="px-3 py-2">Group</th>
              <th className="px-3 py-2 text-right">Score</th><th className="px-3 py-2 text-right">Wikipedia 30d</th><th className="px-3 py-2 text-right">News 7d</th><th className="px-3 py-2 text-right">Week on week</th></tr>
          </thead>
          <tbody>
            {items.map((it, i) => (
              <tr key={it.id} className="border-t border-white/5">
                <td className="px-3 py-2 font-semibold">{it.rank ?? i + 1}</td>
                <td className="px-3 py-2 font-medium">{it.title}</td>
                <td className="px-3 py-2 text-white/60">{it.hook?.replace(/^#\d+ · /, "")}</td>
                <td className="px-3 py-2 text-white/60">{it.tags?.[0]}</td>
                <td className="px-3 py-2 text-right font-semibold text-[#6cc4e8]">{it.metrics?.score ?? "–"}</td>
                <td className="px-3 py-2 text-right tabular-nums">{fmt(it.metrics?.wikipedia_views_30d)}</td>
                <td className="px-3 py-2 text-right tabular-nums">{fmt(it.metrics?.news_articles_7d)}</td>
                <td className="px-3 py-2 text-right"><Trend pct={it.metrics?.wikipedia_trend_wow_pct} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// A carousel ring in CSS 3D: no WebGL, so it runs on a telly browser too. Drag, arrows or the buttons turn it.
function Ring({ items }: { items: RankedItem[] }) {
  const ring = items.slice(0, 24);
  const [turn, setTurn] = useState(0);
  const step = 360 / ring.length;
  const radius = Math.round(150 / Math.tan(Math.PI / ring.length));
  const front = ((Math.round(-turn / step) % ring.length) + ring.length) % ring.length;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "ArrowRight") setTurn((t) => t - step); if (e.key === "ArrowLeft") setTurn((t) => t + step); };
    addEventListener("keydown", onKey); return () => removeEventListener("keydown", onKey);
  }, [step]);
  const sel = ring[front];
  return (
    <div className="flex min-h-[calc(100svh-9rem)] flex-col items-center justify-center overflow-hidden py-8" style={{ perspective: "1400px" }}>
      <div className="relative h-[340px] w-[260px]" style={{ transformStyle: "preserve-3d", transform: `translateZ(-${radius}px) rotateY(${turn}deg)`, transition: "transform .7s cubic-bezier(.2,.7,.2,1)" }}>
        {ring.map((it, i) => (
          <article key={it.id} className="absolute inset-0 overflow-hidden rounded-3xl border border-white/15 bg-zinc-900 shadow-2xl"
            style={{ transform: `rotateY(${i * step}deg) translateZ(${radius}px)`, opacity: i === front ? 1 : 0.55, backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden" }}>
            <Face item={it} className="h-[250px] w-full text-6xl" />
            <div className="p-3"><p className="text-xs text-white/50">#{it.rank ?? i + 1}</p><h2 className="truncate text-lg font-semibold">{it.title}</h2></div>
          </article>
        ))}
      </div>
      <div className="mt-10 flex items-center gap-4">
        <button type="button" onClick={() => setTurn((t) => t + step)} className="rounded-full border border-white/20 px-4 py-2" aria-label="Previous">←</button>
        <p className="min-w-56 text-center text-sm"><b>{sel?.title}</b>{sel?.metrics?.score != null ? <> · {sel.metrics.score}/100</> : null}</p>
        <button type="button" onClick={() => setTurn((t) => t - step)} className="rounded-full border border-white/20 px-4 py-2" aria-label="Next">→</button>
      </div>
      <p className="mt-3 text-xs text-white/40">Top {ring.length} · arrow keys turn the ring</p>
    </div>
  );
}

// Lean-back mode for a telly: one person at a time, advancing every 8 seconds; space pauses.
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
    <div className="grid min-h-[calc(100svh-9rem)] place-items-center px-6 py-8">
      <div key={it.id} className="grid w-full max-w-6xl items-center gap-10 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]" style={{ animation: "tvIn .6s ease" }}>
        <Face item={it} className="aspect-square w-full rounded-[2.5rem] text-8xl" />
        <div className="min-w-0">
          <p className="text-2xl font-semibold text-[#6cc4e8]">#{it.rank ?? i + 1}</p>
          <h1 className="mt-2 text-balance text-5xl font-semibold tracking-tight md:text-7xl">{it.title}</h1>
          <p className="mt-3 text-xl text-white/60">{it.hook?.replace(/^#\d+ · /, "")}</p>
          {it.metrics?.score != null ? (
            <div className="mt-8">
              <div className="h-3 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-[#006699]" style={{ width: `${it.metrics.score}%` }} /></div>
              <p className="mt-2 text-lg"><b>{it.metrics.score}</b>/100 · {fmt(it.metrics.wikipedia_views_30d)} Wikipedia views · <Trend pct={it.metrics.wikipedia_trend_wow_pct} /></p>
            </div>
          ) : <p className="mt-6 text-xl text-white/70">{it.content}</p>}
        </div>
      </div>
      <p className="mt-6 text-xs text-white/40">{i + 1} / {items.length} · {paused ? "paused" : "next in 8 s"} · space pauses, arrows skip</p>
      <style>{"@keyframes tvIn{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}"}</style>
    </div>
  );
}

export default function PackViews(props: {
  manifest: ScrollerManifest;
  items: ScrollerItem[];
  allItems: ScrollerItem[];
  totalCount: number;
  showAds?: boolean;
  adsenseClient?: string | null;
  adsenseSlot?: string | null;
}) {
  const { manifest, items, allItems, totalCount } = props;
  const [view, setViewState] = useState<PackView>("scroller");
  // The page is static, so the view is read from ?view= in the browser.
  useEffect(() => {
    const v = new URLSearchParams(location.search).get("view") as PackView | null;
    if (v && (VIEWS as readonly string[]).includes(v)) setViewState(v);
  }, []);
  const setView = useCallback((v: PackView) => {
    setViewState(v);
    const url = new URL(location.href);
    if (v === "scroller") url.searchParams.delete("view"); else url.searchParams.set("view", v);
    history.replaceState(null, "", url);
  }, []);
  // Wide views show the whole ranking; the phone feed keeps the pack's gate.
  const ranked = useMemo(() => allItems as RankedItem[], [allItems]);

  if (view === "scroller") {
    return (
      <>
        <div className="fixed right-3 top-16 z-40"><Switcher view={view} setView={setView} /></div>
        <ScrollerFeed {...props} items={items} totalCount={totalCount} />
      </>
    );
  }
  return (
    <div className="min-h-[100svh] bg-zinc-950 text-white">
      <div className="sticky top-14 z-30 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-zinc-950/85 px-4 py-2 text-sm backdrop-blur md:px-8">
        <div className="min-w-0">
          <a href="/scroller" className="font-semibold tracking-tight">{manifest.name}</a>
          <span className="ml-2 hidden text-xs text-white/45 sm:inline">{manifest.tagline} · {totalCount} cards{(manifest as { updatedAt?: string }).updatedAt ? ` · updated ${(manifest as { updatedAt?: string }).updatedAt!.slice(0, 10)}` : ""}</span>
        </div>
        <Switcher view={view} setView={setView} />
      </div>
      {view === "grid" ? <Grid items={ranked} /> : view === "table" ? <Table items={ranked} /> : view === "3d" ? <Ring items={ranked} /> : <TV items={ranked} />}
    </div>
  );
}
