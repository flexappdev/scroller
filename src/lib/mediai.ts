import { unstable_cache } from "next/cache";
import { isCheckedTopic } from "@/lib/checked-topics";
import { tryGetDb } from "@/lib/mongo-admin";

export type MediaiArticle = {
  id: string;
  assetId: string;
  topic: string;
  imageUrl: string | null;
  videoUrls: string[];
  audioUrl: string | null;
  sourceUrl: string;
  updatedAt: number;
  assetCount: number;
  provider: string | null;
  prompt: string | null;
};

export type MediaiPage = {
  items: MediaiArticle[];
  nextOffset: number | null;
};

type AssetKind = "image" | "video" | "audio";

type NormalizedAsset = {
  id: string;
  baseId: string;
  topic: string;
  kind: AssetKind;
  url: string;
  sourceUrl: string | null;
  ts: number;
  provider: string | null;
  prompt: string | null;
};

const DB_NAME = process.env.MEDIAI_MONGO_DB || "AIDB";
const COLLECTION = process.env.MEDIAI_MONGO_COLLECTION || "media_baseline";
const DEFAULT_RAW_PAGE = 220;
const MAX_RAW_PAGE = 800;

function stringValue(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

function numberValue(value: unknown): number {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (value instanceof Date) return value.getTime() / 1000;
  if (typeof value === "string") {
    const numeric = Number(value);
    if (Number.isFinite(numeric)) return numeric;
    const parsed = Date.parse(value);
    if (Number.isFinite(parsed)) return parsed / 1000;
  }
  return 0;
}

function normalizeProvider(value: unknown): string | null {
  const provider = stringValue(value)?.toLowerCase() ?? null;
  if (!provider) return null;
  if (provider.includes("chatgpt") || provider === "openai") return "chatgpt";
  return provider;
}

function normalizeKind(value: unknown): AssetKind | null {
  const kind = String(value ?? "").toLowerCase();
  if (kind === "image" || kind === "image_archive") return "image";
  if (kind === "kenburns" || kind === "ltx" || kind === "video" || kind === "motion") return "video";
  if (kind === "audio" || kind === "voice" || kind === "tts") return "audio";
  return null;
}

function publicS3Url(key: string): string {
  const bucket = process.env.S3_BUCKET_NAME || "com27";
  return `https://${bucket}.s3.amazonaws.com/${key.split("/").map(encodeURIComponent).join("/")}`;
}

function wikaiUrl(topic: string): string {
  const title = topic.replaceAll(" ", "_").replaceAll("/", "_");
  return `https://wikai.matsiems.com/a/${encodeURIComponent(title)}`;
}

function normalizeAsset(doc: Record<string, unknown>): NormalizedAsset | null {
  const kind = normalizeKind(doc.kind ?? doc.type ?? doc.media_type);
  const topic = stringValue(doc.topic ?? doc.title ?? doc.article_title ?? doc.subject);
  const rawId = doc.id ?? doc.asset_id ?? doc.media_id ?? doc._id;
  const id = rawId == null ? null : String(rawId);
  const s3Key = stringValue(doc.s3_key ?? doc.key);
  const url = stringValue(doc.url ?? doc.s3_url ?? doc.public_url) || (s3Key ? publicS3Url(s3Key) : null);
  const provider = normalizeProvider(doc.provider ?? doc.source_provider ?? doc.origin ?? doc.generator)
    ?? (id?.startsWith("cgpt-") ? "chatgpt" : null);
  const prompt = stringValue(doc.prompt ?? doc.generation_prompt ?? doc.description);

  if (!kind || !topic || !id || !url) return null;

  return {
    id,
    baseId: id.replace(/_[abc]$/i, ""),
    topic,
    kind,
    url,
    sourceUrl: stringValue(doc.source_url ?? doc.article_url ?? doc.wikipedia_url ?? doc.wikivoyage_url),
    ts: numberValue(doc.ts ?? doc.updated_at ?? doc.created_at ?? doc.modified_at),
    provider,
    prompt,
  };
}

function groupAssets(assets: NormalizedAsset[]): MediaiArticle[] {
  const grouped = new Map<string, MediaiArticle>();

  for (const asset of assets) {
    if (!isCheckedTopic(asset.topic)) continue;
    // Mediai can regenerate the same article under several asset IDs. One
    // topic card should expose every available variant without repeating the
    // article later in the feed.
    const key = asset.provider === "chatgpt" ? `chatgpt:${asset.id}` : `topic:${asset.topic}`;
    const current = grouped.get(key) || {
      id: key,
      assetId: asset.baseId,
      topic: asset.topic,
      imageUrl: null,
      videoUrls: [],
      audioUrl: null,
      sourceUrl: asset.sourceUrl || (asset.provider === "chatgpt" ? asset.url : wikaiUrl(asset.topic)),
      updatedAt: asset.ts,
      assetCount: 0,
      provider: asset.provider,
      prompt: asset.prompt,
    };

    current.updatedAt = Math.max(current.updatedAt, asset.ts);
    current.assetCount += 1;
    if (asset.sourceUrl) current.sourceUrl = asset.sourceUrl;
    current.provider ||= asset.provider;
    current.prompt ||= asset.prompt;

    if (asset.kind === "image" && !current.imageUrl) current.imageUrl = asset.url;
    if (asset.kind === "audio" && !current.audioUrl) current.audioUrl = asset.url;
    if (asset.kind === "video" && !current.videoUrls.includes(asset.url)) current.videoUrls.push(asset.url);

    grouped.set(key, current);
  }

  return [...grouped.values()].sort((a, b) => b.updatedAt - a.updatedAt);
}

const SNAPSHOT_TTL_MS = 5 * 60 * 1000;
let snapshotCache: { at: number; assets: NormalizedAsset[] } | null = null;
let snapshotLoading: Promise<NormalizedAsset[]> | null = null;

/**
 * The public snapshot is about 20 MB. Downloading and parsing it once per page of the feed ran a
 * 1 GB server out of memory when the whole feed was paged. Keep one copy for five minutes, already
 * cut down to the topics the feed may show, and share one download between requests that arrive
 * together. A failed refresh serves the last good copy; with none, it throws, so a failure is never
 * mistaken for the end of the feed.
 */
async function loadSnapshotAssets(): Promise<NormalizedAsset[]> {
  if (snapshotCache && Date.now() - snapshotCache.at < SNAPSHOT_TTL_MS) return snapshotCache.assets;
  if (snapshotLoading) return snapshotLoading;
  const snapshotUrl = process.env.MEDIAI_SNAPSHOT_URL || "https://mediai-public.vercel.app/data.json";
  snapshotLoading = (async () => {
    try {
      const response = await fetch(snapshotUrl, { cache: "no-store" });
      if (!response.ok) throw new Error(`snapshot answered ${response.status}`);
      const snapshot = (await response.json()) as { items?: Array<Record<string, unknown>> };
      const all = Array.isArray(snapshot.items) ? snapshot.items : [];
      const assets = all
        .map((doc) => normalizeAsset(doc))
        .filter((asset): asset is NormalizedAsset => Boolean(asset))
        // Hidden topics (real people, explicit) are dropped before paging, so no page comes back empty.
        .filter((asset) => isCheckedTopic(asset.topic));
      snapshotCache = { at: Date.now(), assets };
      return assets;
    } catch (error) {
      console.warn("[mediai] public snapshot fallback failed", error);
      if (snapshotCache) return snapshotCache.assets;
      throw error;
    }
  })();
  try {
    return await snapshotLoading;
  } finally {
    snapshotLoading = null;
  }
}

async function getMediaiSnapshotPage(offset: number, limit: number, provider?: string | null): Promise<MediaiPage> {
  const wanted = provider ? normalizeProvider(provider) : null;
  const allAssets = (await loadSnapshotAssets()).filter((asset) => !wanted || asset.provider === wanted);
  const assets = allAssets.slice(offset, offset + limit);
  return {
    items: groupAssets(assets),
    nextOffset: offset + assets.length < allAssets.length ? offset + assets.length : null,
  };
}

function assetQuery(normalizedProvider: string | null) {
  const usableAsset = {
    $or: [
      { url: { $type: "string", $ne: "" } },
      { s3_url: { $type: "string", $ne: "" } },
      { public_url: { $type: "string", $ne: "" } },
      { s3_key: { $type: "string", $ne: "" } },
      { key: { $type: "string", $ne: "" } },
    ],
  };

  const providerFilter = normalizedProvider
    ? {
        $or: [
          { provider: normalizedProvider },
          { source_provider: normalizedProvider },
          { origin: normalizedProvider },
          ...(normalizedProvider === "chatgpt"
            ? [
                { provider: "openai" },
                { source_provider: "openai" },
                { origin: { $regex: "chatgpt", $options: "i" } },
                { id: { $regex: "^cgpt-" } },
              ]
            : []),
        ],
      }
    : null;

  return providerFilter ? { $and: [usableAsset, providerFilter] } : usableAsset;
}

/**
 * Read Mediai's continuously-updated AIDB.media_baseline collection and
 * collapse the generated image + motion variants + narration into one
 * swipeable Wikipedia-topic card.
 *
 * Pagination is deliberately based on raw media rows rather than grouped
 * articles. A page boundary can therefore repeat an article; the client
 * merges repeated article IDs so no asset is lost.
 */
async function readMediaiPage({
  offset = 0,
  rawLimit = DEFAULT_RAW_PAGE,
  provider = null,
}: {
  offset?: number;
  rawLimit?: number;
  provider?: string | null;
} = {}): Promise<MediaiPage> {
  const normalizedProvider = normalizeProvider(provider);
  const db = await tryGetDb(DB_NAME);
  if (!db) return getMediaiSnapshotPage(
    Math.max(0, Math.floor(offset)),
    Math.max(20, Math.min(MAX_RAW_PAGE, Math.floor(rawLimit))),
    normalizedProvider,
  );

  const query = assetQuery(normalizedProvider);
  const safeOffset = Math.max(0, Math.floor(offset));
  const safeLimit = Math.max(20, Math.min(MAX_RAW_PAGE, Math.floor(rawLimit)));

  const docs = await db
    .collection(COLLECTION)
    .find(query)
    .sort({ updated_at: -1, ts: -1, _id: -1 })
    .skip(safeOffset)
    .limit(safeLimit)
    .toArray();

  const assets = docs
    .map((doc) => normalizeAsset(doc as Record<string, unknown>))
    .filter((asset): asset is NormalizedAsset => Boolean(asset));

  return {
    items: groupAssets(assets),
    nextOffset: docs.length === safeLimit ? safeOffset + docs.length : null,
  };
}

export type MediaiTotals = { total: number; image: number; video: number; audio: number };

/** How many assets the whole selection holds, not just the ones loaded so far. */
async function readMediaiTotals(provider: string | null): Promise<MediaiTotals> {
  const normalizedProvider = normalizeProvider(provider);
  const totals: MediaiTotals = { total: 0, image: 0, video: 0, audio: 0 };
  const add = (value: unknown, amount: number) => {
    const kind = normalizeKind(value);
    if (!kind) return;
    totals[kind] += amount;
    totals.total += amount;
  };

  const db = await tryGetDb(DB_NAME);
  if (db) {
    const rows = await db.collection(COLLECTION).aggregate<{ _id: unknown; n: number }>([
      { $match: assetQuery(normalizedProvider) },
      { $group: { _id: { $ifNull: ["$kind", { $ifNull: ["$type", "$media_type"] }] }, n: { $sum: 1 } } },
    ], { maxTimeMS: 8000 }).toArray();
    rows.forEach((row) => add(row._id, row.n));
    return totals;
  }

  // The kept copy already holds only what the feed can show: hidden topics (real people, explicit) are not counted.
  for (const asset of await loadSnapshotAssets()) {
    if (!normalizedProvider || asset.provider === normalizedProvider) add(asset.kind, 1);
  }
  return totals;
}

// The public snapshot is about 20 MB, too big for the fetch cache, so it used to be
// downloaded again on every visit. The finished page is small: keep that instead.
// An empty answer means something failed, so it is thrown, never kept.
const keptPage = unstable_cache(async (offset: number, rawLimit: number, provider: string | null) => {
  const page = await readMediaiPage({ offset, rawLimit, provider });
  // An empty first page means something failed. A later page can be empty for a good reason: with
  // the database, every asset on it may belong to a hidden topic, and the feed must carry on.
  if (!page.items.length && offset === 0) throw new Error("no Mediai items");
  return page;
}, ["mediai-page-3"], { revalidate: 300 });

const keptTotals = unstable_cache(async (provider: string | null) => {
  const totals = await readMediaiTotals(provider);
  if (!totals.total) throw new Error("no Mediai totals");
  return totals;
}, ["mediai-totals-3"], { revalidate: 600 });

export async function getMediaiPage({ offset = 0, rawLimit = DEFAULT_RAW_PAGE, provider = null }: { offset?: number; rawLimit?: number; provider?: string | null } = {}): Promise<MediaiPage> {
  try {
    return await keptPage(Math.max(0, Math.floor(offset)), Math.max(20, Math.min(MAX_RAW_PAGE, Math.floor(rawLimit))), normalizeProvider(provider));
  } catch (error) {
    console.warn("[mediai] no items", error);
    return { items: [], nextOffset: null };
  }
}

export async function getMediaiTotals(provider: string | null = null): Promise<MediaiTotals> {
  return keptTotals(normalizeProvider(provider));
}
