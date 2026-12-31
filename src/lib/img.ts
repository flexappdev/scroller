// Picture sizes. The vault holds ~1.3 MB PNGs; the image service turns them into
// small WebP files. Only two widths are used, to keep the number of versions low.
export const THUMB = 256;
export const FULL = 828;

/** Our own public S3 pictures. Signed links change every hour, so they are never resized. */
export function canResize(src: string): boolean {
  try {
    const u = new URL(src);
    return u.protocol === "https:" && /^(com27|siems)\.s3[.-][a-z0-9.-]*amazonaws\.com$/.test(u.hostname) && !u.search && !/\.(gif|svg)$/i.test(u.pathname);
  } catch {
    return false;
  }
}

export function sized(src: string, width: number): string {
  return canResize(src) ? `/_next/image?url=${encodeURIComponent(src)}&w=${width}&q=65` : src;
}
