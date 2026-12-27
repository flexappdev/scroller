"use client";

import { useEffect, useState } from "react";

export type WikiSummary = { tagline: string | null; extract: string | null; thumbnail: string | null; url: string | null };

const cache = new Map<string, Promise<WikiSummary | null>>();
const slug = (topic: string) => encodeURIComponent(topic.trim().replaceAll(" ", "_"));

/** Tagline and short description, in Wikipedia's words. Null when it has no page for the topic. */
function load(topic: string): Promise<WikiSummary | null> {
  let hit = cache.get(topic);
  if (!hit) {
    hit = fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${slug(topic)}`, { headers: { accept: "application/json" } })
      .then(async (response) => {
        if (!response.ok) return null;
        const page = await response.json();
        if (page.type !== "standard") return null;
        return {
          tagline: page.description || null,
          extract: page.extract || null,
          thumbnail: page.thumbnail?.source || null,
          url: page.content_urls?.desktop?.page || null,
        };
      })
      .catch(() => { cache.delete(topic); return null; });
    cache.set(topic, hit);
  }
  return hit;
}

export function useWikiSummary(topic: string | null): { summary: WikiSummary | null; loading: boolean } {
  const [state, setState] = useState<{ topic: string | null; summary: WikiSummary | null }>({ topic: null, summary: null });
  useEffect(() => {
    if (!topic) return;
    let live = true;
    load(topic).then((summary) => { if (live) setState({ topic, summary }); });
    return () => { live = false; };
  }, [topic]);
  const ready = topic !== null && state.topic === topic;
  return { summary: ready ? state.summary : null, loading: topic !== null && !ready };
}

/** The whole article, only fetched when someone opens it. */
export async function loadArticle(topic: string): Promise<string | null> {
  try {
    const response = await fetch(`https://en.wikipedia.org/w/api.php?action=query&format=json&prop=extracts&explaintext=1&redirects=1&origin=*&titles=${encodeURIComponent(topic)}`);
    if (!response.ok) return null;
    const pages = (await response.json())?.query?.pages as Record<string, { extract?: string }> | undefined;
    return (pages && Object.values(pages)[0]?.extract) || null;
  } catch {
    return null;
  }
}
