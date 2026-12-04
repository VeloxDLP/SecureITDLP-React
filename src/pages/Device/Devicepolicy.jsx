import { useState, useEffect } from "react";

/* ================= STYLES (inside JSX) ================= */
const CSS = `
.dash{--bg:#050816;--card:#070c1f;--bd:#161d36;--tx:#f2f4fa;--mu:#8b93ad;--b:#6c7cf5;--g:#22c55e;--grid:#161d36;--tip:#0e1430;--h3:#dfe3f3;--td:#c9cee0;--b3:#3a3f7a;--gr:#4b5563;--gr2:#374151;--hov:rgba(108,124,245,.06);
background:var(--bg);color:var(--tx);font-family:Poppins,system-ui,sans-serif;padding:16px;
display:grid;gap:14px;box-sizing:border-box;
grid-template-columns:repeat(24,1fr);grid-template-rows:230px 250px}
.dash>.mini{grid-column:span 7}.dash>.c8{grid-column:span 8}.dash>.c9{grid-column:span 9}
.dash>.c12{grid-column:span 12}.dash>.c6{grid-column:span 6}
.dash *{box-sizing:border-box}
.card{background:var(--card);border:1px solid var(--bd);border-radius:12px;padding:14px 16px;min-width:0;min-height:0;display:flex;flex-direction:column}
.dash.light{--bg:transparent;--card:#ffffff;--bd:#e3e7f2;--tx:#0f172a;--mu:#64748b;--grid:#e8ecf5;--tip:#ffffff;--h3:#1e293b;--td:#334155;--b3:#c7ccf5;--gr:#94a3b8;--gr2:#cbd5e1;--hov:rgba(108,124,245,.08)}
.dash.light .card{box-shadow:0 1px 3px rgba(15,23,42,.06)}
.dash.light .card.active{box-shadow:0 0 0 1px var(--b) inset}
.dash.light .ico{background:rgba(108,124,245,.12)}
.card.active{border-color:var(--b);box-shadow:0 0 0 1px var(--b) inset}
.card h3{margin:0 0 6px;font-size:13px;font-weight:600;color:var(--h3)}
.head{display:flex;align-items:baseline;gap:8px}
.big{font-size:24px;font-weight:600;line-height:1.2}
.up{font-size:11px;color:var(--g)}
.chart{flex:1;min-height:0;margin-top:6px}
.chart svg{width:100%;height:100%;display:block}
.chart svg text{fill:var(--mu);font-size:10px;font-family:inherit}

/* 2x2 mini block */
.mini{display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;gap:14px}
.mini .card{padding:10px 12px;justify-content:center;position:relative}
.lbl{font-size:11px;color:var(--mu)}
.num{font-size:24px;font-weight:600;line-height:1.2}
.sub{font-size:9px;color:var(--mu)}.sub b{color:var(--g);font-weight:500}
.ico{position:absolute;top:10px;right:10px;width:24px;height:24px;border-radius:7px;background:rgba(108,124,245,.18);color:var(--b);display:grid;place-items:center;font-size:12px}
.row{display:flex;justify-content:space-between;font-size:10px;color:var(--mu);margin-top:4px}
.row b{color:var(--tx)}

.leg{display:flex;flex-wrap:wrap;justify-content:center;gap:4px 14px;font-size:10px;color:var(--mu);margin-top:4px}
.leg i{display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:5px}

.table-card{padding:0;overflow:hidden}
.t-head{display:flex;justify-content:space-between;align-items:center;padding:14px 16px;border-bottom:1px solid var(--bd)}
.t-head h3{margin:0;font-size:14px}
.search{display:flex;align-items:center;gap:8px;border:1px solid var(--bd);border-radius:8px;padding:7px 12px;color:var(--mu);width:210px}
.search input{background:transparent;border:0;outline:0;color:var(--tx);font:inherit;font-size:12px;width:100%}
.t-wrap{flex:1;min-height:0;overflow:auto}
.dash table{width:100%;border-collapse:collapse;font-size:10px}
.dash th{position:sticky;top:0;background:var(--card);text-align:left;color:var(--mu);font-weight:600;font-size:9px;letter-spacing:.04em;padding:10px 16px;border-bottom:1px solid var(--bd)}
.dash td{padding:9px 16px;border-bottom:1px solid var(--bd);color:var(--td);font-weight:500}
.dash td.ip{color:#4d7cff}
.dash td.ev{color:#b49a7a;max-width:90px}
.dash td.fl,.dash td.ts{color:var(--mu)}
.dash td.empty{text-align:center;color:var(--mu);padding:24px}
.dash tbody tr:hover{background:var(--hov)}

.bar{cursor:pointer;transition:opacity .15s}
.bar:hover{opacity:.8}

@media(max-width:1000px){.dash>*{grid-column:1/-1!important}.dash{grid-template-columns:1fr;grid-template-rows:auto}.mini{min-height:230px}.card{min-height:250px}}
`;

