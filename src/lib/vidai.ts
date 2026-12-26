import snapshot from "../../data/vidai/feed.json";

export type VidaiItem = {
  id: string;
  title: string;
  hook: string;
  youtubeId: string;
  published: string;
  channel: string;
  portrait: boolean;
};

export type VidaiFeed = {
  channels: { key: string; label: string; count: number }[];
  items: VidaiItem[];
};

const YOUTUBE_ID = /^[\w-]{11}$/;
const REVALIDATE_SECONDS = 900;

/**
 * Turn mm4-vidai's public feed into what the page needs. Bad rows are dropped, not fatal: the feed
 * can arrive from a URL, and one bad row must not take /vidai down. Links and posters are built from
 * the YouTube id, so the feed cannot point the page anywhere else.
 */
export function parseVidaiFeed(raw: unknown): VidaiFeed {
  const source = (raw ?? {}) as { channels?: Record<string, unknown>; items?: unknown };
  const rows = Array.isArray(source.items) ? (source.items as Record<string, unknown>[]) : [];
  const labels = source.channels && typeof source.channels === "object" ? source.channels : {};
  const seen = new Set<string>();
  const items: VidaiItem[] = [];

  for (const row of rows) {
    const youtubeId = String(row?.youtube_id ?? "");
    const title = typeof row?.title === "string" ? row.title.trim() : "";
    const published = String(row?.published ?? "");
    if (!YOUTUBE_ID.test(youtubeId) || !title || Number.isNaN(Date.parse(published)) || seen.has(youtubeId)) continue;
    seen.add(youtubeId);
    items.push({
      id: String(row.id ?? youtubeId),
      title,
      hook: typeof row.hook === "string" ? row.hook.trim() : "",
      youtubeId,
      published,
      channel: String(row.channel ?? "other"),
      portrait: row.aspect !== "16:9",
    });
  }

  items.sort((a, b) => Date.parse(b.published) - Date.parse(a.published));

  const counts = new Map<string, number>();
  for (const item of items) counts.set(item.channel, (counts.get(item.channel) ?? 0) + 1);
  const channels = [...counts]
    .map(([key, count]) => ({ key, count, label: typeof labels[key] === "string" ? (labels[key] as string) : key }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));

  return { channels, items };
}

/** The live feed when VIDAI_FEED_URL is set and healthy, otherwise the copy committed with the build. */
export async function getVidaiFeed(): Promise<VidaiFeed> {
  const url = process.env.VIDAI_FEED_URL?.trim();
  if (url) {
    try {
      const res = await fetch(url, { next: { revalidate: REVALIDATE_SECONDS }, signal: AbortSignal.timeout(5000) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const feed = parseVidaiFeed(await res.json());
      if (feed.items.length > 0) return feed;
      throw new Error("no usable videos");
    } catch (error) {
      console.error("[vidai] live feed unavailable, using the committed copy:", error);
    }
  }
  return parseVidaiFeed(snapshot);
}
