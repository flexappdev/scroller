import Link from "next/link";
import { GitCommit, ExternalLink, Tag } from "lucide-react";
import { APP_VERSION } from "@/lib/version";
import { RELEASES } from "@/lib/releases";

export const metadata = {
  title: "Version history",
  description: "Scroller release notes — every version with a short summary of what shipped.",
  alternates: { canonical: "/version" },
};

// Fully static — no data deps. Cached at the edge indefinitely once built.
export const dynamic = "force-static";

export default function VersionPage() {
  return (
    <div className="px-6 py-12 max-w-3xl mx-auto space-y-10">
      <header className="space-y-3">
        <div className="flex items-center gap-2 text-[11px] uppercase tracking-wider text-zinc-500 font-mono">
          <Tag className="h-3.5 w-3.5 text-emerald-400" />
          Scroller · Version history
        </div>
        <h1 className="text-4xl font-semibold tracking-tight text-zinc-100">
          Version {APP_VERSION}
        </h1>
        <p className="text-base text-zinc-400 max-w-2xl leading-relaxed">
          Every release of Scroller with a short summary of what shipped. Newest first.
          Source of truth: {" "}
          <a
            href="https://github.com/flexappdev/scroller"
            target="_blank"
            rel="noopener noreferrer"
            className="text-emerald-400 hover:underline inline-flex items-center gap-1"
          >
            flexappdev/scroller
            <ExternalLink className="h-3 w-3" />
          </a>
          .
        </p>
      </header>

      <ol className="space-y-8 [overflow-wrap:anywhere]">
        {RELEASES.map((r) => (
          <li
            key={r.version}
            className="relative rounded-lg border border-zinc-800/70 bg-zinc-950/40 p-5"
            style={{ borderLeftWidth: 3, borderLeftColor: "var(--brand)" }}
          >
            <div className="flex items-baseline justify-between gap-4">
              <h2 className="text-2xl font-semibold text-zinc-100">
                v{r.version}
              </h2>
              <time className="shrink-0 text-xs text-zinc-500">
                {r.was ? `was v${r.was} · ` : ""}{r.date}
              </time>
            </div>
            <p className="mt-1 text-sm text-zinc-300">{r.headline}</p>
            {r.commit && (
              <a
                href={`https://github.com/flexappdev/scroller/commit/${r.commit}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex items-center gap-1 text-[11px] font-mono text-zinc-500 hover:text-emerald-400"
                title="View commit on GitHub"
              >
                <GitCommit className="h-3 w-3" />
                {r.commit}
              </a>
            )}
            <ul className={r.bullets.length ? "mt-4 space-y-1.5" : "hidden"}>
              {r.bullets.map((b, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-zinc-400">
                  <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-emerald-500" />
                  <span className="leading-relaxed">{b}</span>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>

      <footer className="pt-6 border-t border-zinc-800 flex items-center justify-between text-xs text-zinc-500">
        <Link href="/about" className="hover:text-emerald-400">← About Scroller</Link>
        <Link href="/" className="hover:text-emerald-400">Back to feed →</Link>
      </footer>
    </div>
  );
}
