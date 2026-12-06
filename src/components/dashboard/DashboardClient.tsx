"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { AppWindow, Clapperboard, LayoutGrid, Monitor, Smartphone, Tablet, Workflow, type LucideIcon } from "lucide-react";
import { AppView, DiagramView, EXTRA_CSS, MovieView } from "./ExtraViews";
import type { DashboardSnapshot } from "@/lib/dashboard-data";
import type { LiveSiteSnapshot } from "@/lib/live-dashboard";
import { currentView, VIEWS, type DashboardView, type ViewChoice } from "@/lib/dashboard-view";

const REFRESH_MS = 60_000;
const VIEW_ICON: Record<DashboardView, LucideIcon> = { mobile: Smartphone, ipad: Tablet, desktop: Monitor, boxes: LayoutGrid, diagram: Workflow, movie: Clapperboard, app: AppWindow };
const VIEW_LABEL: Record<DashboardView, string> = { mobile: "Mobile", ipad: "iPad", desktop: "Desktop", boxes: "Boxes", diagram: "Diagram", movie: "Movie", app: "App" };

type Dot = "ok" | "warn" | "bad" | "unknown";
type Box = { id: string; kind: string; label: string; detail: string; dot: Dot; href?: string };

const onResize = (cb: () => void) => {
  window.addEventListener("resize", cb);
  return () => window.removeEventListener("resize", cb);
};

function ago(iso: string | null, now: number): string {
  if (!iso) return "unknown";
  const s = Math.max(0, Math.round((now - new Date(iso).getTime()) / 1000));
  if (!Number.isFinite(s)) return "unknown";
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
}

const siteDot = (s: LiveSiteSnapshot): Dot =>
  s.target.state === "live" ? "ok" : s.target.state === "degraded" ? "warn" : s.target.state === "offline" ? "bad" : "unknown";
const DOT_LABEL: Record<Dot, string> = { ok: "OK", warn: "Degraded", bad: "Down", unknown: "Unknown" };

