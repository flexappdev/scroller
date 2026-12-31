import type { NextConfig } from "next";

const SECURITY_HEADERS = [
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
];

// Behind the mm4 front door the app is served under /scroller. Setting SCROLLER_BASE_PATH=/scroller
// (with the front door's "keep": true for scroller) makes server and browser agree on the path, so
// usePathname, links and redirects line up. Unset everywhere else, including Vercel: no change.
const basePath = /^\/[a-z0-9-]+$/.test(process.env.SCROLLER_BASE_PATH ?? "") ? process.env.SCROLLER_BASE_PATH : undefined;

const nextConfig: NextConfig = {
  basePath,
  env: { NEXT_PUBLIC_BASE_PATH: basePath ?? "" },
  async rewrites() {
    return [
      { source: "/top100/cinema", destination: "/top100/cinema/index.html" },
      // vidai Scroller: static build from flexappdev/vidai plugins/vad-scroller
      { source: "/vidai", destination: "/vidai/index.html" },
    ];
  },
  images: {
    // Few sizes, kept for a month: every new size of a picture counts towards the Vercel allowance.
    deviceSizes: [828, 1200],
    imageSizes: [64, 256],
    minimumCacheTTL: 2678400,
    remotePatterns: [
      { protocol: "https", hostname: "i.ytimg.com" },
      { protocol: "https", hostname: "yt3.ggpht.com" },
      { protocol: "https", hostname: "upload.wikimedia.org" },
      { protocol: "https", hostname: "*.wikimedia.org" },
      { protocol: "https", hostname: "*.wikipedia.org" },
      { protocol: "https", hostname: "m.media-amazon.com" },
      { protocol: "https", hostname: "images-amazon.com" },
      { protocol: "https", hostname: "*.media-amazon.com" },
      { protocol: "https", hostname: "*.images-amazon.com" },
      { protocol: "https", hostname: "*.s3.amazonaws.com" },
      { protocol: "https", hostname: "*.s3.eu-west-2.amazonaws.com" },
      { protocol: "https", hostname: "com27.s3.eu-west-2.amazonaws.com" },
      { protocol: "https", hostname: "siems.s3-eu-west-1.amazonaws.com" },
      { protocol: "https", hostname: "siems.s3.eu-west-1.amazonaws.com" },
      { protocol: "https", hostname: "avatars.githubusercontent.com" },
      { protocol: "https", hostname: "opengraph.githubassets.com" },
      { protocol: "https", hostname: "image.thum.io" },
      { protocol: "https", hostname: "raw.githubusercontent.com" },
    ],
  },
  async headers() {
    return [
      { source: "/:path*", headers: SECURITY_HEADERS },
    ];
  },
};

export default nextConfig;
