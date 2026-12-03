import { getLiveDashboard, type LiveDashboardSnapshot } from "@/lib/live-dashboard";
import { listScrollerPacks } from "@/lib/scroller";

export type DashboardPack = { slug: string; name: string; cards: number };
export type DashboardSnapshot = LiveDashboardSnapshot & { packs: DashboardPack[] };

export async function getDashboard(): Promise<DashboardSnapshot> {
  const [live, packs] = await Promise.all([getLiveDashboard(), listScrollerPacks()]);
  return {
    ...live,
    packs: packs
      .map((p) => ({ slug: p.manifest.slug, name: p.manifest.name, cards: p.items.length }))
      .sort((a, b) => a.name.localeCompare(b.name)),
  };
}
