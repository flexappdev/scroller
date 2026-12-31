"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Blocks,
  BookOpen,
  Bookmark,
  ChevronDown,
  Cloud,
  Database,
  ExternalLink,
  Film,
  Github,
  Images,
  Info,
  Laugh,
  Layers3,
  LogIn,
  Radio,
  Rocket,
  ScrollText,
  ShoppingBag,
  Shuffle,
  ArrowDownAZ,
  Star,
  Smartphone,
  LayoutGrid,
  Table as TableIcon,
  Sparkles,
  X,
} from "lucide-react";
import { useEffect, useRef, useState, type ComponentType } from "react";
import BrowseModal from "./BrowseModal";

import Logo from "./Logo";
import { count, useAssetTotal } from "@/lib/asset-total";
import { APP_VERSION } from "@/lib/version";

type MenuName = "assets" | "gen" | "sort" | "view" | null;
type SortKey = "random" | "ranked" | "alpha";
type ViewKey = "scroll" | "grid" | "table";

type NavItem = {
  href: string;
  label: string;
  description: string;
  icon: ComponentType<{ className?: string }>;
  external?: boolean;
  priority?: boolean;
};

const ASSET_GROUPS: Array<{ label: string; items: NavItem[] }> = [
  {
    label: "Watch",
    items: [
      { href: "/", label: "Mediai feed", description: "Generated image, motion and audio", icon: Radio },
      { href: "/browse", label: "All media", description: "Every Scroller source in one browser", icon: Layers3 },
      { href: "/videos", label: "Videos", description: "Mat Siems + Siems Production", icon: Film },
      { href: "/images", label: "Images", description: "Search the generated S3 image vault", icon: Images },
      { href: "/chatgpt", label: "ChatGPT archive", description: "All archived ChatGPT-generated images", icon: Sparkles },
    ],
  },
  {
    label: "Knowledge",
    items: [
      { href: "/wiki", label: "Wikipedia", description: "Cached articles and media", icon: BookOpen },
      { href: "/wikivoyage", label: "WikiVoyage", description: "Places, guides and travel assets", icon: ScrollText },
      { href: "/prompts", label: "Prompts", description: "Reusable AI prompt library", icon: Sparkles },
      { href: "/apps", label: "Apps", description: "FlexAppDev product fleet", icon: Blocks },
    ],
  },
  {
    label: "Sources",
    items: [
      { href: "/github", label: "GitHub stars", description: "Saved repos from FlexAppDev", icon: Github },
      { href: "/sites", label: "Sites", description: "Curated websites worth scrolling", icon: Bookmark },
      { href: "/amazon", label: "Amazon", description: "Ranked UK product picks", icon: ShoppingBag },
      { href: "/funny", label: "Funny 100", description: "Ranked ideas in four formats", icon: Laugh },
      { href: "/top100", label: "Top 100", description: "Visual collections and ranked lists", icon: Film },
    ],
  },
  {
    label: "Stores",
    items: [
      { href: "/admin/s3", label: "S3 · com27", description: "Buckets, prefixes and raw assets", icon: Cloud },
      { href: "/admin/mongo", label: "Mediai · Mongo", description: "AIDB media_baseline records", icon: Database },
      { href: "https://mediai-public.vercel.app", label: "Mediai studio", description: "Public generated-media surface", icon: Radio, external: true },
      { href: "https://github.com/flexappdev/scroller", label: "Source code", description: "Scroller repository on GitHub", icon: Github, external: true },
    ],
  },
];

const PUBLISH_ITEMS: NavItem[] = [
  {
    href: "https://www.youtube.com/@mat-siems-production/search?query=gorai",
    label: "Gorai",
    description: "Persona videos on Siems Production",
    icon: Rocket,
    external: true,
    priority: true,
  },
  {
    href: "https://www.youtube.com/@mat-siems-production",
    label: "Siems Production",
    description: "Primary YouTube publishing channel",
    icon: Film,
    external: true,
    priority: true,
  },
  {
    href: "https://wikai.matsiems.com",
    label: "WIKAI",
    description: "Publish and read source articles",
    icon: BookOpen,
    external: true,
    priority: true,
  },
  {
    href: "https://mediai-public.vercel.app",
    label: "Mediai",
    description: "Review generated media before release",
    icon: Radio,
    external: true,
  },
];

function dispatchSort(v: SortKey) {
  if (typeof window === "undefined") return;
  try { localStorage.setItem("scroller:sort", v); } catch {}
  window.dispatchEvent(new CustomEvent("scroller:sort", { detail: v }));
  if (v === "random") window.dispatchEvent(new CustomEvent("scroller:random"));
}

