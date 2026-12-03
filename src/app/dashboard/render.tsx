import { headers } from "next/headers";
import { notFound } from "next/navigation";
import DashboardClient from "@/components/dashboard/DashboardClient";
import { getDashboard } from "@/lib/dashboard-data";
import { dashboardEnabled, type ViewChoice } from "@/lib/dashboard-view";

export const dashboardMetadata = { title: "Scroller dashboard", robots: { index: false, follow: false } };

// Shared by /dashboard (auto) and /dashboard/[view].
export async function renderDashboard(choice: ViewChoice) {
  if (!dashboardEnabled()) notFound();
  // Behind the mm4 front door the app lives under a prefix (e.g. /scroller).
  const prefix = (await headers()).get("x-forwarded-prefix") ?? "";
  const base = /^\/[a-z0-9-]+$/.test(prefix) ? prefix : "";
  return <DashboardClient initial={await getDashboard()} base={base} choice={choice} />;
}