function boxesFor(d: DashboardSnapshot): Box[] {
  const sites: Box[] = d.sites.map((s) => ({
    id: `site-${s.id}`,
    kind: "Site",
    label: s.domain,
    detail: s.target.httpStatus ? `HTTP ${s.target.httpStatus}` : s.target.state,
    dot: siteDot(s),
    href: s.url,
  }));
  const repos: Box[] = d.sites.map((s) => ({
    id: `repo-${s.id}`,
    kind: "Repo",
    label: s.repo.replace(/^flexappdev\//, ""),
    detail: s.repoStats.state === "ok" ? `${s.repoStats.latestCommitSha ?? "?"} · ${s.repoStats.openWorkItems ?? "?"} open` : "unverified",
    dot: s.repoStats.state === "ok" ? "ok" : "unknown",
    href: `https://github.com/${s.repo}`,
  }));
  const packs: Box[] = d.packs.map((p) => ({
    id: `pack-${p.slug}`,
    kind: "Pack",
    label: p.name,
    detail: `${p.cards} cards`,
    dot: p.cards > 0 ? "ok" : "warn",
    href: `/scroller/${p.slug}`,
  }));
  const tasks: Box[] = d.sites.flatMap((s) =>
    s.tasks.map((t) => ({
      id: `task-${s.id}-${t.id}`,
      kind: `Task · ${s.id}`,
      label: t.title,
      detail: `${t.priority} · ${t.status}`,
      dot: (t.status === "done" ? "ok" : t.status === "wip" ? "warn" : "unknown") as Dot,
      href: t.url,
    })),
  );
  return [...sites, ...repos, ...packs, ...tasks];
}

export default function DashboardClient({ initial, base, choice }: { initial: DashboardSnapshot; base: string; choice: ViewChoice }) {
  const shown = useSyncExternalStore(onResize, () => currentView(choice), () => (choice === "auto" ? "mobile" : choice));
  const [data, setData] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  // Start from the snapshot time so server and client render the same text.
  const [now, setNow] = useState(() => Date.parse(initial.generatedAt));

  const refresh = useCallback(async () => {
    try {
      const res = await fetch(`${base}/api/dashboard`, { cache: "no-store" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setData((await res.json()) as DashboardSnapshot);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "refresh failed");
    }
  }, [base]);

  useEffect(() => {
    const poll = setInterval(refresh, REFRESH_MS);
    setNow(Date.now());
    const tick = setInterval(() => setNow(Date.now()), 5_000);
    return () => {
      clearInterval(poll);
      clearInterval(tick);
    };
  }, [refresh]);

  const fix = (href?: string) => (href && href.startsWith("/") ? `${base}${href}` : href);
  const boxes = boxesFor(data);
  const stats = [
    { label: "Sites live", value: `${data.summary.liveFlagships}/${data.summary.totalFlagships}` },
    { label: "Packs", value: String(data.summary.scrollerPacks) },
    { label: "Cards", value: data.summary.scrollerCards.toLocaleString("en-GB") },
    { label: "Open tasks", value: String(data.summary.openTasks) },
    { label: "Updated", value: ago(data.generatedAt, now) },
  ];

  return (
    <div className="sd-root" data-view={shown}>
      <style>{CSS + EXTRA_CSS}</style>
      <div className="sd-spacer" aria-hidden="true" />
      <div className="sd-bar">
        <div className="sd-title">
          <strong>Scroller</strong> dashboard
          {error ? <span className="sd-stale"> · stale ({error})</span> : null}
        </div>
        <nav className="sd-views" aria-label="View">
          {VIEWS.map((v) => {
            const Icon = VIEW_ICON[v];
            return (
              <a key={v} href={`${base}/dashboard/${v}`} aria-current={v === shown ? "page" : undefined} aria-label={`${VIEW_LABEL[v]} view`} title={`${VIEW_LABEL[v]} view`}>
                <Icon size={16} aria-hidden="true" />
                <span className="sd-vlabel">{VIEW_LABEL[v]}</span>
              </a>
            );
          })}
        </nav>
      </div>

      <main className="sd-main">
        {shown === "diagram" ? (
          <DiagramView data={data} base={base} />
        ) : shown === "movie" ? (
          <MovieView data={data} base={base} />
        ) : shown === "app" ? (
          <AppView base={base} />
        ) : shown === "boxes" ? (
          <section aria-label="Everything scroller owns">
            <p className="sd-note">{boxes.length} things · sites, repos, packs and tasks · refreshes every minute</p>
            <ul className="sd-boxes">
              {boxes.map((b) => (
                <li key={b.id}>
                  <a className="sd-box" href={fix(b.href)} title={`${b.kind}: ${b.label} (${DOT_LABEL[b.dot]})`}>
                    <span className={`sd-dot sd-${b.dot}`} aria-label={DOT_LABEL[b.dot]} />
                    <span className="sd-kind">{b.kind}</span>
                    <span className="sd-label">{b.label}</span>
                    <span className="sd-detail">{b.detail}</span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ) : (
          <>
            <ul className="sd-stats">
              {stats.map((s) => (
                <li key={s.label}>
                  <span>{s.label}</span>
                  <strong>{s.value}</strong>
                </li>
              ))}
            </ul>

            <h2>Sites</h2>
            <ul className="sd-sites">
              {data.sites.map((s) => (
                <li key={s.id} className="sd-card">
                  <div className="sd-row">
                    <span className={`sd-dot sd-${siteDot(s)}`} aria-label={DOT_LABEL[siteDot(s)]} />
                    <a href={s.url}>{s.domain}</a>
                    <span className="sd-muted">{s.role}</span>
                  </div>
                  <dl>
                    {s.metrics.map((m) => (
                      <div key={m.label}>
                        <dt>{m.label}</dt>
                        <dd>{m.value}</dd>
                      </div>
                    ))}
                    <div>
                      <dt>Last commit</dt>
                      <dd>{s.repoStats.state === "ok" ? ago(s.repoStats.latestCommitAt, now) : "unknown"}</dd>
                    </div>
                  </dl>
                </li>
              ))}
            </ul>

            <div className="sd-split">
              <section>
                <h2>Packs ({data.packs.length})</h2>
                <ul className="sd-list">
                  {data.packs.map((p) => (
                    <li key={p.slug}>
                      <span className={`sd-dot sd-${p.cards > 0 ? "ok" : "warn"}`} />
                      <a href={`${base}/scroller/${p.slug}`}>{p.name}</a>
                      <span className="sd-muted">{p.cards}</span>
                    </li>
                  ))}
                </ul>
              </section>
              <section>
                <h2>Tasks</h2>
                <ul className="sd-list">
                  {data.sites.flatMap((s) =>
                    s.tasks
                      .filter((t) => t.status !== "done")
                      .slice(0, shown === "mobile" ? 3 : 8)
                      .map((t) => (
                        <li key={`${s.id}-${t.id}`}>
                          <span className={`sd-dot sd-${t.status === "wip" ? "warn" : "unknown"}`} />
                          {t.url ? <a href={t.url}>{t.title}</a> : <span>{t.title}</span>}
                          <span className="sd-muted">{s.id} · {t.priority}</span>
                        </li>
                      )),
                  )}
                </ul>
              </section>
            </div>
          </>
        )}
      </main>
    </div>
  );
}

// Light by default; dark when the front door's toggle sets html.dark (abc-theme).
const CSS = `
.sd-root{--bg:#f7f8fa;--card:#fff;--fg:#14171c;--muted:#5d6673;--line:#e2e6eb;--accent:#006699;
  --ok:#1f9d55;--warn:#d98e04;--bad:#d64545;--unk:#9aa3ae;
  position:fixed;inset:0;z-index:60;overflow-y:auto;background:var(--bg);color:var(--fg);
  font:14px/1.4 system-ui,-apple-system,"Segoe UI",sans-serif;padding-bottom:calc(38px + env(safe-area-inset-bottom,0px))}
html.dark .sd-root{--bg:#0f1216;--card:#171b21;--fg:#e8ebef;--muted:#98a2ae;--line:#272d35;--accent:#4fb3e0;--unk:#5d6673}
.sd-spacer{height:calc(44px + env(safe-area-inset-top,0px))}
.sd-bar{position:sticky;top:calc(44px + env(safe-area-inset-top,0px));z-index:2;display:flex;align-items:center;gap:12px;
  justify-content:space-between;padding:8px 16px;background:var(--bg);border-bottom:1px solid var(--line)}
.sd-title{font-size:15px;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sd-stale{color:var(--warn);font-size:12px}
.sd-views{display:flex;gap:4px}
.sd-views a{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-width:34px;height:34px;padding:0 8px;border-radius:8px;color:var(--muted);border:1px solid transparent;font-size:13px}
.sd-vlabel{display:none}
@media (min-width:1100px){.sd-vlabel{display:inline}}
.sd-views a:hover{border-color:var(--line)}
.sd-views a[aria-current=page]{color:var(--accent);border-color:var(--accent);background:var(--card)}
.sd-main{max-width:1400px;margin:0 auto;padding:16px}
.sd-main h2{font-size:12px;text-transform:uppercase;letter-spacing:.1em;color:var(--muted);margin:20px 0 8px}
.sd-main ul{list-style:none;margin:0;padding:0}
.sd-main a{color:inherit;text-decoration:none}
.sd-main a:hover{color:var(--accent)}
.sd-main a,.sd-main button{min-height:24px}
.sd-list li>a,.sd-row a,.sd-note a,.sd-detail-panel a{display:inline-flex;align-items:center;min-height:24px}
.sd-muted,.sd-note{color:var(--muted);font-size:12px}
.sd-stats{display:grid;grid-template-columns:repeat(2,1fr);gap:8px}
.sd-stats li{background:var(--card);border:1px solid var(--line);border-radius:10px;padding:10px 12px;display:flex;flex-direction:column}
.sd-stats span{font-size:11px;color:var(--muted)}
.sd-stats strong{font-size:20px}
.sd-sites{display:grid;grid-template-columns:1fr;gap:10px}
.sd-card{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px}
.sd-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.sd-row a{font-weight:600}
.sd-card dl{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px 12px;margin:10px 0 0}
.sd-card dt{font-size:11px;color:var(--muted)}
.sd-card dd{margin:0;overflow-wrap:anywhere}
.sd-split{display:grid;grid-template-columns:1fr;gap:0 20px}
.sd-split>section,.sd-sites>li{min-width:0}
.sd-list li{display:flex;align-items:center;gap:8px;padding:7px 0;border-bottom:1px solid var(--line);min-width:0}
.sd-list li>a,.sd-list li>span:nth-child(2){flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sd-dot{flex:none;width:9px;height:9px;border-radius:50%;background:var(--unk)}
.sd-ok{background:var(--ok)}.sd-warn{background:var(--warn)}.sd-bad{background:var(--bad)}.sd-unknown{background:var(--unk)}
.sd-boxes{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px;margin-top:8px}
.sd-box{position:relative;display:flex;flex-direction:column;gap:2px;height:100%;background:var(--card);border:1px solid var(--line);
  border-radius:10px;padding:10px 10px 10px 12px;min-width:0}
.sd-box .sd-dot{position:absolute;top:10px;right:10px}
.sd-kind{font-size:10px;text-transform:uppercase;letter-spacing:.08em;color:var(--muted)}
.sd-label{font-weight:600;padding-right:14px;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
.sd-detail{font-size:12px;color:var(--muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sd-root[data-view=ipad] .sd-stats,.sd-root[data-view=desktop] .sd-stats{grid-template-columns:repeat(5,1fr)}
.sd-root[data-view=ipad] .sd-sites{grid-template-columns:repeat(2,1fr)}
.sd-root[data-view=desktop] .sd-sites{grid-template-columns:repeat(3,1fr)}
.sd-root[data-view=desktop] .sd-split{grid-template-columns:1fr 1fr}
.sd-root[data-view=desktop] .sd-card dl{grid-template-columns:repeat(3,minmax(0,1fr))}
.sd-root[data-view=mobile] .sd-main{max-width:520px}
`;
