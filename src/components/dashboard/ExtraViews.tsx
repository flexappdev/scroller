"use client";

import { useState } from "react";
import type { DashboardSnapshot } from "@/lib/dashboard-data";

type Dot = "ok" | "warn" | "bad" | "unknown";
type FlowNode = { id: string; x: number; y: number; title: string; sub: string; dot: Dot; detail: string; href?: string };

const NW = 190;
const NH = 62;

// How scroller works, as an n8n-style flow. Status dots come from the live snapshot; the rest is fixed.
function flow(d: DashboardSnapshot, base: string): { nodes: FlowNode[]; edges: [string, string][] } {
  const site = d.sites.find((s) => s.id === "scroller");
  const siteDot: Dot = !site ? "unknown" : site.target.state === "live" ? "ok" : site.target.state === "offline" ? "bad" : site.target.state === "degraded" ? "warn" : "unknown";
  const repoDot: Dot = site?.repoStats.state === "ok" ? "ok" : "unknown";
  const cards = d.summary.scrollerCards.toLocaleString("en-GB");
  const vids = d.videos;
  const nodes: FlowNode[] = [
    { id: "sources", x: 0, y: 0, title: "Sources", sub: "news, MediaAI, lists", dot: "unknown", detail: "Pack inputs: dated AI news snapshots, MediaAI images and narration (~/BO/mediai/data.json), Top 100 lists. Freshness is not tracked here." },
    { id: "packs", x: 1, y: 0, title: "Scroller packs", sub: `${d.packs.length} packs · ${cards} cards`, dot: d.packs.length ? "ok" : "warn", detail: "data/scrollers/<slug>/: manifest.json, items.json and page.md. Validated by npm run scroller:validate before every build.", href: `${base}/dashboard/boxes` },
    { id: "app", x: 2, y: 0, title: "Scroller app", sub: "Next.js · mm4 :25000", dot: "ok", detail: "flexappdev/scroller. This dashboard is served by it, so it is up. Views per pack: Scroller feed (Grid, Table, 3D and TV are in draft #32).", href: `${base}/` },
    { id: "door", x: 3, y: 0, title: "mm4 front door", sub: ":26000/scroller", dot: "ok", detail: "Adds the shared ABC header and footer and passes /scroller through (keep: true, basePath from #35)." },
    { id: "repo", x: 2, y: 1, title: "GitHub repo", sub: site?.repoStats.latestCommitSha ?? "unverified", dot: repoDot, detail: `flexappdev/scroller, branch ${site?.repoStats.defaultBranch ?? "unknown"}. Draft PRs only; Mat merges.`, href: "https://github.com/flexappdev/scroller" },
    { id: "vercel", x: 3, y: 1, title: "scroller.tv", sub: site?.target.httpStatus ? `HTTP ${site.target.httpStatus}` : "unknown", dot: siteDot, detail: "Public site on Vercel. Probed by this dashboard each minute; whether prod matches main is not verified.", href: "https://www.scroller.tv/" },
    { id: "render", x: 1, y: 2, title: "mkvideo renderer", sub: "Kokoro TTS + ffmpeg", dot: "unknown", detail: "~/MEDIA/scrollai/mkvideo.py turns a JSON storyboard into a 9:16 or 16:9 mp4. Not in git; runs only when asked." },
    { id: "videos", x: 2, y: 2, title: "ScrollAI videos", sub: vids ? `${vids.length} renders` : "unknown", dot: vids ? (vids.length ? "ok" : "warn") : "unknown", detail: "Rendered 27 Nov on mm4, not uploaded anywhere. Watch them in the Movie view.", href: `${base}/dashboard/movie` },
  ];
  const edges: [string, string][] = [["sources", "packs"], ["packs", "app"], ["app", "door"], ["repo", "app"], ["repo", "vercel"], ["sources", "render"], ["render", "videos"]];
  return { nodes, edges };
}

const px = (n: FlowNode) => ({ x: 20 + n.x * 240, y: 20 + n.y * 120 });

