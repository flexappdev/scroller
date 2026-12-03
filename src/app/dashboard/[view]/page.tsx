import { notFound } from "next/navigation";
import { isView } from "@/lib/dashboard-view";
import { dashboardMetadata, renderDashboard } from "../render";

export const dynamic = "force-dynamic";
export const revalidate = 0;
export const metadata = dashboardMetadata;

export default async function DashboardViewPage({ params }: { params: Promise<{ view: string }> }) {
  const { view } = await params;
  if (!isView(view)) notFound();
  return renderDashboard(view);
}