/* ================= DATA (replace with your API) ================= */
const DATA = {
  mini: { totalDevices: 27, active: 27, inactive: 27, web: 160, network: 110, peripheral: 60 },
  policy: {
    total: "5.42K", change: "2.6%",
    labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    series: [[40,25,10],[18,25,8],[55,35,15],[28,30,12],[45,25,10],[38,28,9],[50,30,12]],
  },
  channel: {
    total: "7,466",
    items: [["Email",28],["Network",10],["Printer",20],["Clipboard",16],["Drive",8],["Peripherals",10]],
  },
  upload: { total: "4.38K", rows: [["FTP",[.38,.25,.12]],["Network",[.7,.2,.1]],["Web Browser",[.45,.18,.15]]] },
  periph: {
    total: "4.38K",
    labels: ["10","20","30","10","20","30","10","20"],
    series: [[30,25],[45,45],[28,35],[50,40],[35,40],[55,55],[30,35],[48,40]],
  },
};

const INCIDENTS = [
  { ip:"192.168.0.41", user:"VELOX", type:"NETWORK UPLOAD", file:"C:\\Users\\VELOX\\Documents\\NETWORK DLP POLICY.docx", time:"11/23/2026, 5:45:17 PM" },
  { ip:"192.168.0.41", user:"VELOX", type:"NETWORK UPLOAD", file:"C:\\Users\\VELOX\\Documents\\SecureIT DLP-USP.docx", time:"11/23/2026, 5:44:17 PM" },
  { ip:"192.168.0.41", user:"VELOX", type:"WEB UPLOAD", file:"C:\\Users\\VELOX\\Documents\\UEBA.pdf", time:"11/23/2026, 4:13:29 PM" },
  { ip:"192.168.0.41", user:"VELOX", type:"WEB UPLOAD", file:"C:\\Users\\VELOX\\Documents\\SecureIT DLP-USP.docx", time:"11/23/2026, 4:10:33 PM" },
  { ip:"192.168.0.41", user:"VELOX", type:"WEB UPLOAD", file:"C:\\Users\\VELOX\\Documents\\SecureIT DLP-USP.docx", time:"11/23/2026, 4:05:09 PM" },
];

const C = { b:"#6c7cf5", b2:"#3b4fe0", b3:"var(--b3)", lb:"#7ab8e8", g:"#22c55e", p:"#a78bfa", pk:"#e879f9", o:"#f59e0b", y:"#facc15", gr:"var(--gr)", gr2:"var(--gr2)" };
const CH_COLORS = [C.b, C.p, C.pk, C.o, C.y, C.lb];

/* ================= SMALL PARTS ================= */
const Head = ({ value, change = "2.6%" }) => (
  <div className="head"><span className="big">{value}</span><span className="up">▲ {change}</span></div>
);

const Mini = ({ label, value }) => (
  <div className="card">
    <span className="ico">◉</span>
    <div className="lbl">{label}</div>
    <div className="num">{value}</div>
    <div className="sub"><b>▲ 2.86%</b> since last week</div>
  </div>
);

