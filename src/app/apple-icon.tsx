import { ImageResponse } from "next/og";
import { ICON_SVG, svgUrl } from "@/lib/icon-svg";

export const dynamic = "force-static";
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

// The home-screen icon is the same dice, on a full square: phones round the corners themselves.
const svg = ICON_SVG.replace(' rx="15"', "");

export default function AppleIcon() {
  return new ImageResponse(
    // eslint-disable-next-line @next/next/no-img-element
    <img alt="" width={180} height={180} src={svgUrl(svg)} />,
    size,
  );
}
