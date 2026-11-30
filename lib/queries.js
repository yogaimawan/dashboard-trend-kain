import { getPool } from "./db";

export async function listReports() {
  const pool = getPool();
  const [rows] = await pool.query(
    "SELECT id, report_date AS reportDate, period_label AS periodLabel, sample_main AS sampleMain, sample_raya AS sampleRaya FROM reports ORDER BY report_date DESC"
  );
  return rows.map((r) => ({
    ...r,
    reportDate: r.reportDate ? new Date(r.reportDate).toISOString().slice(0, 10) : null,
  }));
}

export async function getReport(reportId) {
  const pool = getPool();
  let id = reportId;
  if (!id) {
    const [latest] = await pool.query("SELECT id FROM reports ORDER BY report_date DESC LIMIT 1");
    if (!latest.length) return null;
    id = latest[0].id;
  }
  const [reports] = await pool.query("SELECT * FROM reports WHERE id = ?", [id]);
  if (!reports.length) return null;
  const report = reports[0];
  report.reportDate = report.report_date ? new Date(report.report_date).toISOString().slice(0, 10) : null;

  const [fabrics] = await pool.query(
    "SELECT rank_no AS rankNo, fabric_name AS fabricName, mentions, total_sample AS totalSample, status, variants, notes FROM fabrics WHERE report_id = ? ORDER BY rank_no ASC",
    [id]
  );
  const [platforms] = await pool.query(
    "SELECT platform, top_items AS topItems, highlights, character_note AS characterNote FROM platforms WHERE report_id = ?",
    [id]
  );
  const [geos] = await pool.query(
    "SELECT city, mentions, notes FROM geos WHERE report_id = ? ORDER BY mentions DESC",
    [id]
  );
  const [geoFabricRows] = await pool.query(
    "SELECT city, posts_mentioning AS postsMentioning, is_thin AS isThin, fabric_name AS fabricName, mentions FROM geo_fabrics WHERE report_id = ? ORDER BY posts_mentioning DESC, mentions DESC",
    [id]
  );
  const geoMap = new Map();
  for (const row of geoFabricRows) {
    if (!geoMap.has(row.city)) {
      geoMap.set(row.city, { city: row.city, postsMentioning: row.postsMentioning, isThin: !!row.isThin, fabrics: [] });
    }
    geoMap.get(row.city).fabrics.push({ fabricName: row.fabricName, mentions: row.mentions });
  }
  const [fabricPlatforms] = await pool.query(
    "SELECT fabric_name AS fabricName, instagram, threads, facebook FROM fabric_platforms WHERE report_id = ?",
    [id]
  );
  return {
    report: {
      id: report.id,
      reportDate: report.reportDate,
      periodLabel: report.period_label,
      sampleMain: report.sample_main,
      sampleRaya: report.sample_raya,
      driverTitle: report.driver_title,
      driverNote: report.driver_note,
      limitations: report.limitations,
    },
    fabrics,
    platforms,
    geos,
    geoFabrics: [...geoMap.values()],
    fabricPlatforms,
  };
}
