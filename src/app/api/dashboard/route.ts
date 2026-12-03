import { NextResponse } from "next/server";
import { getDashboard } from "@/lib/dashboard-data";
import { dashboardEnabled } from "@/lib/dashboard-view";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  if (!dashboardEnabled()) return NextResponse.json({ error: "not found" }, { status: 404 });
  return NextResponse.json(await getDashboard(), { headers: { "Cache-Control": "private, no-store, max-age=0" } });
}
