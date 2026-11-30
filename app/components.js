"use client";

import { useState } from "react";

export function ReportPicker({ reports, currentId }) {
  return (
    <select
      value={currentId}
      onChange={(e) => {
        const id = e.target.value;
        window.location.href = id === String(reports[0].id) ? "/" : `/?report=${id}`;
      }}
      aria-label="Pilih laporan"
    >
      {reports.map((r) => (
        <option key={r.id} value={r.id}>
          {r.reportDate} — {r.periodLabel}
        </option>
      ))}
    </select>
  );
}

export function RegionExplorer({ geoFabrics }) {
  const [active, setActive] = useState(geoFabrics[0]?.city);
  const region = geoFabrics.find((g) => g.city === active) || geoFabrics[0];
  if (!region) return <p className="empty">Belum ada data per daerah.</p>;
  const max = Math.max(...region.fabrics.map((f) => f.mentions || 0), 1);
  return (
    <div>
      <div className="region-btns">
        {geoFabrics.map((g) => (
          <button
            key={g.city}
            className={"region-btn" + (g.city === region.city ? " active" : "")}
            onClick={() => setActive(g.city)}
          >
            {g.city}
            {g.isThin ? " · data tipis" : ""}
          </button>
        ))}
      </div>
      <div className="card">
        <strong>{region.city}</strong>{" "}
        <span style={{ color: "var(--muted)", fontSize: 13 }}>
          — disebut di {region.postsMentioning} postingan
          {region.isThin ? " (data tipis, jangan dijadikan satu-satunya dasar keputusan)" : ""}
        </span>
        <div style={{ marginTop: 10 }}>
          {region.fabrics.map((f) => (
            <div className="rank-row" key={f.fabricName} style={{ gridTemplateColumns: "1fr auto" }}>
              <div>
                <div className="rank-name" style={{ fontWeight: 500 }}>{f.fabricName}</div>
                <div className="bar-track">
                  <div className="bar-fill" style={{ width: `${((f.mentions || 0) / max) * 100}%` }} />
                </div>
              </div>
              <div className="rank-num">{f.mentions}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
