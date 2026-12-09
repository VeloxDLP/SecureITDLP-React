
import React, { useState, useEffect, useMemo } from "react";
import { Search, X, ChevronLeft, ChevronRight } from "lucide-react";
import { dashboardService } from "../../services/dashboardService";

/* ================= STYLES ================= */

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
.mini{display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;gap:14px}
.mini .card{padding:10px 12px;justify-content:center;position:relative}
.lbl{font-size:11px;color:var(--mu)}
.num{font-size:24px;font-weight:600;line-height:1.2}
.sub{font-size:9px;color:var(--mu)}.sub b{color:var(--g);font-weight:500}
.ico{position:absolute;top:10px;right:10px;width:24px;height:24px;border-radius:7px;background:rgba(108,124,245,.18);color:var(--b);display:grid;place-items:center;font-size:12px}
.row{display:flex;justify-content:space-between;font-size:10px;color:var(--mu);margin-top:4px}
.row b{color:var(--tx)}
.device-click{cursor:pointer;padding:5px 3px;border-radius:5px}
.device-click:hover{background:var(--hov);color:var(--b)}
.leg{display:flex;flex-wrap:wrap;justify-content:center;gap:4px 14px;font-size:10px;color:var(--mu);margin-top:4px}
.leg i{display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:5px}
.leg button{border:0;background:transparent;color:inherit;font:inherit;cursor:pointer;padding:3px 4px;border-radius:5px}
.leg button:hover{background:var(--hov);color:var(--b)}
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

/* ================= STATIC CHART DATA ================= */

const DATA = {
  policy: {
    total: "5.42K",
    change: "2.6%",
    labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    series: [
      [40, 25, 10], [18, 25, 8], [55, 35, 15],
      [28, 30, 12], [45, 25, 10], [38, 28, 9],
      [50, 30, 12]
    ]
  },
  channel: {
    total: "7,466",
    items: [
      ["Email", 28],
      ["Network", 10],
      ["Printer", 20],
      ["Clipboard", 16],
      ["Drive", 8],
      ["Peripherals", 10]
    ]
  },
  upload: {
    total: "4.38K",
    rows: [
      ["FTP", [.38, .25, .12]],
      ["Network", [.7, .2, .1]],
      ["Web Browser", [.45, .18, .15]]
    ]
  },
  periph: {
    total: "4.38K",
    labels: ["10", "20", "30", "10", "20", "30", "10", "20"],
    series: [
      [30, 25], [45, 45], [28, 35], [50, 40],
      [35, 40], [55, 55], [30, 35], [48, 40]
    ]
  }
};

const C = {
  b: "#6c7cf5",
  b2: "#3b4fe0",
  b3: "var(--b3)",
  lb: "#7ab8e8",
  g: "#22c55e",
  p: "#a78bfa",
  pk: "#e879f9",
  o: "#f59e0b",
  y: "#facc15",
  gr: "var(--gr)",
  gr2: "var(--gr2)"
};

const CH_COLORS = [C.b, C.p, C.pk, C.o, C.y, C.lb];

/* ================= SMALL PARTS ================= */

const Head = ({ value, change = "2.6%" }) => (
  <div className="head">
    <span className="big">{value}</span>
    <span className="up">▲ {change}</span>
  </div>
);

const Mini = ({ label, value, onClick }) => (
  <div
    className="card"
    onClick={onClick}
    style={onClick ? { cursor: "pointer" } : undefined}
  >
    <span className="ico">◉</span>
    <div className="lbl">{label}</div>
    <div className="num">{value}</div>
    <div className="sub"><b>▲ 2.86%</b> since last week</div>
  </div>
);

const Lines = ({ W, H, top, bottom, n = 4 }) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const y = top + (H - bottom - top) * i / n;
    return (
      <line
        key={i}
        x1="0"
        x2={W}
        y1={y}
        y2={y}
        style={{ stroke: "var(--grid)" }}
      />
    );
  });

/* ================= CHARTS ================= */

