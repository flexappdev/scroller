import { NextRequest, NextResponse } from "next/server";
import { getMediaiTotals } from "@/lib/mediai";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const totals = await getMediaiTotals(request.nextUrl.searchParams.get("provider"));
    return NextResponse.json(totals, { headers: { "Cache-Control": "public, s-maxage=600, stale-while-revalidate=3600" } });
  } catch (error) {
    console.error("[mediai] totals failed", error);
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  }
}
