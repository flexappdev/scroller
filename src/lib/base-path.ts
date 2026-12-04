// Prefixes an app path with the optional basePath (set on mm4 only, see next.config.ts).
// next/link and the router add it themselves; plain fetch() and <a href> need this.
export const withBase = (path: string) => `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${path}`;
