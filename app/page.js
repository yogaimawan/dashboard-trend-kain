import { listReports, getReport } from "../lib/queries";
import { ReportPicker, RegionExplorer } from "./components";

export const dynamic = "force-dynamic";

const STATUS_LABEL = { hot: "Lagi panas", warm: "Hangat", watch: "Dipantau", quiet: "Sepi" };

function verdict(fp) {
  if (!fp || (fp.instagram == null && fp.threads == null && fp.facebook == null)) {
    return { label: "Belum ada data per platform", cls: "thin" };
  }
  const vals = [
    ["Instagram", fp.instagram || 0],
    ["Threads", fp.threads || 0],
    ["Facebook", fp.facebook || 0],
  ].sort((a, b) => b[1] - a[1]);
  const total = vals.reduce((s, v) => s + v[1], 0);
  if (total <= 2) return { label: "Data tipis", cls: "thin" };
  if (vals[0][1] - vals[1][1] <= 2) return { label: `Seimbang — cenderung ${vals[0][0]}`, cls: "watch" };
  return { label: `Paling rame di ${vals[0][0]}`, cls: "hot" };
}

function PlatformBars({ fp }) {
  if (!fp || (fp.instagram == null && fp.threads == null && fp.facebook == null)) {
    return <p className="empty" style={{ fontSize: 13 }}>Belum ada data per platform untuk kain ini.</p>;
  }
  const max = Math.max(fp.instagram || 0, fp.threads || 0, fp.facebook || 0, 1);
  const rows = [
    ["Instagram", fp.instagram, "ig"],
    ["Threads", fp.threads, "th"],
    ["Facebook", fp.facebook, "fb"],
  ];
  return (
    <div>
      {rows.map(([label, val, cls]) => (
        <div className="pf-row" key={cls}>
          <span>{label}</span>
          <span className="pf-track">
            <span className={`pf-fill ${cls}`} style={{ display: "block", width: `${((val || 0) / max) * 100}%` }} />
          </span>
          <span style={{ textAlign: "right" }}>{val == null ? "–" : val}</span>
        </div>
      ))}
    </div>
  );
}

