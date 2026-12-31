import { dashboardMetadata, renderDashboard } from "./render";

export const dynamic = "force-dynamic";
export const revalidate = 0;
export const metadata = dashboardMetadata;

export default function DashboardPage() {
  return renderDashboard("auto");
}