function dispatchView(v: ViewKey) {
  if (typeof window === "undefined") return;
  try { localStorage.setItem("scroller:view", v); } catch {}
  window.dispatchEvent(new CustomEvent("scroller:view", { detail: v }));
}

function SortRow({ icon, label, desc, value, onPick }: { icon: React.ReactNode; label: string; desc: string; value: SortKey; onPick: (v: SortKey) => void }) {
  return (
    <button type="button" onClick={() => onPick(value)} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-left hover:bg-[var(--surface-hover)] transition-colors">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border" style={{ borderColor: "var(--border)", background: "var(--surface-soft)" }}>{icon}</span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold">{label}</span>
        <span className="mt-0.5 block truncate text-[11px]" style={{ color: "var(--foreground-muted)" }}>{desc}</span>
      </span>
    </button>
  );
}
function ViewRow({ icon, label, desc, value, onPick }: { icon: React.ReactNode; label: string; desc: string; value: ViewKey; onPick: (v: ViewKey) => void }) {
  return (
    <button type="button" onClick={() => onPick(value)} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-left hover:bg-[var(--surface-hover)] transition-colors">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border" style={{ borderColor: "var(--border)", background: "var(--surface-soft)" }}>{icon}</span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold">{label}</span>
        <span className="mt-0.5 block truncate text-[11px]" style={{ color: "var(--foreground-muted)" }}>{desc}</span>
      </span>
    </button>
  );
}

function NavItemLink({ item, onSelect }: { item: NavItem; onSelect: () => void }) {
  const Icon = item.icon;
  const className = `group flex items-center gap-3 rounded-xl border px-3 py-2.5 transition-all ${
    item.priority
      ? "border-[color-mix(in_oklch,var(--publish-accent)_42%,transparent)] bg-[color-mix(in_oklch,var(--publish-accent)_10%,transparent)]"
      : "border-transparent hover:border-[var(--border)] hover:bg-[var(--surface-hover)]"
  }`;
  const content = (
    <>
      <span
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border"
        style={{ borderColor: "var(--border)", background: "var(--surface-soft)" }}
      >
        <Icon className="h-4 w-4" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1.5 text-sm font-semibold">
          {item.label}
          {item.external && <ExternalLink className="h-3 w-3 opacity-45" />}
        </span>
        <span className="mt-0.5 block truncate text-[11px]" style={{ color: "var(--foreground-muted)" }}>
          {item.description}
        </span>
      </span>
    </>
  );

  return item.external ? (
    <a href={item.href} target="_blank" rel="noreferrer" className={className} onClick={onSelect}>
      {content}
    </a>
  ) : (
    <Link href={item.href} className={className} onClick={onSelect}>
      {content}
    </Link>
  );
}

// Set only where Scroller runs behind the mm4 front door, which no longer adds the ABC bars here
// (layout.tsx opts out). An installed app on the iPad has no browser back button, so this is the
// way back. Unset on the public site, so nothing is shown there.
const AIOS_URL = process.env.NEXT_PUBLIC_AIOS_URL?.trim() || "";

