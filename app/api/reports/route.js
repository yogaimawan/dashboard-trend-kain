import { NextResponse } from "next/server";
import { listReports, getReport } from "../../../lib/queries";

export const dynamic = "force-dynamic";

// GET /api/reports — daftar semua laporan.
// GET /api/reports?latest=1 — laporan terbaru lengkap (dipakai cron harian sebagai pembanding).
// GET /api/reports?id=<id> — satu laporan lengkap.
export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    if (searchParams.has("latest") || searchParams.has("id")) {
      const data = await getReport(searchParams.has("id") ? Number(searchParams.get("id")) : undefined);
      if (!data) return NextResponse.json({ ok: false, error: "tidak ada laporan" }, { status: 404 });
      return NextResponse.json({ ok: true, ...data });
    }
    const reports = await listReports();
    return NextResponse.json({ ok: true, reports });
  } catch (e) {
    return NextResponse.json({ ok: false, error: String(e.message || e) }, { status: 500 });
  }
}
