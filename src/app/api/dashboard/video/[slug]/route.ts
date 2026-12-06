import { promises as fs } from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import { VIDEO_DIR } from "@/lib/dashboard-data";
import { dashboardEnabled } from "@/lib/dashboard-view";

export const dynamic = "force-dynamic";

// Serves one ScrollAI render from mm4's disk for the dashboard's Movie view.
export async function GET(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!dashboardEnabled() || !/^[a-z0-9-]+$/.test(slug)) return NextResponse.json({ error: "not found" }, { status: 404 });
  const file = path.join(VIDEO_DIR, `${slug}.mp4`);
  let size: number;
  try { size = (await fs.stat(file)).size; } catch { return NextResponse.json({ error: "not found" }, { status: 404 }); }
  const m = /bytes=(\d*)-(\d*)/.exec(req.headers.get("range") ?? "");
  const start = m && m[1] ? Number(m[1]) : 0;
  const end = m && m[2] ? Math.min(Number(m[2]), size - 1) : size - 1;
  const fh = await fs.open(file, "r");
  const buf = Buffer.alloc(end - start + 1);
  await fh.read(buf, 0, buf.length, start);
  await fh.close();
  return new NextResponse(buf, {
    status: m ? 206 : 200,
    headers: { "Content-Type": "video/mp4", "Accept-Ranges": "bytes", "Content-Length": String(buf.length), ...(m ? { "Content-Range": `bytes ${start}-${end}/${size}` } : {}), "Cache-Control": "private, max-age=3600" },
  });
}
