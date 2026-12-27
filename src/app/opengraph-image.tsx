import { ImageResponse } from "next/og";
import { ICON_SVG, svgUrl } from "@/lib/icon-svg";

export const alt = "Scroller — mobile-first vertical feed across videos, repos, prompts, apps, sites, wiki and images";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          background: "#181818",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 64,
          fontFamily: "system-ui",
          color: "#f4f4f5",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img alt="" width={64} height={64} src={svgUrl(ICON_SVG)} />
          <div style={{ fontSize: 32, fontWeight: 600, letterSpacing: -0.5 }}>Scroller</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ fontSize: 64, fontWeight: 700, lineHeight: 1.05, letterSpacing: -1 }}>
            One feed. Every source.
          </div>
          <div style={{ fontSize: 24, color: "#a1a1aa", maxWidth: 900 }}>
            Videos · GitHub · Prompts · Apps · Sites · Wikipedia · WikiVoyage · Amazon · Images
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 18, color: "#71717a", fontFamily: "monospace" }}>
          <div>scroller.tv</div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ display: "block", width: 10, height: 10, borderRadius: 5, background: "#6db9de" }} />
            Flex App Dev
          </div>
        </div>
      </div>
    ),
    size,
  );
}
