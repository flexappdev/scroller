import { getLiveDashboard, type LiveDashboardSnapshot } from "@/lib/live-dashboard";
import { promises as fs } from "node:fs";
import os from "node:os";
import path from "node:path";
import { listScrollerPacks } from "@/lib/scroller";

// ScrollAI renders on mm4 (not in git): ~/MEDIA/scrollai/<date>/<slug>.mp4 + .meta.json.
export const VIDEO_DIR = path.join(os.homedir(), "MEDIA", "scrollai", "2026-11-27");
export type DashboardVideo = { slug: string; title: string };

async function listVideos(): Promise<DashboardVideo[] | null> {
  try {
    const names = (await fs.readdir(VIDEO_DIR)).filter((n) => n.endsWith(".mp4")).sort();
    return Promise.all(names.map(async (n) => {
      const slug = n.slice(0, -4);
      try {
        const meta = JSON.parse(await fs.readFile(path.join(VIDEO_DIR, `${slug}.meta.json`), "utf8"));
        return { slug, title: String(meta.title ?? slug) };
      } catch {
        return { slug, title: slug };
      }
    }));
  } catch {
    return null; // unknown: folder not on this machine
  }
}

export type DashboardPack = { slug: string; name: string; cards: number };
export type DashboardSnapshot = LiveDashboardSnapshot & { packs: DashboardPack[]; videos: DashboardVideo[] | null };

export async function getDashboard(): Promise<DashboardSnapshot> {
  const [live, packs, videos] = await Promise.all([getLiveDashboard(), listScrollerPacks(), listVideos()]);
  return {
    ...live,
    videos,
    packs: packs
      .map((p) => ({ slug: p.manifest.slug, name: p.manifest.name, cards: p.items.length }))
      .sort((a, b) => a.name.localeCompare(b.name)),
  };
}