const Lines = ({ W, H, top, bottom, n = 4 }) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const y = top + (H - bottom - top) * i / n;
    return <line key={i} x1="0" x2={W} y1={y} y2={y} style={{ stroke: "var(--grid)" }} />;
  });

/* ================= CHARTS ================= */
function StackedBars({ labels, series, colors, bw = 14 }) {
  const [hover, setHover] = useState(null);
  const W = 360, H = 150, top = 8, bottom = 20, ph = H - top - bottom, step = W / labels.length;
  const max = Math.max(...series.map(s => s.reduce((a, b) => a + b, 0)));
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
      <Lines W={W} H={H} top={top} bottom={bottom} />
      {series.map((s, i) => {
        const x = step * i + step / 2 - bw / 2; let y = H - bottom;
        return (
          <g key={i} className="bar" onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
            {s.map((v, k) => { const h = v / max * ph; y -= h;
              return <rect key={k} x={x} y={y} width={bw} height={h} rx="3" style={{ fill: colors[k] }} />; })}
            <text x={x + bw / 2} y={H - 5} textAnchor="middle">{labels[i]}</text>
            {hover === i && (
              <g>
                <rect x={Math.min(x - 14, W - 60)} y={Math.max(y - 26, 0)} width="56" height="18" rx="4" fill="#0e1430" style={{ stroke: "var(--grid)" }} />
                <text x={Math.min(x - 14, W - 60) + 28} y={Math.max(y - 26, 0) + 12} textAnchor="middle" style={{ fill: "var(--tx)" }}>
                  {s.reduce((a, b) => a + b, 0)}
                </text>
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
}

function Gauge({ items, total }) {
  const sum = items.reduce((a, [, v]) => a + v, 0);
  const cx = 150, cy = 125, r = 100, gap = 2.5;
  const pt = a => [cx + r * Math.cos(a * Math.PI / 180), cy + r * Math.sin(a * Math.PI / 180)];
  let a = 180;
  return (
    <svg viewBox="0 0 300 140">
      {items.map(([n, v], i) => {
        const sw = v / sum * 180, [x1, y1] = pt(a + gap), [x2, y2] = pt(a + sw - gap); a += sw;
        return <path key={n} d={`M${x1} ${y1} A${r} ${r} 0 0 1 ${x2} ${y2}`} style={{ stroke: CH_COLORS[i] }} strokeWidth="16" fill="none" strokeLinecap="round" />;
      })}
      <text x={cx} y={cy - 16} textAnchor="middle" style={{ fontSize: 28, fontWeight: 600, fill: "var(--tx)" }}>{total}</text>
      <text x={cx} y={cy + 2} textAnchor="middle">Total Channels</text>
    </svg>
  );
}

function FileUpload({ rows }) {
  const W = 360, H = 150, pl = 78, pw = W - pl - 12;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
      {rows.map(([n, v], i) => {
        const y = 24 + i * 36; let x = pl;
        return (
          <g key={n}>
            <text x="0" y={y + 4}>{n}</text>
            {[C.lb, C.b, C.b2].map((c, k) => { const w = v[k] * pw * 1.1;
              const el = <rect key={k} x={x} y={y - 3} width={w} height="8" rx="4" style={{ fill: c }} />; x += w; return el; })}
          </g>
        );
      })}
      {["0","10K","20K","30K"].map((t, i) => <text key={t} x={pl + pw * i / 3} y={H - 6} textAnchor="middle">{t}</text>)}
    </svg>
  );
}

/* ================= LATEST INCIDENTS TABLE ================= */
function LatestIncidents({ rows }) {
  const [q, setQ] = useState("");
  const list = rows.filter(r => Object.values(r).join(" ").toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="card table-card c12">
      <div className="t-head">
        <h3>Latest Incidents</h3>
        <label className="search">
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search..." />
        </label>
      </div>
      <div className="t-wrap">
        <table>
          <thead>
            <tr><th>IPADDRESS</th><th>USER</th><th>EVENT TYPE</th><th>FILE DETAILS</th><th>TIMESTAMP</th></tr>
          </thead>
          <tbody>
            {list.map((r, i) => (
              <tr key={i}>
                <td className="ip">{r.ip}</td>
                <td>{r.user}</td>
                <td className="ev">{r.type}</td>
                <td className="fl">{r.file}</td>
                <td className="ts">{r.time}</td>
              </tr>
            ))}
            {!list.length && <tr><td colSpan="5" className="empty">No incidents found</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ================= THEME (auto-detects your app's light/dark) ================= */
function detectTheme() {
  const els = [document.documentElement, document.body];
  for (const el of els) {
    const t = (el.getAttribute("data-theme") || el.getAttribute("data-bs-theme") || el.getAttribute("data-mode") || "").toLowerCase();
    if (t.includes("light")) return "light";
    if (t.includes("dark")) return "dark";
    const c = el.className && el.className.toString ? el.className.toString().toLowerCase() : "";
    if (/\blight\b/.test(c)) return "light";
    if (/\bdark\b/.test(c)) return "dark";
  }
  const sv = localStorage.getItem("theme") || localStorage.getItem("mode");
  if (sv === "light" || sv === "dark") return sv;
  return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
}
function useTheme(forced) {
  const [t, setT] = useState(() => forced || detectTheme());
  useEffect(() => {
    if (forced) { setT(forced); return; }
    const upd = () => setT(detectTheme());
    const mo = new MutationObserver(upd);
    [document.documentElement, document.body].forEach(el => mo.observe(el, { attributes: true }));
    window.addEventListener("storage", upd);
    return () => { mo.disconnect(); window.removeEventListener("storage", upd); };
  }, [forced]);
  return t;
}

/* ================= PAGE ================= */
export default function Dashboard({ theme }) {
  const d = DATA;
  const mode = useTheme(theme); // pass theme="light" | "dark" to force it
  return (
    <div className={`dash ${mode}`}>
      <style>{CSS}</style>
      {/* ---------- ROW 1 ---------- */}
      <div className="mini">
        <div className="card">
          <div className="lbl">Total Devices</div>
          <div className="row"><span>Total</span><b>{d.mini.totalDevices}</b></div>
          <div className="row"><span>In active Devices</span><b>{d.mini.inactive}</b></div>
          <div className="row"><span>Active Devices</span><b>{d.mini.active}</b></div>
        </div>
        <Mini label="Web Incident" value={d.mini.web} />
        <Mini label="Network Incident" value={d.mini.network} />
        <Mini label="Peripheral Incident" value={d.mini.peripheral} />
      </div>

      <div className="card active c8">
        <h3>Total Applied Policy</h3>
        <Head value={d.policy.total} change={d.policy.change} />
        <div className="chart"><StackedBars labels={d.policy.labels} series={d.policy.series} colors={[C.g, C.lb, C.b]} /></div>
      </div>

      <div className="card c9">
        <h3>Incident by Channel</h3>
        <div className="chart"><Gauge items={d.channel.items} total={d.channel.total} /></div>
        <div className="leg">
          {d.channel.items.map(([n], i) => <span key={n}><i style={{ background: CH_COLORS[i] }} />{n}</span>)}
        </div>
      </div>

      {/* ---------- ROW 2 ---------- */}
      <LatestIncidents rows={INCIDENTS} />

      <div className="card c6">
        <h3>File Upload</h3>
        <Head value={d.upload.total} />
        <div className="chart"><FileUpload rows={d.upload.rows} /></div>
      </div>

      <div className="card c6">
        <h3>Peripheral Activity</h3>
        <Head value={d.periph.total} />
        <div className="chart"><StackedBars labels={d.periph.labels} series={d.periph.series} colors={[C.b, C.b3]} /></div>
      </div>
    </div>
  );
}