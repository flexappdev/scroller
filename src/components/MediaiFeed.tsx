"use client";

import { Fragment, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Bookmark, ExternalLink, Info, Share2, Volume2, VolumeX } from "lucide-react";
import type { MediaiArticle, MediaiPage, MediaiTotals } from "@/lib/mediai";
import MediaDetailSheet from "./MediaDetailSheet";
import AdSenseFeedCard from "./AdSenseFeedCard";
import AmazonPickCard from "./AmazonPickCard";
import { Heart } from "lucide-react";
import SmartImg from "./SmartImg";
import { Lines, Loader } from "./Loader";
import { count, useShareAssetTotal } from "@/lib/asset-total";
import { useWikiSummary } from "@/lib/wiki-summary";
import { pushHistory, useLikesSaves } from "@/lib/likes-saves";

function mergeArticles(current: MediaiArticle[], incoming: MediaiArticle[]): MediaiArticle[] {
  const byId = new Map(current.map((item) => [item.id, { ...item, videoUrls: [...item.videoUrls] }]));

  for (const item of incoming) {
    const existing = byId.get(item.id);
    if (!existing) {
      byId.set(item.id, { ...item, videoUrls: [...item.videoUrls] });
      continue;
    }

    existing.imageUrl ||= item.imageUrl;
    existing.audioUrl ||= item.audioUrl;
    existing.sourceUrl ||= item.sourceUrl;
    existing.updatedAt = Math.max(existing.updatedAt, item.updatedAt);
    existing.assetCount += item.assetCount;
    existing.videoUrls = [...new Set([...existing.videoUrls, ...item.videoUrls])];
  }

  // Map preserves the existing display order. New pages append without moving
  // the card currently under the user's finger.
  return [...byId.values()];
}

function shuffled<T>(input: T[]): T[] {
  const next = [...input];
  for (let i = next.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [next[i], next[j]] = [next[j], next[i]];
  }
  return next;
}