export default async function Home({ searchParams }) {
  const params = await searchParams;
  let reports = [];
  let data = null;
  let error = null;
  try {
    reports = await listReports();
    data = await getReport(params?.report ? Number(params.report) : undefined);
  } catch (e) {
    error = e.message;
  }

  if (error) {
    return (
      <main>
        <header className="hero"><h1>Dashboard Tren Kain</h1></header>
        <div className="card"><p>Database belum bisa dijangkau: {error}</p></div>
      </main>
    );
  }
  if (!data) {
    return (
      <main>
        <header className="hero"><h1>Dashboard Tren Kain</h1></header>
        <div className="card"><p className="empty">Belum ada laporan di database.</p></div>
      </main>
    );
  }

  const { report, fabrics, platforms, geos, geoFabrics, fabricPlatforms } = data;
  const fpByName = new Map(fabricPlatforms.map((fp) => [fp.fabricName, fp]));
  const maxMentions = Math.max(...fabrics.map((f) => f.mentions || 0), 1);
  const matrixRows = [...fabricPlatforms].sort((a, b) => {
    const ta = (a.instagram || 0) + (a.threads || 0) + (a.facebook || 0);
    const tb = (b.instagram || 0) + (b.threads || 0) + (b.facebook || 0);
    return tb - ta;
  });

  return (
    <main>
      <header className="hero">
        <h1>Dashboard Tren Kain</h1>
        <p>Kain yang lagi ramai dibahas di Instagram, Threads, dan Facebook — dari pencarian publik, diperbarui harian untuk supplierkain.com.</p>
      </header>
      <div className="meta">
        <span>Laporan: <strong>{report.reportDate}</strong></span>
        <span>{report.periodLabel}</span>
        <span>Sampel utama: {report.sampleMain} postingan{report.sampleRaya ? ` · Sampel Raya: ${report.sampleRaya}` : ""}</span>
        {reports.length > 1 && <ReportPicker reports={reports} currentId={report.id} />}
      </div>

      <section>
        <h2>Peringkat kain paling ramai</h2>
        <p className="sub">Jumlah penyebutan di sampel postingan publik. Angka adalah sinyal promosi seller, bukan data penjualan.</p>
        <div className="card">
          {fabrics.map((f) => (
            <div className="rank-row" key={f.rankNo}>
              <div className="rank-no">{f.rankNo}</div>
              <div>
                <div className="rank-name">{f.fabricName}</div>
                <div className="bar-track">
                  <div className="bar-fill" style={{ width: `${((f.mentions || 0) / maxMentions) * 100}%` }} />
                </div>
              </div>
              <div className="rank-num">
                {f.mentions == null ? "–" : f.mentions}
                {f.totalSample ? <small> / {f.totalSample}</small> : null}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2>Detail per kain — paling rame di platform mana</h2>
        <p className="sub">Setiap kartu menunjukkan sebaran penyebutan per platform (sampel 50 postingan per platform).</p>
        <div className="grid cols2">
          {fabrics.map((f) => {
            const fp = fpByName.get(f.fabricName);
            const v = verdict(fp);
            return (
              <div className="card fabric-card" key={f.rankNo}>
                <span className={`badge ${f.status || "quiet"}`}>{STATUS_LABEL[f.status] || f.status || ""}</span>
                <h3>#{f.rankNo} {f.fabricName}</h3>
                <p className="variants">{f.variants}</p>
                <p className="notes">{f.notes}</p>
                <PlatformBars fp={fp} />
                <div className="verdict"><span className={`badge ${v.cls}`}>{v.label}</span></div>
              </div>
            );
          })}
        </div>
      </section>

      <section>
        <h2>Matriks: kain ini paling rame di mana?</h2>
        <p className="sub">Diurutkan dari total penyebutan per platform terbesar.</p>
        <div className="card scroll-x">
          <table className="matrix">
            <thead>
              <tr><th>Kain</th><th className="num">Instagram</th><th className="num">Threads</th><th className="num">Facebook</th><th>Kesimpulan</th></tr>
            </thead>
            <tbody>
              {matrixRows.map((fp) => (
                <tr key={fp.fabricName}>
                  <td>{fp.fabricName}</td>
                  <td className="num">{fp.instagram == null ? "–" : fp.instagram}</td>
                  <td className="num">{fp.threads == null ? "–" : fp.threads}</td>
                  <td className="num">{fp.facebook == null ? "–" : fp.facebook}</td>
                  <td>{verdict(fp).label}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2>Per platform</h2>
        <div className="grid cols3">
          {platforms.map((p) => (
            <div className="card platform-card" key={p.platform}>
              <h3>{p.platform}</h3>
              <p className="char">{p.characterNote}</p>
              <div className="chips">
                {(p.topItems || "").split(";").filter(Boolean).map((item, i) => {
                  const [name, val] = item.split("|");
                  return <span className="chip" key={i}>{name.trim()}{val ? ` · ${val.trim()}` : ""}</span>;
                })}
              </div>
              <p className="hl">{p.highlights}</p>
            </div>
          ))}
        </div>
      </section>

      {report.driverTitle && (
        <section>
          <div className="card driver">
            <h3>Pendorong tren: {report.driverTitle}</h3>
            <p>{report.driverNote}</p>
          </div>
        </section>
      )}

      <section>
        <h2>Geografi — pusat aktivitas seller</h2>
        <p className="sub">Kota yang disebut di teks/bio postingan. Ini lokasi seller / pusat aktivitas, <strong>bukan</strong> lokasi buyer yang mencari.</p>
        <div className="card">
          {geos.map((g) => (
            <div className="geo-row" key={g.city}>
              <strong>{g.city}</strong>
              <span className="rank-num">{g.mentions}<small> sebutan</small></span>
              <span className="notes">{g.notes}</span>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2>Pecah per daerah</h2>
        <p className="sub">Kain yang ikut disebut di postingan yang menyebut daerah itu secara eksplisit (cross-tab dari sampel utama). Daerah dengan sedikit postingan ditandai data tipis.</p>
        <RegionExplorer geoFabrics={geoFabrics} />
      </section>

      {report.limitations && <p className="limitations"><strong>Catatan metode:</strong> {report.limitations}</p>}
      <footer>Dashboard Tren Kain · supplierkain.com · Data: pencarian publik Instagram, Threads, Facebook · Diperbarui harian</footer>
    </main>
  );
}
