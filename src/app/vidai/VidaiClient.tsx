"use client";

import { ExternalLink, Play } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import type { VidaiFeed, VidaiItem } from "@/lib/vidai";

// Fixed locale and zone, so the server and the browser print the same date.
const DATE = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

export default function VidaiClient({ channels, items }: VidaiFeed) {
  const [channel, setChannel] = useState<string | null>(null);
  const [playing, setPlaying] = useState<string | null>(null);
  const feedRef = useRef<HTMLDivElement>(null);

  // Read ?channel= after mount so the page itself stays static.
  useEffect(() => {
    const wanted = new URLSearchParams(window.location.search).get("channel");
    if (wanted && channels.some((c) => c.key === wanted)) setChannel(wanted);
  }, [channels]);

  const shown = useMemo(() => (channel ? items.filter((i) => i.channel === channel) : items), [channel, items]);
  const labels = useMemo(() => new Map(channels.map((c) => [c.key, c.label])), [channels]);

  function pick(next: string | null) {
    setChannel(next);
    setPlaying(null);
    feedRef.current?.scrollTo({ top: 0 });
    const url = new URL(window.location.href);
    if (next) url.searchParams.set("channel", next);
    else url.searchParams.delete("channel");
    window.history.replaceState(window.history.state, "", url);
  }

  // Stop the video once its card has been scrolled away.
  useEffect(() => {
    const root = feedRef.current;
    const card = playing && root?.querySelector(`[data-video="${playing}"]`);
    if (!root || !card) return;
    const observer = new IntersectionObserver(([entry]) => !entry.isIntersecting && setPlaying(null), { root, threshold: 0.2 });
    observer.observe(card);
    return () => observer.disconnect();
  }, [playing]);

  return (
    <div className="flex h-[calc(100svh-8.5rem)] flex-col">
      <div className="flex shrink-0 items-center gap-2 overflow-x-auto px-4 py-2 [scrollbar-width:none]" role="group" aria-label="Filter by channel">
        <h1 className="mr-2 text-base font-bold">VIDAI</h1>
        <Chip label="All" count={items.length} active={channel === null} onClick={() => pick(null)} />
        {channels.map((c) => (
          <Chip key={c.key} label={c.label} count={c.count} active={channel === c.key} onClick={() => pick(c.key)} />
        ))}
      </div>
      <div ref={feedRef} tabIndex={0} aria-label="Videos, newest first" className="min-h-0 flex-1 snap-y snap-mandatory overflow-y-auto">
        {shown.map((item, index) => (
          <Card
            key={item.youtubeId}
            item={item}
            channelLabel={labels.get(item.channel) ?? item.channel}
            eager={index < 2}
            playing={playing === item.youtubeId}
            onPlay={() => setPlaying(item.youtubeId)}
          />
        ))}
      </div>
    </div>
  );
}

function Chip({ label, count, active, onClick }: { label: string; count: number; active: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className="min-h-9 shrink-0 whitespace-nowrap rounded-full border px-3 text-sm font-medium"
      style={{
        borderColor: active ? "var(--foreground)" : "var(--border-strong)",
        background: active ? "var(--foreground)" : "transparent",
        color: active ? "var(--background)" : "var(--foreground)",
      }}
    >
      {label} <span className="tabular-nums opacity-70">{count}</span>
    </button>
  );
}

function Card({ item, channelLabel, eager, playing, onPlay }: { item: VidaiItem; channelLabel: string; eager: boolean; playing: boolean; onPlay: () => void }) {
  return (
    <article data-video={item.youtubeId} className="flex h-full snap-start flex-col items-center justify-center gap-3 px-4 pb-3 lg:flex-row lg:gap-8">
      <div
        className={`relative overflow-hidden rounded-xl bg-black ${
          item.portrait
            ? "aspect-[9/16] min-h-0 max-w-full flex-1 lg:w-[min(50vw,calc((100svh-13rem)*9/16))] lg:flex-none"
            : "aspect-video w-full shrink-0 lg:w-[min(60vw,56rem)]"
        }`}
      >
        {playing ? (
          <iframe
            className="absolute inset-0 h-full w-full"
            src={`https://www.youtube-nocookie.com/embed/${item.youtubeId}?autoplay=1&playsinline=1&rel=0`}
            title={item.title}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
          />
        ) : (
          <button type="button" onClick={onPlay} aria-label={`Play ${item.title}`} className="group absolute inset-0">
            {/* YouTube's 4:3 still pads the frame with bars; object-cover crops them off. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`https://i.ytimg.com/vi/${item.youtubeId}/hqdefault.jpg`}
              alt=""
              loading={eager ? "eager" : "lazy"}
              className="h-full w-full object-cover"
            />
            <span className="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-black/70 group-hover:bg-black/90">
              <Play className="ml-1 h-7 w-7" color="#fff" fill="#fff" aria-hidden />
            </span>
          </button>
        )}
      </div>
      <div className="w-full max-w-md shrink-0 lg:w-80 xl:w-96">
        <p className="text-xs" style={{ color: "var(--foreground-muted)" }}>
          {channelLabel}, <time dateTime={item.published}>{DATE.format(new Date(item.published))}</time>
        </p>
        <h2 className="mt-1 text-lg font-semibold leading-snug md:text-2xl">{item.title}</h2>
        {item.hook ? (
          <p className="mt-1 line-clamp-2 text-sm md:mt-3 md:line-clamp-none md:text-base" style={{ color: "var(--foreground-subtle)" }}>
            {item.hook}
          </p>
        ) : null}
        <a
          href={`https://www.youtube.com/watch?v=${item.youtubeId}`}
          target="_blank"
          rel="noreferrer"
          className="mt-1 inline-flex min-h-9 items-center gap-1.5 text-sm underline underline-offset-4 md:mt-3"
        >
          Watch on YouTube <ExternalLink className="h-3.5 w-3.5" aria-hidden />
        </a>
      </div>
    </article>
  );
}