export default function MediaiFeed({
  initial,
  showAds = false,
  adsenseClient,
  adsenseSlot,
  provider = null,
  amazonTag = null,
  amazonMarketplace = "www.amazon.co.uk",
}: {
  initial: MediaiPage;
  showAds?: boolean;
  adsenseClient?: string | null;
  adsenseSlot?: string | null;
  provider?: string | null;
  amazonTag?: string | null;
  amazonMarketplace?: string;
}) {
  const adsEnabled = Boolean(showAds && adsenseClient && adsenseSlot);
  const [items, setItems] = useState<MediaiArticle[]>(initial.items);
  const [nextOffset, setNextOffset] = useState<number | null>(initial.nextOffset);
  const [activeIndex, setActiveIndex] = useState(0);
  const [loadingMore, setLoadingMore] = useState(false);
  const [detail, setDetail] = useState<MediaiArticle | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
  const feedRef = useRef<HTMLDivElement>(null);
  const [totals, setTotals] = useState<MediaiTotals | null>(null);

  // Counted after the feed is on screen, so it never slows the first card.
  useEffect(() => {
    let live = true;
    fetch(`/api/mediai/totals${provider ? `?provider=${encodeURIComponent(provider)}` : ""}`)
      .then((response) => (response.ok ? response.json() : null))
      .then((value: MediaiTotals | null) => { if (live && value?.total) setTotals(value); })
      .catch(() => undefined);
    return () => { live = false; };
  }, [provider]);

  const kinds = totals ? `${count(totals.image)} images, ${count(totals.video)} videos, ${count(totals.audio)} audio` : undefined;
  useShareAssetTotal(
    detail
      ? { total: detail.assetCount, label: `asset${detail.assetCount === 1 ? "" : "s"} for ${detail.topic}` }
      : totals ? { total: totals.total, label: "assets", detail: kinds } : null,
  );

  useEffect(() => {
    try {
      const rows = JSON.parse(localStorage.getItem("scroller:saved") || "[]") as Array<{ id?: string }>;
      setSavedIds(new Set(rows.map((row) => row.id).filter((id): id is string => Boolean(id))));
    } catch {
      setSavedIds(new Set());
    }
  }, []);

  const toggleSave = useCallback((item: MediaiArticle) => {
    try {
      const key = "scroller:saved";
      const rows = JSON.parse(localStorage.getItem(key) || "[]") as Array<{
        id: string;
        topic: string;
        sourceUrl: string;
        imageUrl: string | null;
        savedAt: number;
      }>;
      const exists = rows.some((row) => row.id === item.id);
      const next = exists
        ? rows.filter((row) => row.id !== item.id)
        : [{ id: item.id, topic: item.topic, sourceUrl: item.sourceUrl, imageUrl: item.imageUrl, savedAt: Date.now() }, ...rows];
      localStorage.setItem(key, JSON.stringify(next.slice(0, 250)));
      setSavedIds(new Set(next.map((row) => row.id)));
      window.dispatchEvent(new CustomEvent("scroller:saved-changed"));
    } catch {
      // Saving is a progressive enhancement; the feed still works if storage is unavailable.
    }
  }, []);

  const closeDetail = useCallback(() => {
    setDetail(null);
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    if (!url.searchParams.has("card")) return;
    url.searchParams.delete("card");
    window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}${url.hash}`);
  }, []);

  const openDetail = useCallback((item: MediaiArticle) => {
    setDetail((current) => (current?.id === item.id ? null : item));
    pushHistory(`mediai:${item.id}`, {
      title: item.topic,
      kind: "mediai",
      href: item.provider === "chatgpt"
        ? `/chatgpt?card=${encodeURIComponent(item.id)}`
        : `/items/${encodeURIComponent(`wiki:${item.topic.replaceAll(" ", "_")}`)}`,
    });
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    const already = url.searchParams.get("card") === item.id;
    if (already) url.searchParams.delete("card");
    else url.searchParams.set("card", item.id);
    window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}${url.hash}`);
  }, []);

  const loadMore = useCallback(async () => {
    if (nextOffset == null || loadingMore) return;
    setLoadingMore(true);
    try {
      const providerQuery = provider ? `&provider=${encodeURIComponent(provider)}` : "";
      const response = await fetch(`/api/mediai?offset=${nextOffset}&limit=220${providerQuery}`);
      if (!response.ok) return;
      const page = (await response.json()) as MediaiPage;
      setItems((current) => mergeArticles(current, shuffled(page.items)));
      setNextOffset(page.nextOffset);
    } catch (error) {
      console.warn("[mediai-feed] load more failed", error);
    } finally {
      setLoadingMore(false);
    }
  }, [loadingMore, nextOffset, provider]);

  useEffect(() => {
    if (activeIndex >= items.length - 6) void loadMore();
  }, [activeIndex, items.length, loadMore]);

  useEffect(() => {
    const el = feedRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    // v3.4 — IO picks the card the user is actually on, which stays correct
    // under fast swipes where scrollTop maths lags a frame or two.
    const sections = Array.from(el.querySelectorAll<HTMLElement>("[data-card-index]"));
    if (sections.length === 0) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (!visible) return;
        const idx = Number(visible.target.getAttribute("data-card-index"));
        if (Number.isFinite(idx)) setActiveIndex(idx);
      },
      { root: el, threshold: [0.5, 0.75, 1] },
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [items.length]);

  useEffect(() => {
    window.dispatchEvent(new CustomEvent("scroller:position", { detail: { index: activeIndex, total: items.length } }));
    // Sync open sidebar to the active card as the user scrolls.
    setDetail((current) => {
      if (!current) return current;
      const nextItem = items[activeIndex];
      if (!nextItem || nextItem.id === current.id) return current;
      // Also update the ?card= URL param so the deep-link stays honest.
      if (typeof window !== "undefined") {
        const url = new URL(window.location.href);
        url.searchParams.set("card", nextItem.id);
        window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}${url.hash}`);
      }
      return nextItem;
    });
  }, [activeIndex, items]);

  const goTo = useCallback((index: number) => {
    const el = feedRef.current;
    if (!el || items.length === 0) return;
    // v3.2 — wrap around so prev on card 0 lands on the last card
    // and next on the last card lands on card 0. Always scrollable.
    const total = items.length;
    const target = ((index % total) + total) % total;
    const targetCard = el.querySelector<HTMLElement>(`[data-card-index="${target}"]`);
    targetCard?.scrollIntoView({ behavior: "smooth", block: "start" });
    setActiveIndex(target);
  }, [items.length]);

  // Links copied from the detail sheet are real restorable deep links. The
  // topic card is part of the initial Mediai window, even though its display
  // order is shuffled on each request.
  useEffect(() => {
    const cardId = new URLSearchParams(window.location.search).get("card");
    if (!cardId) return;
    const index = items.findIndex((item) => item.id === cardId);
    if (index < 0) return;
    setDetail(items[index]);
    goTo(index);
  }, [goTo, items]);

  const shuffle = useCallback(() => {
    setRefreshing(true);
    setItems((current) => shuffled(current));
    setActiveIndex(0);
    feedRef.current?.scrollTo({ top: 0, behavior: "instant" });
    window.setTimeout(() => setRefreshing(false), 420);
  }, []);

  const applySort = useCallback((mode: "random" | "ranked" | "alpha") => {
    setRefreshing(true);
    setItems((current) => {
      if (mode === "alpha") return [...current].sort((a, b) => a.topic.localeCompare(b.topic));
      if (mode === "ranked") return [...current].sort((a, b) => (b.assetCount ?? 0) - (a.assetCount ?? 0));
      return shuffled(current);
    });
    setActiveIndex(0);
    feedRef.current?.scrollTo({ top: 0, behavior: "instant" });
    window.setTimeout(() => setRefreshing(false), 420);
  }, []);

  const [viewMode, setViewMode] = useState<"scroll" | "grid" | "table">("scroll");

  useEffect(() => {
    try {
      const v = localStorage.getItem("scroller:view");
      if (v === "grid" || v === "table" || v === "scroll") setViewMode(v);
    } catch {}
  }, []);

  useEffect(() => {
    function onNavigate(event: Event) {
      const detail = (event as CustomEvent<{ direction: "prev" | "next" }>).detail;
      goTo(activeIndex + (detail?.direction === "prev" ? -1 : 1));
    }
    function onRandom() {
      shuffle();
    }
    function onSort(event: Event) {
      const detail = (event as CustomEvent<"random" | "ranked" | "alpha">).detail;
      if (detail === "random" || detail === "ranked" || detail === "alpha") applySort(detail);
    }
    function onView(event: Event) {
      const detail = (event as CustomEvent<"scroll" | "grid" | "table">).detail;
      if (detail === "scroll" || detail === "grid" || detail === "table") setViewMode(detail);
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "ArrowDown" || event.key === "PageDown") {
        event.preventDefault();
        goTo(activeIndex + 1);
      }
      if (event.key === "ArrowUp" || event.key === "PageUp") {
        event.preventDefault();
        goTo(activeIndex - 1);
      }
    }
    window.addEventListener("scroller:nav", onNavigate as EventListener);
    window.addEventListener("scroller:random", onRandom);
    window.addEventListener("scroller:sort", onSort as EventListener);
    window.addEventListener("scroller:view", onView as EventListener);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("scroller:nav", onNavigate as EventListener);
      window.removeEventListener("scroller:random", onRandom);
      window.removeEventListener("scroller:sort", onSort as EventListener);
      window.removeEventListener("scroller:view", onView as EventListener);
      window.removeEventListener("keydown", onKey);
    };
  }, [activeIndex, goTo, shuffle, applySort]);

  if (items.length === 0) {
    return (
      <main className="fixed inset-0 z-20 flex items-center justify-center bg-black px-8 text-white">
        <div className="max-w-sm text-center">
          <p className="text-xs font-black uppercase tracking-[0.24em] text-pink-400">Scroller · Mediai</p>
          <h1 className="mt-3 text-3xl font-black tracking-tight">No Mediai rows yet.</h1>
          <p className="mt-3 text-sm leading-6 text-white/55">The home feed now reads AIDB.media_baseline directly. Check the Mediai Mongo sync if this stays empty.</p>
          <Link href="/browse" className="mt-6 inline-flex rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm font-bold text-white/85">Open legacy browser</Link>
        </div>
      </main>
    );
  }

  if (viewMode === "grid") {
    return (
      <main className="fixed inset-0 z-20 overflow-hidden bg-black text-white" data-testid="mediai-feed">
        <div className="h-[100dvh] w-full overflow-y-auto pb-[5rem] pt-14">
          <FeedBar loaded={items.length} total={totals?.total ?? null} kinds={kinds} more={nextOffset !== null} loading={loadingMore} onMore={loadMore} />
          <div className="grid grid-cols-[repeat(auto-fill,minmax(90px,1fr))] gap-1 p-1">
            {items.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => openDetail(item)}
                className="relative aspect-square overflow-hidden bg-zinc-900 group"
                aria-label={item.topic}
                title={item.topic}
              >
                {item.imageUrl && (
                  <SmartImg src={item.imageUrl} alt="" className="h-full w-full object-cover" />
                )}
                <span className="absolute inset-x-0 bottom-0 truncate bg-gradient-to-t from-black/80 to-transparent px-1.5 py-1 text-[9px] font-bold text-white opacity-0 group-hover:opacity-100">{item.topic}</span>
              </button>
            ))}
          </div>
        </div>
        <MediaDetailSheet item={detail} onClose={closeDetail} />
      </main>
    );
  }

  if (viewMode === "table") {
    return (
      <main className="fixed inset-0 z-20 overflow-hidden bg-black text-white" data-testid="mediai-feed">
        <div className="h-[100dvh] w-full overflow-y-auto pb-[5rem] pt-14">
          <FeedBar loaded={items.length} total={totals?.total ?? null} kinds={kinds} more={nextOffset !== null} loading={loadingMore} onMore={loadMore} />
          <ul className="divide-y divide-zinc-900">
            {items.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => openDetail(item)}
                  className="flex w-full items-center gap-3 px-3 py-2 text-left hover:bg-zinc-950/60"
                >
                  {item.imageUrl && (
                    <SmartImg src={item.imageUrl} alt="" className="h-10 w-10 shrink-0 rounded object-cover" />
                  )}
                  <span className="min-w-0 flex-1 truncate text-sm font-medium">{item.topic}</span>
                  <span className="shrink-0 rounded-full border border-zinc-800 px-2 py-0.5 text-[10px] font-mono text-zinc-500">{item.provider === "chatgpt" ? "chatgpt" : "mediai"}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
        <MediaDetailSheet item={detail} onClose={closeDetail} />
      </main>
    );
  }

  return (
    <main className="fixed inset-0 z-20 overflow-hidden bg-black text-white" data-testid="mediai-feed" aria-busy={refreshing}>
      <div
        ref={feedRef}
        className={[
          "h-[100dvh] w-full snap-y snap-mandatory overflow-y-auto overscroll-y-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
          "transition-[opacity,transform] duration-200",
          refreshing ? "scale-[0.992] opacity-60" : "scale-100 opacity-100",
        ].join(" ")}
      >
        {items.map((item, index) => (
          <Fragment key={item.id}>
            <MediaCard
              near={Math.abs(index - activeIndex) <= 2}
              next={Math.abs(index - activeIndex) <= 1}
              assets={totals?.total ?? null}
              item={item}
              index={index}
              total={items.length}
              active={index === activeIndex}
              onOpenDetail={() => openDetail(item)}
              saved={savedIds.has(item.id)}
              onToggleSave={() => toggleSave(item)}
            />
            {adsEnabled && (index + 1) % 20 === 0 ? (
              <AdSenseFeedCard
                client={adsenseClient!}
                slot={adsenseSlot!}
                afterItem={index + 1}
              />
            ) : null}
            {amazonTag && (index + 1) % 10 === 0 && (index + 1) % 20 !== 0 ? (
              <AmazonPickCard
                topic={item.topic}
                tag={amazonTag}
                marketplace={amazonMarketplace}
                afterItem={index + 1}
              />
            ) : null}
          </Fragment>
        ))}
      </div>
      {(refreshing || (loadingMore && activeIndex >= items.length - 2)) && (
        <div className="pointer-events-none absolute inset-x-0 top-[4.25rem] z-30 flex justify-center">
          <Loader label={refreshing ? "Rolling the dice" : "Loading more cards"} className="loader-pill rounded-full px-4 py-2" />
        </div>
      )}
      <MediaDetailSheet item={detail} onClose={closeDetail} />
    </main>
  );
}

function FeedBar({ loaded, total, kinds, more, loading, onMore }: { loaded: number; total: number | null; kinds?: string; more: boolean; loading: boolean; onMore: () => void }) {
  return (
    <div className="flex min-h-11 flex-wrap items-center gap-x-3 gap-y-1 px-3 py-2 text-xs text-zinc-400">
      <span><b className="text-sm tabular-nums text-zinc-100">{total === null ? "…" : count(total)}</b> assets</span>
      {kinds && <span className="hidden sm:inline">{kinds}</span>}
      <span className="ml-auto tabular-nums">{count(loaded)} topics loaded</span>
      {loading ? <Loader label="Loading more" className="text-xs" /> : more ? <button type="button" onClick={onMore} className="rounded-full border px-3 py-1 font-semibold text-zinc-100" style={{ borderColor: "var(--border-strong)" }}>Load more</button> : null}
    </div>
  );
}

type CardProps = {
  item: MediaiArticle;
  index: number;
  total: number;
  assets: number | null;
  active: boolean;
  near: boolean;
  next: boolean;
  onOpenDetail: () => void;
  saved: boolean;
  onToggleSave: () => void;
};

/** Only the card you're on and its neighbours are drawn; the rest just hold their place. */
function MediaCard(props: CardProps) {
  return (
    <section data-card-index={props.index} className="relative h-[100dvh] w-full snap-start snap-always overflow-hidden bg-zinc-950" aria-label={props.item.topic}>
      {props.near && <CardBody {...props} />}
    </section>
  );
}

function CardBody({
  item,
  index,
  total,
  assets,
  next,
  active,
  onOpenDetail,
  saved,
  onToggleSave,
}: CardProps) {
  const [pictureReady, setPictureReady] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const { summary, loading: loadingWords } = useWikiSummary(next && item.provider !== "chatgpt" ? item.topic : null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const [audioPlaying, setAudioPlaying] = useState(false);
  const videoUrl = item.videoUrls.length ? item.videoUrls[index % item.videoUrls.length] : null;
  const { isLiked, toggleLike, hydrated } = useLikesSaves();
  const likeId = `mediai:${item.id}`;
  const liked = hydrated && isLiked(likeId);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (active) void video.play().catch(() => undefined);
    else video.pause();
  }, [active, videoUrl]);

  useEffect(() => {
    if (active) return;
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }
    setAudioPlaying(false);
  }, [active]);

  const toggleAudio = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      try {
        await audio.play();
        setAudioPlaying(true);
      } catch {}
    } else {
      audio.pause();
      setAudioPlaying(false);
    }
  };

  const share = async () => {
    try {
      if (navigator.share) await navigator.share({ title: item.topic, url: item.sourceUrl });
      else await navigator.clipboard.writeText(item.sourceUrl);
    } catch {}
  };

  const mediaLabel = [
    item.imageUrl ? "image" : null,
    item.videoUrls.length ? `${item.videoUrls.length} video${item.videoUrls.length === 1 ? "" : "s"}` : null,
    item.audioUrl ? "audio" : null,
  ].filter(Boolean).join(" · ");

  return (
    <>
      <button
        type="button"
        onClick={onOpenDetail}
        aria-label={`Open details for ${item.topic}`}
        className="absolute inset-0 z-[5] cursor-pointer bg-transparent"
      />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_30%,#0b3a52_0%,#141414_52%,#0a0a0a_100%)]" />
      {item.imageUrl && (
        <SmartImg src={item.imageUrl} alt="" size={next ? "full" : "thumb"} priority={active} onReady={() => setPictureReady(true)} className="absolute inset-0 h-full w-full object-cover" />
      )}
      {videoUrl && (
        <video
          ref={videoRef}
          src={videoUrl}
          muted
          loop
          playsInline
          preload={active ? "auto" : "none"}
          onPlaying={() => setVideoReady(true)}
          onError={() => setVideoFailed(true)}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-300 ${videoReady ? "opacity-100" : "opacity-0"}`}
        />
      )}
      {active && (item.imageUrl ? !pictureReady : videoUrl && !videoReady && !videoFailed) && (
        <div className="loader-late pointer-events-none absolute inset-0 z-[6] flex items-center justify-center">
          <Loader label={item.imageUrl ? "Loading picture" : "Loading video"} className="loader-pill rounded-full px-4 py-2" />
        </div>
      )}
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,.52)_0%,rgba(0,0,0,.04)_34%,rgba(0,0,0,.25)_58%,rgba(0,0,0,.94)_100%)]" />

      {item.audioUrl && <audio ref={audioRef} src={item.audioUrl} preload="none" onEnded={() => setAudioPlaying(false)} />}

      <div className="absolute right-3 z-20 flex flex-col gap-4" style={{ bottom: "calc(184px + env(safe-area-inset-bottom))" }} onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          onClick={() => toggleLike(likeId)}
          aria-label={liked ? "Unlike" : "Like"}
          className="flex min-w-12 flex-col items-center gap-1"
          style={{ color: liked ? "var(--accent)" : "rgba(255,255,255,0.9)" }}
        >
          <span
            className="flex h-11 w-11 items-center justify-center rounded-full border backdrop-blur-xl transition-colors"
            style={{
              borderColor: liked ? "var(--accent)" : "rgba(255,255,255,0.15)",
              background: liked ? "color-mix(in oklch, var(--accent) 24%, rgba(0,0,0,0.35))" : "rgba(0,0,0,0.35)",
            }}
          >
            <Heart className="h-5 w-5" fill={liked ? "currentColor" : "none"} strokeWidth={liked ? 0 : 2} />
          </span>
          <span className="text-[10px] font-bold [text-shadow:0_1px_3px_rgba(0,0,0,.8)]">{liked ? "Liked" : "Like"}</span>
        </button>
        <Action label="Details" onClick={onOpenDetail}><Info className="h-5 w-5" /></Action>
        <Action label={saved ? "Saved" : "Save"} onClick={onToggleSave}>
          <Bookmark className={saved ? "h-5 w-5 fill-current" : "h-5 w-5"} />
        </Action>
        {item.audioUrl && (
          <Action label={audioPlaying ? "Mute" : "Listen"} onClick={toggleAudio}>
            {audioPlaying ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
          </Action>
        )}
        <Action label="Share" onClick={share}><Share2 className="h-5 w-5" /></Action>
        {item.provider !== "chatgpt" && (
          <Link
            href={`/items/${encodeURIComponent(`wiki:${item.topic.replaceAll(" ", "_")}`)}/scroller`}
            className="flex min-w-12 flex-col items-center gap-1 text-white/90"
            aria-label={`Open article page for ${item.topic}`}
            onClick={(e) => e.stopPropagation()}
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-black/35 backdrop-blur-xl"><ExternalLink className="h-5 w-5" /></span>
            <span className="text-[10px] font-bold [text-shadow:0_1px_3px_rgba(0,0,0,.8)]">Article</span>
          </Link>
        )}
      </div>

      {/* v3.2 — sits between sticky header (56px) and sticky footer (~72px);
          title clamped to two lines so the tagline is always visible. */}
      <div
        className="pointer-events-none absolute inset-x-0 z-10 flex flex-col justify-end pr-[78px]"
        style={{
          top: "calc(56px + env(safe-area-inset-top))",
          bottom: "calc(84px + env(safe-area-inset-bottom))",
          paddingLeft: 18,
          paddingBottom: 12,
        }}
      >
        <div className="on-picture mb-2 flex flex-wrap items-center gap-2 text-xs font-semibold">
          <span className="rounded-full px-2.5 py-1" style={{ background: "var(--brand)", color: "#fff" }}>{item.provider === "chatgpt" ? "ChatGPT archive" : "Wikipedia"}</span>
          <span className="tabular-nums" style={{ color: "rgba(255,255,255,.75)" }}>{index + 1} of {count(total)}{assets ? ` · ${count(assets)} assets` : ""}</span>
        </div>
        <h1 className="on-picture line-clamp-2 max-w-4xl text-balance text-[clamp(1.6rem,6vw,3rem)] font-bold leading-[1.08] tracking-[-0.015em] [text-shadow:0_2px_24px_rgba(0,0,0,.75)]">{item.topic}</h1>
        <div className="mt-2 max-w-2xl" data-testid="card-words">
          {loadingWords ? <Lines /> : (
            <>
              {summary?.tagline && <p className="line-clamp-1 text-base font-semibold first-letter:uppercase" style={{ color: "#9ed2ec" }}>{summary.tagline}</p>}
              {(summary?.extract || item.prompt) && <p className="mt-1 line-clamp-2 text-sm leading-5" style={{ color: "rgba(255,255,255,.86)" }}>{summary?.extract || item.prompt}</p>}
            </>
          )}
        </div>
        <p className="mt-2 text-xs" style={{ color: "rgba(255,255,255,.65)" }}>{mediaLabel || `${item.assetCount} assets`} · Tap for details</p>
      </div>
    </>
  );
}

function Action({ label, onClick, children }: { label: string; onClick: () => void | Promise<void>; children: React.ReactNode }) {
  return (
    <button type="button" onClick={() => void onClick()} className="flex min-w-12 flex-col items-center gap-1 text-white/90">
      <span className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-black/35 backdrop-blur-xl">{children}</span>
      <span className="text-[10px] font-bold [text-shadow:0_1px_3px_rgba(0,0,0,.8)]">{label}</span>
    </button>
  );
}
