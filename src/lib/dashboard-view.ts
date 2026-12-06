// The dashboard's views. Each has its own address (<base>/dashboard/<view>);
// /dashboard with no view picks by screen width. Mirrors abc lib/master/view.ts.
export const VIEWS = ["mobile", "ipad", "desktop", "boxes", "diagram", "movie", "app"] as const;
export type DashboardView = (typeof VIEWS)[number];
export type ViewChoice = DashboardView | "auto";

export const isView = (v: string): v is DashboardView => (VIEWS as readonly string[]).includes(v);

// Auto: phone below 700 px, iPad to 1099 px, desktop from 1100 px.
export function viewForWidth(width: number): DashboardView {
  return width >= 1100 ? "desktop" : width >= 700 ? "ipad" : "mobile";
}

export const currentView = (choice: ViewChoice): DashboardView =>
  choice !== "auto" ? choice : typeof window === "undefined" ? "mobile" : viewForWidth(window.innerWidth);

// The dashboard is an mm4 tool, not part of the public site: off on Vercel builds.
export const dashboardEnabled = () => !process.env.VERCEL;