function StackedBars({ labels, series, colors, bw = 14 }) {
  const [hover, setHover] = useState(null);

  const W = 360;
  const H = 150;
  const top = 8;
  const bottom = 20;
  const ph = H - top - bottom;
  const step = W / labels.length;

  const max = Math.max(
    ...series.map(s => s.reduce((a, b) => a + b, 0))
  );

  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
      <Lines W={W} H={H} top={top} bottom={bottom} />

      {series.map((s, i) => {
        const x = step * i + step / 2 - bw / 2;
        let y = H - bottom;

        return (
          <g
            key={i}
            className="bar"
            onMouseEnter={() => setHover(i)}
            onMouseLeave={() => setHover(null)}
          >
            {s.map((v, k) => {
              const h = v / max * ph;
              y -= h;

              return (
                <rect
                  key={k}
                  x={x}
                  y={y}
                  width={bw}
                  height={h}
                  rx="3"
                  style={{ fill: colors[k] }}
                />
              );
            })}

            <text x={x + bw / 2} y={H - 5} textAnchor="middle">
              {labels[i]}
            </text>

            {hover === i && (
              <g>
                <rect
                  x={Math.min(x - 14, W - 60)}
                  y={Math.max(y - 26, 0)}
                  width="56"
                  height="18"
                  rx="4"
                  fill="#0e1430"
                  style={{ stroke: "var(--grid)" }}
                />
                <text
                  x={Math.min(x - 14, W - 60) + 28}
                  y={Math.max(y - 26, 0) + 12}
                  textAnchor="middle"
                  style={{ fill: "var(--tx)" }}
                >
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

/* ================= INCIDENT BY CHANNEL GAUGE ================= */

function Gauge({ items, total, onItemClick }) {
  const sum = items.reduce((a, [, v]) => a + v, 0);
  const cx = 150;
  const cy = 125;
  const r = 100;
  const gap = 2.5;

  const pt = a => [
    cx + r * Math.cos(a * Math.PI / 180),
    cy + r * Math.sin(a * Math.PI / 180)
  ];

  let a = 180;

  return (
    <svg viewBox="0 0 300 140">
      {items.map(([name, value], i) => {
        const sw = value / sum * 180;
        const [x1, y1] = pt(a + gap);
        const [x2, y2] = pt(a + sw - gap);
        a += sw;

        return (
          <path
            key={name}
            d={`M${x1} ${y1} A${r} ${r} 0 0 1 ${x2} ${y2}`}
            style={{
              stroke: CH_COLORS[i],
              cursor: "pointer"
            }}
            strokeWidth="16"
            fill="none"
            strokeLinecap="round"
            onClick={() => onItemClick(name)}
          >
            <title>Click to view {name} incidents</title>
          </path>
        );
      })}

      <text
        x={cx}
        y={cy - 16}
        textAnchor="middle"
        style={{
          fontSize: 28,
          fontWeight: 600,
          fill: "var(--tx)"
        }}
      >
        {total}
      </text>

      <text x={cx} y={cy + 2} textAnchor="middle">
        Total Channels
      </text>
    </svg>
  );
}

function FileUpload({ rows }) {
  const W = 360;
  const H = 150;
  const pl = 78;
  const pw = W - pl - 12;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
      {rows.map(([n, v], i) => {
        const y = 24 + i * 36;
        let x = pl;

        return (
          <g key={n}>
            <text x="0" y={y + 4}>{n}</text>
            {[C.lb, C.b, C.b2].map((c, k) => {
              const w = v[k] * pw * 1.1;
              const el = (
                <rect
                  key={k}
                  x={x}
                  y={y - 3}
                  width={w}
                  height="8"
                  rx="4"
                  style={{ fill: c }}
                />
              );
              x += w;
              return el;
            })}
          </g>
        );
      })}

      {["0", "10K", "20K", "30K"].map((t, i) => (
        <text
          key={t}
          x={pl + pw * i / 3}
          y={H - 6}
          textAnchor="middle"
        >
          {t}
        </text>
      ))}
    </svg>
  );
}

/* ================= RESPONSE HELPERS ================= */

const getResponseData = response => {
  let result = response?.data ?? response;
  if (result?.data !== undefined) result = result.data;
  return result;
};

const getCount = (obj, keys) => {
  for (const key of keys) {
    if (obj?.[key] !== undefined && obj?.[key] !== null) {
      const value = Number(obj[key]);
      if (Number.isFinite(value)) return value;
    }
  }
  return 0;
};

const getDeviceArray = response => {
  let result = response?.data ?? response;
  if (result?.data !== undefined) result = result.data;

  if (Array.isArray(result)) return result;
  if (Array.isArray(result?.content)) return result.content;
  if (Array.isArray(result?.devices)) return result.devices;
  if (Array.isArray(result?.deviceList)) return result.deviceList;

  return [];
};

const getIncidentArray = response => {
  let result = response;

  for (let i = 0; i < 4 && result && !Array.isArray(result); i += 1) {
    if (Array.isArray(result?.data)) return result.data;
    if (Array.isArray(result?.content)) return result.content;
    if (Array.isArray(result?.incidents)) return result.incidents;
    if (Array.isArray(result?.eventList)) return result.eventList;
    if (Array.isArray(result?.records)) return result.records;

    if (result?.data !== undefined) result = result.data;
    else if (result?.result !== undefined) result = result.result;
    else if (result?.response !== undefined) result = result.response;
    else break;
  }

  return Array.isArray(result) ? result : [];
};

const normalizeIncident = (item, fallbackEventType) => ({
  ip:
    item.ipAddress ??
    item.ipaddress ??
    item.deviceIp ??
    item.deviceIP ??
    "-",
  user:
    item.userName ??
    item.username ??
    item.user ??
    item.hostname ??
    item.hostName ??
    "-",
  type:
    fallbackEventType ||
    item.eventType ||
    item.event_type ||
    item.event ||
    item.type ||
    "-",
  file:
    item.fileName ??
    item.file_name ??
    item.filePath ??
    item.fileDetails ??
    item.file ??
    "-",
  time:
    item.timestamp ??
    item.createdAt ??
    item.created_at ??
    item.eventTime ??
    item.time ??
    "-"
});

const getEventType = item =>
  String(
    item?.eventType ??
    item?.event_type ??
    item?.event ??
    item?.type ??
    ""
  ).trim().toUpperCase();

const getIncidentCount = (summary, eventTypes) => {
  if (!Array.isArray(summary)) return 0;

  const acceptedTypes = eventTypes.map(type => type.toUpperCase());

  return summary.reduce((total, item) => {
    if (!acceptedTypes.includes(getEventType(item))) return total;

    return total + getCount(item, [
      "count",
      "total",
      "eventCount",
      "incidentCount",
      "totalCount",
      "totalEvents"
    ]);
  }, 0);
};

/* ================= LATEST INCIDENTS ================= */

function LatestIncidents({ rows }) {
  const [q, setQ] = useState("");

  const list = rows.filter(row =>
    Object.values(row).join(" ").toLowerCase().includes(q.toLowerCase())
  );

  return (
    <div className="card table-card c12">
      <div className="t-head">
        <h3>Latest Incidents</h3>
        <label className="search">
          <Search size={14} />
          <input
            value={q}
            onChange={e => setQ(e.target.value)}
            placeholder="Search..."
          />
        </label>
      </div>

      <div className="t-wrap">
        <table>
          <thead>
            <tr>
              <th>IPADDRESS</th>
              <th>USER</th>
              <th>EVENT TYPE</th>
              <th>FILE DETAILS</th>
              <th>TIMESTAMP</th>
            </tr>
          </thead>
          <tbody>
            {list.map((row, i) => (
              <tr key={i}>
                <td className="ip">{row.ip}</td>
                <td>{row.user}</td>
                <td className="ev">{row.type}</td>
                <td className="fl">{row.file}</td>
                <td className="ts">{row.time}</td>
              </tr>
            ))}
            {!list.length && (
              <tr>
                <td colSpan="5" className="empty">No incidents found</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ================= THEME ================= */

function detectTheme() {
  const els = [document.documentElement, document.body];

  for (const el of els) {
    const t = (
      el.getAttribute("data-theme") ||
      el.getAttribute("data-bs-theme") ||
      el.getAttribute("data-mode") ||
      ""
    ).toLowerCase();

    if (t.includes("light")) return "light";
    if (t.includes("dark")) return "dark";

    const c = el.className?.toString().toLowerCase() || "";
    if (/\blight\b/.test(c)) return "light";
    if (/\bdark\b/.test(c)) return "dark";
  }

  const storedTheme =
    localStorage.getItem("theme") ||
    localStorage.getItem("mode");

  if (storedTheme === "light" || storedTheme === "dark") {
    return storedTheme;
  }

  return window.matchMedia("(prefers-color-scheme: light)").matches
    ? "light"
    : "dark";
}

function useTheme(forced) {
  const [theme, setTheme] = useState(() => forced || detectTheme());

  useEffect(() => {
    if (forced) {
      setTheme(forced);
      return;
    }

    const update = () => setTheme(detectTheme());
    const observer = new MutationObserver(update);

    [document.documentElement, document.body].forEach(el =>
      observer.observe(el, { attributes: true })
    );

    window.addEventListener("storage", update);

    return () => {
      observer.disconnect();
      window.removeEventListener("storage", update);
    };
  }, [forced]);

  return theme;
}

/* ================= CHANNEL MAPPING ================= */

const CHANNEL_API_MAP = {
  Email: "email",
  Network: "network",
  Printer: "printer",
  Clipboard: "clipboard",
  Drive: "drive",
  Peripherals: "peripheral"
};

/* ================= CHANNEL MODAL COLUMN MAPPING ================= */

const CHANNEL_COLUMNS = {
  email: [
    ["Sender", ["sender", "from"]],
    ["Receiver", ["receiver", "to"]],
    ["Hostname", ["hostName", "hostname"]],
    ["Attachments", ["attachments", "attachment"]],
    ["Subject", ["subject"]],
    ["Date Time", ["dateTime", "timestamp", "createdAt"]]
  ],
  printer: [
    ["Branch", ["branch", "branchName"]],
    ["Hostname", ["hostName", "hostname"]],
    ["Document", ["document", "documentName", "fileName"]],
    ["Job Status", ["jobStatus", "status"]],
    ["Date", ["date", "timestamp", "createdAt"]]
  ],
  drive: [
    ["Branch", ["branchName", "branch"]],
    ["Hostname", ["hostName", "hostname"]],
    ["File Path", ["filePath", "file_path"]],
    ["File Type", ["fileType", "file_type"]],
    ["Date", ["cdate", "createdAt", "timestamp"]]
  ],
  clipboard: [
    ["Branch", ["branch", "branchName"]],
    ["Hostname", ["hostname", "hostName"]],
    ["IP Address", ["ipaddress", "ipAddress"]],
    ["Keyword", ["keyword", "keywords"]],
    ["Timestamp", ["createdAt", "timestamp"]]
  ],
  network: [
    ["Branch", ["branch", "branchName"]],
    ["Event Type", ["eventType", "event_type"]],
    ["Hostname", ["hostName", "hostname"]],
    ["File Path", ["filePath", "file_path", "fileName"]],
    ["Date", ["date", "timestamp", "createdAt"]]
  ],
  peripheral: [
    ["Branch", ["branch", "branchName"]],
    ["Username", ["username", "userName"]],
    ["Event Type", ["eventType", "event_type"]],
    ["Device", ["device", "deviceName", "deviceType"]],
    ["Timestamp", ["timestamp", "createdAt"]]
  ]
};

const getFieldValue = (row, keys) => {
  for (const key of keys) {
    if (row?.[key] !== undefined && row?.[key] !== null) {
      return row[key];
    }
  }
  return "-";
};

/* ================= ENDPOINT STATUS MODAL ================= */

function EndpointStatusModal({
  show,
  onClose,
  category,
  data = [],
  mode
}) {
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const pageSize = 10;
  const isDark = mode !== "light";

  useEffect(() => {
    if (show) {
      setSearch("");
      setCurrentPage(1);
    }
  }, [show, category]);

  const getStatus = row =>
    String(
      getFieldValue(row, [
        "agentStatus",
        "status",
        "deviceStatus",
        "endpointStatus"
      ])
    ).trim().toLowerCase();

  const filteredDevices = useMemo(() => {
    let records = Array.isArray(data) ? data : [];

    if (category === "Active Devices") {
      records = records.filter(row => {
        const status = getStatus(row);
        return ["active", "up", "online", "running"].includes(status);
      });
    } else if (category === "Inactive Devices") {
      records = records.filter(row => {
        const status = getStatus(row);
        return ["inactive", "down", "offline", "disconnected"].includes(status);
      });
    }

    const term = search.trim().toLowerCase();

    if (!term) return records;

    return records.filter(row =>
      [
        getFieldValue(row, ["branchName", "branch"]),
        getFieldValue(row, ["hostname", "hostName", "deviceName"]),
        getFieldValue(row, ["ipAddress", "ipaddress", "deviceIp"]),
        getFieldValue(row, ["userName", "username", "fixedUser"]),
        getFieldValue(row, ["agentStatus", "status", "deviceStatus"]),
        getFieldValue(row, [
          "agentCommunication",
          "lastCommunication",
          "lastCommunicated"
        ])
      ].join(" ").toLowerCase().includes(term)
    );
  }, [data, category, search]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredDevices.length / pageSize)
  );

  const safePage = Math.min(currentPage, totalPages);

  const paginatedDevices = filteredDevices.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize
  );

  const startRecord = filteredDevices.length
    ? (safePage - 1) * pageSize + 1
    : 0;

  const endRecord = Math.min(
    safePage * pageSize,
    filteredDevices.length
  );

  if (!show) return null;

  const borderColor = isDark
    ? "rgba(255,255,255,0.08)"
    : "#e2e8f0";

  const mutedColor = isDark ? "#94a3b8" : "#64748b";
  const cellColor = isDark ? "#e2e8f0" : "#334155";

  const getStatusColor = status => {
    const value = String(status).toLowerCase();

    if (["active", "up", "online", "running"].includes(value)) {
      return "#22c55e";
    }

    if (["inactive", "down", "offline", "disconnected"].includes(value)) {
      return "#ef4444";
    }

    return "#f59e0b";
  };

  return (
    <div
      className="fixed inset-0 z-[10000] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="flex h-[80vh] w-full max-w-6xl flex-col overflow-hidden rounded-xl border shadow-2xl"
        style={{
          background: isDark ? "#020617" : "#ffffff",
          borderColor,
          color: cellColor
        }}
        onClick={event => event.stopPropagation()}
      >
        <div
          className="flex shrink-0 items-center justify-between gap-3 border-b px-5 py-4"
          style={{ borderColor }}
        >
          <div>
            <h2
              className="text-[15px] font-semibold"
              style={{ color: isDark ? "#ffffff" : "#1e293b" }}
            >
              macOS -{" "}
              <span style={{ color: "#7094ff" }}>{category}</span>
            </h2>

            <p className="mt-1 text-[11px]" style={{ color: mutedColor }}>
              Total Devices: {filteredDevices.length}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative w-[220px] sm:w-[260px]">
              <Search
                size={14}
                className="absolute left-3 top-1/2 -translate-y-1/2"
                style={{ color: mutedColor }}
              />

              <input
                type="text"
                value={search}
                onChange={event => {
                  setSearch(event.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search devices..."
                className="h-9 w-full rounded-lg border pl-8 pr-3 text-[12px] outline-none"
                style={{
                  background: isDark ? "rgba(255,255,255,0.04)" : "#ffffff",
                  borderColor,
                  color: cellColor
                }}
              />
            </div>

            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg"
              style={{
                background: isDark ? "rgba(255,255,255,0.06)" : "#f1f5f9",
                color: cellColor
              }}
            >
              <X size={17} />
            </button>
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-hidden p-4">
          <div
            className="flex h-full min-h-0 flex-col overflow-hidden rounded-xl border"
            style={{ borderColor }}
          >
            <div className="min-h-0 flex-1 overflow-auto">
              <table className="w-full min-w-[900px] border-separate border-spacing-0 text-[12px]">
                <thead style={{ background: isDark ? "#111827" : "#f1f5f9" }}>
                  <tr className="text-left">
                    {[
                      "BRANCH",
                      "HOSTNAME",
                      "IP ADDRESS",
                      "USERNAME",
                      "STATUS",
                      "LAST COMMUNICATION"
                    ].map(heading => (
                      <th
                        key={heading}
                        className="sticky top-0 z-20 border-b px-4 py-3 text-[10px] font-semibold tracking-wide"
                        style={{
                          background: isDark ? "#111827" : "#f1f5f9",
                          color: mutedColor,
                          borderColor
                        }}
                      >
                        {heading}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody>
                  {paginatedDevices.length > 0 ? (
                    paginatedDevices.map((row, index) => {
                      const status = getFieldValue(row, [
                        "agentStatus",
                        "status",
                        "deviceStatus",
                        "endpointStatus"
                      ]);

                      return (
                        <tr key={row.id ?? index}>
                          <td className="border-b px-4 py-3" style={{ borderColor, color: cellColor }}>
                            {getFieldValue(row, ["branchName", "branch"])}
                          </td>

                          <td className="border-b px-4 py-3" style={{ borderColor, color: cellColor }}>
                            {getFieldValue(row, ["hostname", "hostName", "deviceName"])}
                          </td>

                          <td className="border-b px-4 py-3" style={{ borderColor, color: "#4d8cff" }}>
                            {getFieldValue(row, ["ipAddress", "ipaddress", "deviceIp", "deviceIP"])}
                          </td>

                          <td className="border-b px-4 py-3" style={{ borderColor, color: cellColor }}>
                            {getFieldValue(row, ["userName", "username", "fixedUser", "user"])}
                          </td>

                          <td className="border-b px-4 py-3" style={{ borderColor }}>
                            <span
                              className="rounded-full px-2 py-1 text-[10px] font-semibold"
                              style={{
                                color: getStatusColor(status),
                                background: `${getStatusColor(status)}18`
                              }}
                            >
                              {status}
                            </span>
                          </td>

                          <td className="border-b px-4 py-3" style={{ borderColor, color: mutedColor }}>
                            {getFieldValue(row, [
                              "agentCommunication",
                              "lastCommunication",
                              "lastCommunicated",
                              "lastCommunicationTime"
                            ])}
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={6} className="px-3 py-10 text-center" style={{ color: mutedColor }}>
                        No devices found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div
              className="flex shrink-0 flex-col gap-3 border-t px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
              style={{
                borderColor,
                background: isDark ? "rgba(255,255,255,0.02)" : "#f8fafc"
              }}
            >
              <span className="text-[12px]" style={{ color: mutedColor }}>
                Showing {startRecord}-{endRecord} of {filteredDevices.length}
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={safePage === 1}
                  onClick={() => setCurrentPage(previous => Math.max(1, previous - 1))}
                  className="inline-flex h-8 items-center gap-1 rounded-lg border px-2.5 text-[12px] disabled:opacity-50"
                  style={{ borderColor, color: cellColor }}
                >
                  <ChevronLeft size={14} />
                  Prev
                </button>

                <span className="rounded-lg px-3 py-1.5 text-[12px] font-semibold" style={{ color: cellColor }}>
                  {safePage} / {totalPages}
                </span>

                <button
                  type="button"
                  disabled={safePage === totalPages}
                  onClick={() => setCurrentPage(previous => Math.min(totalPages, previous + 1))}
                  className="inline-flex h-8 items-center gap-1 rounded-lg border px-2.5 text-[12px] disabled:opacity-50"
                  style={{ borderColor, color: cellColor }}
                >
                  Next
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ================= INCIDENT DETAILS MODAL ================= */

function IncidentDetailsModal({
  show,
  onClose,
  title,
  rows = [],
  loading,
  mode
}) {
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const pageSize = 10;
  const isDark = mode !== "light";

  useEffect(() => {
    if (show) {
      setSearch("");
      setCurrentPage(1);
    }
  }, [show, title]);

  const filteredRows = useMemo(() => {
    const term = search.trim().toLowerCase();

    if (!term) return rows;

    return rows.filter(row =>
      Object.values(row || {}).some(value =>
        String(value ?? "").toLowerCase().includes(term)
      )
    );
  }, [rows, search]);

  const totalPages = Math.max(1, Math.ceil(filteredRows.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedRows = filteredRows.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize
  );

  const startRecord = filteredRows.length
    ? (safePage - 1) * pageSize + 1
    : 0;

  const endRecord = Math.min(safePage * pageSize, filteredRows.length);

  if (!show) return null;

  const borderColor = isDark ? "rgba(255,255,255,0.08)" : "#e2e8f0";
  const mutedColor = isDark ? "#94a3b8" : "#64748b";
  const cellColor = isDark ? "#e2e8f0" : "#334155";

  return (
    <div
      className="fixed inset-0 z-[10000] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="flex h-[80vh] w-full max-w-6xl flex-col overflow-hidden rounded-xl border shadow-2xl"
        style={{
          background: isDark ? "#020617" : "#ffffff",
          borderColor,
          color: cellColor
        }}
        onClick={event => event.stopPropagation()}
      >
        <div className="flex shrink-0 items-center justify-between gap-3 border-b px-5 py-4" style={{ borderColor }}>
          <div>
            <h2 className="text-[15px] font-semibold" style={{ color: isDark ? "#ffffff" : "#1e293b" }}>
              macOS - <span style={{ color: "#7094ff" }}>{title} Incidents</span>
            </h2>

            <p className="mt-1 text-[11px]" style={{ color: mutedColor }}>
              Total Records: {loading ? "..." : filteredRows.length}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative w-[220px] sm:w-[260px]">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: mutedColor }} />

              <input
                type="text"
                value={search}
                onChange={event => {
                  setSearch(event.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search incidents..."
                className="h-9 w-full rounded-lg border pl-8 pr-3 text-[12px] outline-none"
                style={{
                  background: isDark ? "rgba(255,255,255,0.04)" : "#ffffff",
                  borderColor,
                  color: cellColor
                }}
              />
            </div>

            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg"
              style={{
                background: isDark ? "rgba(255,255,255,0.06)" : "#f1f5f9",
                color: cellColor
              }}
            >
              <X size={17} />
            </button>
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-hidden p-4">
          <div className="flex h-full min-h-0 flex-col overflow-hidden rounded-xl border" style={{ borderColor }}>
            <div className="min-h-0 flex-1 overflow-auto">
              <table className="w-full min-w-[850px] border-separate border-spacing-0 text-[12px]">
                <thead style={{ background: isDark ? "#111827" : "#f1f5f9" }}>
                  <tr className="text-left">
                    {["IP ADDRESS", "USERNAME", "EVENT TYPE", "FILE DETAILS", "TIMESTAMP"].map(heading => (
                      <th
                        key={heading}
                        className="sticky top-0 z-20 border-b px-4 py-3 text-[10px] font-semibold tracking-wide"
                        style={{
                          background: isDark ? "#111827" : "#f1f5f9",
                          color: mutedColor,
                          borderColor
                        }}
                      >
                        {heading}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={5} className="px-3 py-10 text-center" style={{ color: mutedColor }}>
                        Loading {title} incidents...
                      </td>
                    </tr>
                  ) : paginatedRows.length > 0 ? (
                    paginatedRows.map((row, index) => (
                      <tr key={index}>
                        <td className="border-b px-4 py-3" style={{ borderColor, color: "#4d8cff" }}>
                          {row.ip}
                        </td>
                        <td className="border-b px-4 py-3" style={{ borderColor, color: cellColor }}>
                          {row.user}
                        </td>
                        <td className="border-b px-4 py-3" style={{ borderColor, color: "#b49a7a" }}>
                          {row.type}
                        </td>
                        <td className="border-b px-4 py-3" style={{ borderColor, color: mutedColor }}>
                          {row.file}
                        </td>
                        <td className="border-b px-4 py-3" style={{ borderColor, color: mutedColor }}>
                          {row.time}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="px-3 py-10 text-center" style={{ color: mutedColor }}>
                        No {title} incidents found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div
              className="flex shrink-0 flex-col gap-3 border-t px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
              style={{
                borderColor,
                background: isDark ? "rgba(255,255,255,0.02)" : "#f8fafc"
              }}
            >
              <span className="text-[12px]" style={{ color: mutedColor }}>
                Showing {startRecord}-{endRecord} of {filteredRows.length}
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={safePage === 1 || loading}
                  onClick={() => setCurrentPage(previous => Math.max(1, previous - 1))}
                  className="inline-flex h-8 items-center gap-1 rounded-lg border px-2.5 text-[12px] disabled:opacity-50"
                  style={{ borderColor, color: cellColor }}
                >
                  <ChevronLeft size={14} />
                  Prev
                </button>

                <span className="rounded-lg px-3 py-1.5 text-[12px] font-semibold" style={{ color: cellColor }}>
                  {safePage} / {totalPages}
                </span>

                <button
                  type="button"
                  disabled={safePage === totalPages || loading}
                  onClick={() => setCurrentPage(previous => Math.min(totalPages, previous + 1))}
                  className="inline-flex h-8 items-center gap-1 rounded-lg border px-2.5 text-[12px] disabled:opacity-50"
                  style={{ borderColor, color: cellColor }}
                >
                  Next
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ================= INCIDENT BY CHANNEL MODAL ================= */

function IncidentByChannelModal({
  show,
  onClose,
  channel,
  osType = "macOS",
  mode
}) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const pageSize = 10;
  const isDark = mode !== "light";
  const apiChannel = CHANNEL_API_MAP[channel] || channel?.toLowerCase();
  const columns = CHANNEL_COLUMNS[apiChannel] || [];

  useEffect(() => {
    if (!show || !apiChannel) return;

    let mounted = true;

    const loadChannelData = async () => {
      setLoading(true);
      setRows([]);
      setSearch("");
      setCurrentPage(1);

      try {
        const response =
          await dashboardService.getIncidentByChannelModal(
            apiChannel,
            osType
          );

        const records = getIncidentArray(response);

        if (mounted) {
          setRows(records);
        }

        console.log(`${osType} ${apiChannel} incident records:`, records);
      } catch (error) {
        console.error(
          `Error fetching ${osType} ${apiChannel} incidents:`,
          error
        );

        if (mounted) setRows([]);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    loadChannelData();

    return () => {
      mounted = false;
    };
  }, [show, apiChannel, osType]);

  const filteredRows = useMemo(() => {
    const term = search.trim().toLowerCase();

    if (!term) return rows;

    return rows.filter(row =>
      Object.values(row || {}).some(value =>
        String(value ?? "").toLowerCase().includes(term)
      )
    );
  }, [rows, search]);

  const totalPages = Math.max(1, Math.ceil(filteredRows.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedRows = filteredRows.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize
  );

  const startRecord = filteredRows.length
    ? (safePage - 1) * pageSize + 1
    : 0;

  const endRecord = Math.min(safePage * pageSize, filteredRows.length);

  if (!show) return null;

  const borderColor = isDark ? "rgba(255,255,255,0.08)" : "#e2e8f0";
  const mutedColor = isDark ? "rgba(255,255,255,0.4)" : "#64748b";
  const cellColor = isDark ? "rgba(255,255,255,0.8)" : "#334155";

  return (
    <div
      className="fixed inset-0 z-[10001] flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="flex h-[80vh] w-full max-w-6xl flex-col overflow-hidden rounded-xl border shadow-2xl"
        style={{
          background: isDark ? "#020617" : "#fff",
          color: cellColor,
          borderColor
        }}
        onClick={event => event.stopPropagation()}
      >
        <div className="flex shrink-0 items-center justify-between gap-3 border-b px-4 py-3" style={{ borderColor }}>
          <div>
            <h2 className="text-[15px] font-semibold" style={{ color: isDark ? "#fff" : "#1e293b" }}>
              {osType} -{" "}
              <span style={{ color: "#7094ff" }}>{channel} Incidents</span>
            </h2>

            <p className="mt-1 text-[11px]" style={{ color: mutedColor }}>
              Total Records: {loading ? "..." : filteredRows.length}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative w-[220px] sm:w-[260px]">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: mutedColor }} />

              <input
                type="text"
                value={search}
                onChange={event => {
                  setSearch(event.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search incidents..."
                className="h-9 w-full rounded-lg border pl-8 pr-3 text-[12px] outline-none"
                style={{
                  background: isDark ? "rgba(255,255,255,0.04)" : "#fff",
                  borderColor,
                  color: cellColor
                }}
              />
            </div>

            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg"
              style={{
                background: isDark ? "rgba(255,255,255,0.06)" : "#f1f5f9",
                color: cellColor
              }}
            >
              <X size={17} />
            </button>
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-hidden p-4">
          <div className="flex h-full min-h-0 flex-col overflow-hidden rounded-xl border" style={{ borderColor }}>
            <div className="min-h-0 flex-1 overflow-auto">
              <table className="w-full min-w-[900px] table-auto border-separate border-spacing-0 text-[13px]">
                <thead style={{ background: isDark ? "#111827" : "#f1f5f9" }}>
                  <tr className="text-left">
                    {columns.map(([heading]) => (
                      <th
                        key={heading}
                        className="sticky top-0 z-20 border-b px-4 py-3 text-[11px] font-semibold uppercase tracking-wide"
                        style={{
                          background: isDark ? "#111827" : "#f1f5f9",
                          color: mutedColor,
                          borderColor
                        }}
                      >
                        {heading}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={Math.max(columns.length, 1)} className="px-3 py-10 text-center" style={{ color: mutedColor }}>
                        Loading {osType} {channel} incidents...
                      </td>
                    </tr>
                  ) : paginatedRows.length > 0 ? (
                    paginatedRows.map((row, index) => (
                      <tr key={row.id ?? index}>
                        {columns.map(([heading, keys], cellIndex) => (
                          <td
                            key={heading}
                            className="border-b px-4 py-3"
                            style={{
                              color: cellIndex === 0 ? "#0ea5e9" : cellColor,
                              borderColor: isDark ? "rgba(255,255,255,0.05)" : "#f1f5f9"
                            }}
                          >
                            {getFieldValue(row, keys)}
                          </td>
                        ))}
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={Math.max(columns.length, 1)} className="px-3 py-10 text-center" style={{ color: mutedColor }}>
                        No {osType} {channel} incident records found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div
              className="flex shrink-0 flex-col gap-3 border-t px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
              style={{
                borderColor,
                background: isDark ? "rgba(255,255,255,0.02)" : "#f8fafc"
              }}
            >
              <span className="text-[12px]" style={{ color: mutedColor }}>
                Showing {startRecord}-{endRecord} of {filteredRows.length}
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={safePage === 1 || loading}
                  onClick={() => setCurrentPage(previous => Math.max(1, previous - 1))}
                  className="inline-flex h-8 items-center gap-1 rounded-lg border px-2.5 text-[12px] disabled:opacity-50"
                  style={{ borderColor, color: cellColor }}
                >
                  <ChevronLeft size={14} />
                  Prev
                </button>

                <span className="rounded-lg px-3 py-1.5 text-[12px] font-semibold" style={{ color: cellColor }}>
                  {safePage} / {totalPages}
                </span>

                <button
                  type="button"
                  disabled={safePage === totalPages || loading}
                  onClick={() => setCurrentPage(previous => Math.min(totalPages, previous + 1))}
                  className="inline-flex h-8 items-center gap-1 rounded-lg border px-2.5 text-[12px] disabled:opacity-50"
                  style={{ borderColor, color: cellColor }}
                >
                  Next
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ================= PAGE ================= */

export default function Dashboard({ theme }) {
  const mode = useTheme(theme);

  const [deviceCounts, setDeviceCounts] = useState({
    total: 0,
    active: 0,
    inactive: 0
  });

  const [macDeviceRows, setMacDeviceRows] = useState([]);
  const [deviceLoading, setDeviceLoading] = useState(true);

  const [macIncidentSummary, setMacIncidentSummary] = useState([]);
  const [latestMacIncidents, setLatestMacIncidents] = useState([]);
  const [incidentLoading, setIncidentLoading] = useState(true);

  const [incidentModal, setIncidentModal] = useState({
    show: false,
    title: "",
    eventTypes: []
  });

  const [endpointModalState, setEndpointModalState] = useState({
    show: false,
    category: "Total"
  });

  const [channelModal, setChannelModal] = useState({
    show: false,
    channel: ""
  });

  const openChannelModal = channel => {
    setChannelModal({
      show: true,
      channel
    });
  };

  const closeChannelModal = () => {
    setChannelModal({
      show: false,
      channel: ""
    });
  };

  /* ================= LOAD macOS DEVICE DATA ================= */

  useEffect(() => {
    let mounted = true;

    const loadMacDeviceData = async () => {
      setDeviceLoading(true);

      try {
        const results = await Promise.allSettled([
          dashboardService.getEndpointStatus("macOS"),
          dashboardService.getViewDevice("macOS")
        ]);

        if (!mounted) return;

        if (results[0].status === "fulfilled") {
          const statusData = getResponseData(results[0].value);

          setDeviceCounts({
            total: getCount(statusData, [
              "total",
              "totalDevices",
              "totalDevice",
              "totalCount",
              "totalDevicesCount"
            ]),
            active: getCount(statusData, [
              "active",
              "activeDevices",
              "activeCount",
              "activeDeviceCount",
              "up"
            ]),
            inactive: getCount(statusData, [
              "inactive",
              "inactiveDevices",
              "inactiveCount",
              "inactiveDeviceCount",
              "down"
            ])
          });
        } else {
          console.error("macOS Endpoint Status API error:", results[0].reason);
        }

        if (results[1].status === "fulfilled") {
          const devices = getDeviceArray(results[1].value);
          setMacDeviceRows(devices);

          setDeviceCounts(previous => ({
            ...previous,
            total: previous.total || devices.length
          }));
        } else {
          console.error("macOS View Device API error:", results[1].reason);
        }
      } catch (error) {
        console.error("macOS Dashboard API error:", error);
      } finally {
        if (mounted) setDeviceLoading(false);
      }
    };

    loadMacDeviceData();

    return () => {
      mounted = false;
    };
  }, []);

  /* ================= LOAD macOS INCIDENT DATA ================= */

  useEffect(() => {
    let mounted = true;

    const eventTypes = [
      "WEB UPLOAD",
      "NETWORK UPLOAD",
      "USB TRANSFER",
      "DVD BURN",
      "MAIL"
    ];

    const loadMacIncidentData = async () => {
      setIncidentLoading(true);

      try {
        const results = await Promise.allSettled([
          dashboardService.getIncidentSummary("macOS"),
          ...eventTypes.map(eventType =>
            dashboardService.getEventWiseModalData(eventType, "macOS")
          )
        ]);

        if (!mounted) return;

        if (results[0].status === "fulfilled") {
          setMacIncidentSummary(getIncidentArray(results[0].value));
        } else {
          console.error("macOS Incident Summary API error:", results[0].reason);
          setMacIncidentSummary([]);
        }

        const incidentRows = [];

        results.slice(1).forEach((result, index) => {
          if (result.status !== "fulfilled") {
            console.error(
              `macOS ${eventTypes[index]} Incident API error:`,
              result.reason
            );
            return;
          }

          const rows = getIncidentArray(result.value);

          rows.forEach(item => {
            incidentRows.push(normalizeIncident(item, eventTypes[index]));
          });
        });

        setLatestMacIncidents(incidentRows);
      } catch (error) {
        console.error("macOS Incident Dashboard API error:", error);

        if (mounted) {
          setMacIncidentSummary([]);
          setLatestMacIncidents([]);
        }
      } finally {
        if (mounted) setIncidentLoading(false);
      }
    };

    loadMacIncidentData();

    return () => {
      mounted = false;
    };
  }, []);

  const openEndpointModal = category => {
    setEndpointModalState({
      show: true,
      category
    });
  };

  const openIncidentModal = (title, eventTypes) => {
    setIncidentModal({
      show: true,
      title,
      eventTypes
    });
  };

  const closeIncidentModal = () => {
    setIncidentModal({
      show: false,
      title: "",
      eventTypes: []
    });
  };

  const closeEndpointModal = () => {
    setEndpointModalState({
      show: false,
      category: "Total"
    });
  };

  const d = DATA;

  const webIncidentCount = getIncidentCount(
    macIncidentSummary,
    ["WEB UPLOAD"]
  );

  const networkIncidentCount = getIncidentCount(
    macIncidentSummary,
    ["NETWORK UPLOAD"]
  );

  const peripheralIncidentCount = getIncidentCount(
    macIncidentSummary,
    ["USB TRANSFER", "DVD BURN"]
  );

  return (
    <>
      <div className={`dash ${mode}`}>
        <style>{CSS}</style>

        {/* ---------- ROW 1 ---------- */}

        <div className="mini">
          <div className="card">
            <div className="lbl">Total Devices</div>

            <div
              className="row device-click"
              onClick={() => openEndpointModal("Total")}
            >
              <span>Total</span>
              <b>{deviceLoading ? "..." : deviceCounts.total}</b>
            </div>

            <div
              className="row device-click"
              onClick={() => openEndpointModal("Inactive Devices")}
            >
              <span>Inactive Devices</span>
              <b>{deviceLoading ? "..." : deviceCounts.inactive}</b>
            </div>

            <div
              className="row device-click"
              onClick={() => openEndpointModal("Active Devices")}
            >
              <span>Active Devices</span>
              <b>{deviceLoading ? "..." : deviceCounts.active}</b>
            </div>
          </div>

          <Mini
            label="Web Incident"
            value={incidentLoading ? "..." : webIncidentCount}
            onClick={() => openIncidentModal("Web", ["WEB UPLOAD"])}
          />

          <Mini
            label="Network Incident"
            value={incidentLoading ? "..." : networkIncidentCount}
            onClick={() => openIncidentModal("Network", ["NETWORK UPLOAD"])}
          />

          <Mini
            label="Peripheral Incident"
            value={incidentLoading ? "..." : peripheralIncidentCount}
            onClick={() =>
              openIncidentModal("Peripheral", [
                "USB TRANSFER",
                "DVD BURN"
              ])
            }
          />
        </div>

        <div className="card active c8">
          <h3>Total Applied Policy</h3>
          <Head value={d.policy.total} change={d.policy.change} />

          <div className="chart">
            <StackedBars
              labels={d.policy.labels}
              series={d.policy.series}
              colors={[C.g, C.lb, C.b]}
            />
          </div>
        </div>

        <div className="card c9">
          <h3>Incident by Channel</h3>

          <div className="chart">
            <Gauge
              items={d.channel.items}
              total={d.channel.total}
              onItemClick={openChannelModal}
            />
          </div>

          <div className="leg">
            {d.channel.items.map(([name], i) => (
              <button
                type="button"
                key={name}
                onClick={() => openChannelModal(name)}
                title={`View ${name} incidents`}
              >
                <i style={{ background: CH_COLORS[i] }} />
                {name}
              </button>
            ))}
          </div>
        </div>

        {/* ---------- ROW 2 ---------- */}

        <LatestIncidents rows={latestMacIncidents} />

        <div className="card c6">
          <h3>File Upload</h3>
          <Head value={d.upload.total} />

          <div className="chart">
            <FileUpload rows={d.upload.rows} />
          </div>
        </div>

        <div className="card c6">
          <h3>Peripheral Activity</h3>
          <Head value={d.periph.total} />

          <div className="chart">
            <StackedBars
              labels={d.periph.labels}
              series={d.periph.series}
              colors={[C.b, C.b3]}
            />
          </div>
        </div>
      </div>

      {/* ---------- ENDPOINT STATUS MODAL ---------- */}

      <EndpointStatusModal
        show={endpointModalState.show}
        onClose={closeEndpointModal}
        category={endpointModalState.category}
        data={macDeviceRows}
        mode={mode}
      />

      {/* ---------- INCIDENT DETAILS MODAL ---------- */}

      <IncidentDetailsModal
        show={incidentModal.show}
        onClose={closeIncidentModal}
        title={incidentModal.title}
        rows={latestMacIncidents.filter(row =>
          incidentModal.eventTypes.includes(String(row.type).toUpperCase())
        )}
        loading={incidentLoading}
        mode={mode}
      />

      {/* ---------- INCIDENT BY CHANNEL MODAL ---------- */}

      <IncidentByChannelModal
        show={channelModal.show}
        onClose={closeChannelModal}
        channel={channelModal.channel}
        osType="macOS"
        mode={mode}
      />
    </>
  );
}