export function DiagramView({ data, base }: { data: DashboardSnapshot; base: string }) {
  const { nodes, edges } = flow(data, base);
  const [sel, setSel] = useState<string>("app");
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const picked = byId.get(sel);
  return (
    <section aria-label="How scroller works" className="sd-flow">
      <div className="sd-canvas">
        <svg viewBox="0 0 960 340" role="img" aria-label="Flow diagram">
          <defs>
            <marker id="sd-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--muted)" /></marker>
          </defs>
          {edges.map(([a, b]) => {
            const A = px(byId.get(a)!), B = px(byId.get(b)!);
            const x1 = A.x + NW, y1 = A.y + NH / 2, x2 = B.x, y2 = B.y + NH / 2;
            const back = x2 <= x1;
            const d = back
              ? `M${A.x + NW / 2} ${A.y} C${A.x + NW / 2} ${A.y - 40} ${B.x + NW / 2} ${B.y + NH + 40} ${B.x + NW / 2} ${B.y + NH}`
              : `M${x1} ${y1} C${x1 + 40} ${y1} ${x2 - 40} ${y2} ${x2} ${y2}`;
            const on = sel === a || sel === b;
            return <path key={a + b} d={d} fill="none" stroke={on ? "var(--accent)" : "var(--line-strong)"} strokeWidth={on ? 2.2 : 1.5} markerEnd="url(#sd-arrow)" />;
          })}
          {nodes.map((n) => {
            const { x, y } = px(n);
            return (
              <g key={n.id} transform={`translate(${x} ${y})`} onClick={() => setSel(n.id)} style={{ cursor: "pointer" }} role="button" tabIndex={0} aria-label={n.title} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") setSel(n.id); }}>
                <rect width={NW} height={NH} rx="10" fill="var(--card)" stroke={sel === n.id ? "var(--accent)" : "var(--line)"} strokeWidth={sel === n.id ? 2 : 1} />
                <rect width="6" height={NH} rx="3" fill={`var(--${n.dot === "unknown" ? "unk" : n.dot})`} />
                <text x="16" y="26" fontSize="14" fontWeight="600" fill="var(--fg)">{n.title}</text>
                <text x="16" y="46" fontSize="12" fill="var(--muted)">{n.sub}</text>
              </g>
            );
          })}
        </svg>
      </div>
      {picked ? (
        <aside className="sd-card sd-detail-panel">
          <div className="sd-row"><span className={`sd-dot sd-${picked.dot}`} /><strong>{picked.title}</strong><span className="sd-muted">{picked.sub}</span></div>
          <p>{picked.detail}</p>
          {picked.href ? <a href={picked.href}>Open →</a> : null}
        </aside>
      ) : null}
      <p className="sd-note">Click a node for detail. Dots: green checked now, amber degraded, red down, grey unknown.</p>
    </section>
  );
}

export function MovieView({ data, base }: { data: DashboardSnapshot; base: string }) {
  const vids = data.videos ?? [];
  const [i, setI] = useState(0);
  if (!data.videos) return <p className="sd-note">Video folder not found on this machine, so nothing to play (unknown).</p>;
  if (!vids.length) return <p className="sd-note">No renders found.</p>;
  const v = vids[i % vids.length];
  return (
    <section aria-label="ScrollAI videos" className="sd-movie">
      <video key={v.slug} src={`${base}/api/dashboard/video/${v.slug}`} controls autoPlay muted playsInline onEnded={() => setI((x) => (x + 1) % vids.length)} />
      <div className="sd-row"><strong>{v.title}</strong><span className="sd-muted">{(i % vids.length) + 1} / {vids.length} · plays through in order</span></div>
      <ul className="sd-list">
        {vids.map((x, n) => (
          <li key={x.slug}>
            <span className={`sd-dot ${n === i % vids.length ? "sd-ok" : ""}`} />
            <button type="button" onClick={() => setI(n)}>{x.title}</button>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function AppView({ base }: { base: string }) {
  return (
    <section aria-label="Scroller app" className="sd-app">
      <p className="sd-note">The scroller app itself, embedded. <a href={`${base}/`}>Open full screen →</a></p>
      <iframe src={`${base}/`} title="Scroller app" />
    </section>
  );
}

export const EXTRA_CSS = `
.sd-root{--line-strong:#b8c0ca}
html.dark .sd-root{--line-strong:#46505c}
.sd-canvas{overflow-x:auto;background:var(--card);border:1px solid var(--line);border-radius:12px;
  background-image:radial-gradient(var(--line) 1px,transparent 1px);background-size:18px 18px}
.sd-canvas svg{display:block;min-width:960px;width:100%;height:auto}
.sd-detail-panel{margin-top:10px}
.sd-detail-panel p{margin:8px 0;color:var(--muted)}
.sd-detail-panel a{color:var(--accent)}
.sd-movie video{width:100%;max-height:calc(100svh - 260px);background:#000;border-radius:12px;display:block;margin-bottom:10px}
.sd-movie button{all:unset;cursor:pointer;min-height:24px;line-height:24px;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sd-movie button:hover{color:var(--accent)}
.sd-app iframe{width:100%;height:calc(100svh - 44px - 38px - 120px);border:1px solid var(--line);border-radius:12px;background:var(--card)}
.sd-app a{color:var(--accent)}
`;
