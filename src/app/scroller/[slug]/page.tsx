import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PackViews from "@/components/scroller/PackViews";
import { getScrollerPack, listScrollerPacks } from "@/lib/scroller";
import { isScrollerLoggedIn } from "@/lib/auth-state";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  const packs = await listScrollerPacks();
  return packs.map(({ manifest }) => ({ slug: manifest.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const pack = await getScrollerPack(slug);

  if (!pack) return {};

  return {
    title: `${pack.manifest.name} | Scroller`,
    description: pack.manifest.description,
  };
}

export default async function ScrollerPage({ params }: PageProps) {
  const { slug } = await params;
  const pack = await getScrollerPack(slug);

  if (!pack) notFound();

  const gateAfter = pack.manifest.monetization?.gateAfter;
  const visibleCount = gateAfter
    ? Math.min(Math.max(gateAfter, 1), pack.items.length)
    : pack.items.length;
  const loggedIn = await isScrollerLoggedIn();

  return (
    <PackViews
      manifest={pack.manifest}
      items={pack.items.slice(0, visibleCount)}
      allItems={pack.items}
      totalCount={pack.items.length}
      showAds={!loggedIn}
      adsenseClient={process.env.NEXT_PUBLIC_ADSENSE_CLIENT?.trim() || null}
      adsenseSlot={process.env.NEXT_PUBLIC_ADSENSE_FEED_SLOT?.trim() || null}
    />
  );
}
