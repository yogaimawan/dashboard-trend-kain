import { NextResponse } from "next/server";
import { getPool } from "../../../lib/db";

// POST /api/ingest — dipakai cron report harian untuk menyimpan laporan baru.
// Header: x-ingest-secret: <INGEST_SECRET>
// Body JSON mengikuti bentuk upsertdailyreport lama:
// { reportDate, periodLabel, sampleMain, sampleRaya, driverTitle, driverNote, limitations,
//   fabrics: [{rank, fabricName, mentions, totalSample, status, variants, notes}],
//   platforms: [{platform, topItems, highlights, characterNote}],
//   geos: [{city, mentions, notes}],
//   geoFabrics: [{city, postsMentioning, isThin, fabrics: [{fabricName, mentions}]}],
//   fabricPlatforms: [{fabricName, instagram, threads, facebook}] }
export async function POST(req) {
  const secret = process.env.INGEST_SECRET;
  if (!secret || req.headers.get("x-ingest-secret") !== secret) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }
  const body = await req.json();
  if (!body.reportDate) {
    return NextResponse.json({ ok: false, error: "reportDate wajib" }, { status: 400 });
  }
  const pool = getPool();
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    await conn.execute("DELETE FROM reports WHERE report_date = ?", [body.reportDate]);
    const [res] = await conn.execute(
      "INSERT INTO reports (report_date, period_label, sample_main, sample_raya, driver_title, driver_note, limitations) VALUES (?,?,?,?,?,?,?)",
      [body.reportDate, body.periodLabel ?? null, body.sampleMain ?? null, body.sampleRaya ?? null,
       body.driverTitle ?? null, body.driverNote ?? null, body.limitations ?? null]
    );
    const rid = res.insertId;
    for (const f of body.fabrics || []) {
      await conn.execute(
        "INSERT INTO fabrics (report_id, rank_no, fabric_name, mentions, total_sample, status, variants, notes) VALUES (?,?,?,?,?,?,?,?)",
        [rid, f.rank, f.fabricName, f.mentions ?? null, f.totalSample ?? null, f.status ?? null, f.variants ?? null, f.notes ?? null]
      );
    }
    for (const p of body.platforms || []) {
      await conn.execute(
        "INSERT INTO platforms (report_id, platform, top_items, highlights, character_note) VALUES (?,?,?,?,?)",
        [rid, p.platform, p.topItems ?? null, p.highlights ?? null, p.characterNote ?? null]
      );
    }
    for (const g of body.geos || []) {
      await conn.execute(
        "INSERT INTO geos (report_id, city, mentions, notes) VALUES (?,?,?,?)",
        [rid, g.city, g.mentions ?? null, g.notes ?? null]
      );
    }
    for (const gf of body.geoFabrics || []) {
      for (const f of gf.fabrics || []) {
        await conn.execute(
          "INSERT INTO geo_fabrics (report_id, city, posts_mentioning, is_thin, fabric_name, mentions) VALUES (?,?,?,?,?,?)",
          [rid, gf.city, gf.postsMentioning ?? null, gf.isThin ? 1 : 0, f.fabricName, f.mentions ?? null]
        );
      }
    }
    for (const fp of body.fabricPlatforms || []) {
      await conn.execute(
        "INSERT INTO fabric_platforms (report_id, fabric_name, instagram, threads, facebook) VALUES (?,?,?,?,?)",
        [rid, fp.fabricName, fp.instagram ?? null, fp.threads ?? null, fp.facebook ?? null]
      );
    }
    await conn.commit();
    return NextResponse.json({ ok: true, reportId: rid, reportDate: body.reportDate });
  } catch (e) {
    await conn.rollback();
    return NextResponse.json({ ok: false, error: String(e.message || e) }, { status: 500 });
  } finally {
    conn.release();
  }
}