export default function StickyHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState<MenuName>(null);
  const [browseOpen, setBrowseOpen] = useState(false);
  const wrapRef = useRef<HTMLElement>(null);
  const onHome = pathname === "/";
  const assets = useAssetTotal();

  useEffect(() => setOpen(null), [pathname]);

  useEffect(() => {
    function onDoc(event: MouseEvent) {
      if (wrapRef.current && !wrapRef.current.contains(event.target as Node)) setOpen(null);
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(null);
    }
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <header
      ref={wrapRef}
      className="fixed right-0 top-0 z-50 flex h-14 items-center gap-1 px-2.5 chrome-glass-top sm:gap-2 sm:px-4"
      style={{ left: "var(--sidebar-w, 0px)" }}
    >
      <Link
        href="/"
        aria-label={onHome ? "Refresh Scroller home" : "Scroller home"}
        className="group flex shrink-0 items-center gap-2.5"
        onClick={(event) => {
          if (!onHome) return;
          event.preventDefault();
          window.dispatchEvent(new CustomEvent("scroller:random"));
          router.refresh();
        }}
      >
        <Logo />
        <span className="hidden min-w-0 flex-col justify-center md:flex" data-testid="wordmark">
          <span className="text-[17px] font-bold leading-[20px]">Scroller</span>
          <span className="whitespace-nowrap text-[11px] leading-[14px]" style={{ color: "var(--foreground-muted)" }}>One feed, every source</span>
        </span>
      </Link>

      {AIOS_URL ? (
        <a
          href={AIOS_URL}
          data-testid="aios-back"
          // The link is 44 px high and at least 44 px wide for touch; the pill inside stays 28 px.
          className="group/aios inline-flex h-11 min-w-11 shrink-0 items-center justify-center"
          title="Back to AIOS"
        >
          <span
            className="inline-flex h-7 items-center rounded-full border px-2 text-xs font-semibold leading-none sm:px-2.5 group-hover/aios:text-[var(--accent)]"
            style={{ borderColor: "var(--border-strong)", color: "var(--foreground-muted)" }}
          >
            <span className="hidden sm:inline">←&nbsp;</span>AIOS
          </span>
        </a>
      ) : null}

      <Link
        href="/version"
        className="hidden h-6 shrink-0 items-center rounded-full border px-2.5 text-xs font-semibold leading-none tabular-nums hover:text-[var(--accent)] sm:inline-flex"
        style={{ borderColor: "var(--border-strong)", color: "var(--foreground-muted)" }}
        title="Version history"
      >
        v{APP_VERSION}
      </Link>

      {assets && (
        <span
          data-testid="asset-total"
          title={assets.detail}
          className="hidden h-6 min-w-0 items-center gap-1 rounded-full px-2.5 text-xs leading-none xl:inline-flex"
          style={{ background: "var(--surface-hover)", color: "var(--foreground-muted)" }}
        >
          <b className="tabular-nums" style={{ color: "var(--foreground)" }}>{count(assets.total)}</b>
          <span className="max-w-[16rem] truncate">{assets.label}</span>
        </span>
      )}

      <div className="ml-auto flex items-center gap-1 sm:gap-1.5">
        <button
          type="button"
          onClick={() => setOpen((current) => (current === "sort" ? null : "sort"))}
          aria-expanded={open === "sort"}
          aria-label="Sort feed"
          title="Sort"
          className="flex h-9 items-center gap-1.5 rounded-xl border px-2.5 max-[359px]:px-1.5 text-xs font-bold transition-colors hover:bg-[var(--surface-hover)]"
          style={{ borderColor: "var(--border)", background: "var(--surface-soft)" }}
        >
          <Shuffle className="h-4 w-4" />
          <span className="hidden md:inline">Sort</span>
        </button>
        <button
          type="button"
          onClick={() => setOpen((current) => (current === "view" ? null : "view"))}
          aria-expanded={open === "view"}
          aria-label="Change view"
          title="View"
          className="flex h-9 items-center gap-1.5 rounded-xl border px-2.5 max-[359px]:px-1.5 text-xs font-bold transition-colors hover:bg-[var(--surface-hover)]"
          style={{ borderColor: "var(--border)", background: "var(--surface-soft)" }}
        >
          <LayoutGrid className="h-4 w-4" />
          <span className="hidden md:inline">View</span>
        </button>
        <button
          type="button"
          onClick={() => setBrowseOpen(true)}
          aria-label="Open browse — all sources and topics"
          className="flex h-9 items-center gap-1.5 rounded-xl border px-2.5 max-[359px]:px-1.5 text-xs font-bold transition-colors hover:bg-[var(--surface-hover)]"
          style={{ borderColor: "var(--border)", background: "var(--surface-soft)" }}
        >
          <Layers3 className="h-4 w-4" />
          <span className="hidden lg:inline">Browse</span>
        </button>
        <button
          type="button"
          onClick={() => setOpen((current) => (current === "assets" ? null : "assets"))}
          aria-expanded={open === "assets"}
          aria-label="Open asset navigation"
          className="flex h-9 items-center gap-1.5 rounded-xl border px-2.5 max-[359px]:px-1.5 text-xs font-bold transition-colors hover:bg-[var(--surface-hover)]"
          style={{ borderColor: "var(--border)", background: "var(--surface-soft)" }}
        >
          <Cloud className="h-4 w-4" />
          <span className="hidden lg:inline">Assets</span>
          <ChevronDown className={`hidden h-3 w-3 transition-transform lg:block ${open === "assets" ? "rotate-180" : ""}`} />
        </button>
        <button
          type="button"
          onClick={() => setOpen((current) => (current === "gen" ? null : "gen"))}
          aria-expanded={open === "gen"}
          aria-label="Open generation destinations"
          className="flex h-9 items-center gap-1.5 rounded-xl border px-2.5 max-[359px]:px-1.5 text-xs font-black transition-transform hover:-translate-y-0.5"
          style={{
            borderColor: "color-mix(in oklch, var(--publish-accent) 55%, transparent)",
            background: "color-mix(in oklch, var(--publish-accent) 16%, transparent)",
            color: "var(--publish-accent)",
          }}
        >
          <Sparkles className="h-4 w-4" />
          <span className="hidden lg:inline">Gen</span>
          <ChevronDown className={`hidden h-3 w-3 transition-transform lg:block ${open === "gen" ? "rotate-180" : ""}`} />
        </button>
        <Link
          href="/about"
          className="hidden h-9 items-center gap-1.5 rounded-xl border px-2.5 text-xs font-bold transition-colors hover:bg-[var(--surface-hover)] sm:flex"
          style={{ borderColor: "var(--border)", background: "var(--surface-soft)" }}
          title="About Scroller"
        >
          <Info className="h-4 w-4" />
          <span className="hidden lg:inline">About</span>
        </Link>
        <Link
          href="/login"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition-colors hover:bg-[var(--surface-hover)]"
          style={{ borderColor: "var(--border)", background: "var(--surface-soft)" }}
          aria-label="Sign in with Google"
          title="Sign in"
        >
          <LogIn className="h-4 w-4" />
        </Link>
      </div>

      {open && (
        <div
          className="absolute right-2.5 top-[calc(100%+8px)] max-h-[calc(100dvh-8rem)] w-[min(27rem,calc(100vw-1.25rem))] overflow-y-auto rounded-2xl border p-2 shadow-2xl sm:right-4"
          style={{
            borderColor: "var(--border-strong)",
            background: "color-mix(in oklch, var(--popover) 96%, transparent)",
            backdropFilter: "blur(24px)",
          }}
        >
          <div className="flex items-center justify-between px-2 pb-2 pt-1">
            <div>
              <p className="text-sm font-bold">
                {open === "assets" ? "Asset orbit" : open === "gen" ? "Gen destinations" : open === "sort" ? "Sort" : "View"}
              </p>
              <p className="mt-1 text-[10px]" style={{ color: "var(--foreground-muted)" }}>
                {open === "assets" ? "Every generated surface and store" : open === "gen" ? "Publish + generate surfaces" : open === "sort" ? "How to order this feed" : "How to lay it out"}
              </p>
            </div>
            <button type="button" onClick={() => setOpen(null)} className="icon-btn" aria-label="Close navigation">
              <X className="h-4 w-4" />
            </button>
          </div>

          {open === "assets" ? (
            <div className="space-y-3">
              {ASSET_GROUPS.map((group) => (
                <section key={group.label}>
                  <p className="px-2 pb-1 text-[9px] font-black uppercase tracking-[0.18em]" style={{ color: "var(--foreground-muted)" }}>
                    {group.label}
                  </p>
                  <div className="grid gap-1 sm:grid-cols-2">
                    {group.items.map((item) => <NavItemLink key={item.href} item={item} onSelect={() => setOpen(null)} />)}
                  </div>
                </section>
              ))}
            </div>
          ) : open === "gen" ? (
            <div className="grid gap-1 sm:grid-cols-2">
              {PUBLISH_ITEMS.map((item) => <NavItemLink key={item.href} item={item} onSelect={() => setOpen(null)} />)}
            </div>
          ) : open === "sort" ? (
            <div className="grid gap-1">
              <SortRow icon={<Shuffle className="h-4 w-4" />} label="Random" desc="Fresh shuffle every visit (default)" value="random" onPick={(v) => { dispatchSort(v); setOpen(null); }} />
              <SortRow icon={<Star className="h-4 w-4" />} label="Ranked" desc="Source-defined rank first" value="ranked" onPick={(v) => { dispatchSort(v); setOpen(null); }} />
              <SortRow icon={<ArrowDownAZ className="h-4 w-4" />} label="A–Z" desc="Alphabetical by title" value="alpha" onPick={(v) => { dispatchSort(v); setOpen(null); }} />
            </div>
          ) : (
            <div className="grid gap-1">
              <ViewRow icon={<Smartphone className="h-4 w-4" />} label="Scroll" desc="Fullscreen swipe feed (default)" value="scroll" onPick={(v) => { dispatchView(v); setOpen(null); }} />
              <ViewRow icon={<LayoutGrid className="h-4 w-4" />} label="Grid" desc="Very small boxes filling the screen" value="grid" onPick={(v) => { dispatchView(v); setOpen(null); }} />
              <ViewRow icon={<TableIcon className="h-4 w-4" />} label="Table" desc="Compact row list" value="table" onPick={(v) => { dispatchView(v); setOpen(null); }} />
            </div>
          )}
        </div>
      )}
      <BrowseModal open={browseOpen} onClose={() => setBrowseOpen(false)} />
    </header>
  );
}
