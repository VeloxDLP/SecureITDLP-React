
import React, { useState, useRef, useEffect } from "react";
import {
  Search,
  ChevronRight,
  ChevronLeft,
  Check,
  Monitor,
  Shield,
  Globe,
  Printer,
  FolderOpen,
  HardDrive,
  Network,
  Calendar,
  ClipboardList,
  SquarePen,
  RefreshCw,
  ChevronDown,
  X,
} from "lucide-react";

import { dashboardService } from "../../services/dashboardService";
import { useTheme } from "../../context/ThemeContext";
import { alert as showAlert } from "../../components/ui/AlertModal";

// ====================================================
// MODULE DATA
// ====================================================

const modulesData = [
  { name: "Application Control", count: 2, icon: Monitor },
  { name: "USB Protection", count: 2, icon: Shield },
  { name: "Website Control", count: 1, icon: Globe },
  { name: "Printer Control", count: 2, icon: Printer },
  { name: "Data Classification", count: 5, icon: FolderOpen },
  { name: "Drive Control", count: 2, icon: HardDrive },
  { name: "Network Policy", count: 5, icon: Network },
];

const reportsData = {
  "Application Control": ["View Blacklisted", "View Blocked"],
  "USB Protection": ["USB Connection Status", "USB Data Transfer"],
  "Website Control": ["Prevented Websites"],
  "Printer Control": ["Printer Incidents"],
  "Drive Control": ["Drive Report"],
  "Network Policy": [
    "Peripheral Transfer",
    "Web Upload",
    "Network Transfer",
    "FTP Transfer",
    "Clipboard Event",
  ],
  "Data Classification": ["Classified Files", "Policy Violations"],
};

const dateRangeOptions = [
  "Today",
  "Last 7 Days",
  "Last 30 Days",
  "Last 3 Months",
  "Last 6 Months",
  // "Last 1 year",
];

// ====================================================
// REPORT COLUMNS
// ====================================================

const APPLICATION_COLUMNS = [
  { key: "branch", label: "Branch" },
  { key: "hostName", label: "Host Name" },
  { key: "userName", label: "User" },
  { key: "applicationName", label: "Application", wide: true },
  { key: "applicationPath", label: "Path", wide: true },
  { key: "applicationHash", label: "Hash", wide: true },
  { key: "time", label: "Time" },
];

const TRANSFER_COLUMNS = [
  { key: "branchName", label: "Branch" },
  { key: "hostname", label: "Host Name" },
  { key: "username", label: "User" },
  { key: "eventType", label: "Event" },
  { key: "applicationName", label: "Application", wide: true },
  { key: "fileName", label: "File Name", wide: true },
  { key: "fileSourcePath", label: "Source Path", wide: true },
  { key: "destinationPath", label: "Destination", wide: true },
  { key: "keyword", label: "Keyword" },
  { key: "action", label: "Action", badge: true },
  { key: "timestamp", label: "Time" },
];

const REPORT_COLUMNS = {
  "View Whitelisted": APPLICATION_COLUMNS,
  "View Blacklisted": APPLICATION_COLUMNS,
  "View Blocked": APPLICATION_COLUMNS,

  "USB Connection Status": [
    { key: "branchName", label: "Branch" },
    { key: "pcName", label: "PC Name" },
    { key: "userName", label: "User" },
    { key: "devType", label: "Device Type" },
    { key: "usbId", label: "USB ID", wide: true },
    { key: "deviceInstanceId", label: "Instance ID", wide: true },
    { key: "status", label: "Status", badge: true },
    { key: "cdate", label: "Date" },
    { key: "ctime", label: "Time" },
  ],

  "USB Data Transfer": TRANSFER_COLUMNS,

  "Prevented Websites": [
    { key: "branch", label: "Branch" },
    { key: "hostName", label: "Host Name" },
    { key: "website", label: "Website", wide: true },
    { key: "modeOfAccess", label: "Mode", badge: true },
  ],

  "Printer Incidents": [
    { key: "branch", label: "Branch" },
    { key: "hostName", label: "Host Name" },
    { key: "name", label: "Printer" },
    { key: "document", label: "Document", wide: true },
    { key: "jobStatus", label: "Job Status", badge: true },
    { key: "date", label: "Date" },
  ],

  "Drive Report": [
    { key: "branch", label: "Branch" },
    { key: "hostName", label: "Host Name" },
    { key: "userName", label: "User" },
    { key: "monitoredPath", label: "Monitored Path", wide: true },
    { key: "fileName", label: "File Name", wide: true },
    { key: "action", label: "Action", badge: true },
    { key: "time", label: "Time" },
  ],

  "Peripheral Transfer": TRANSFER_COLUMNS,
  "Web Upload": TRANSFER_COLUMNS,
  "Network Transfer": TRANSFER_COLUMNS,
  "FTP Transfer": TRANSFER_COLUMNS,

  "Clipboard Event": [
    { key: "branch", label: "Branch" },
    { key: "hostName", label: "Host Name" },
    { key: "keyword", label: "Keyword" },
    { key: "application", label: "Application" },
    { key: "window", label: "Window", wide: true },
    { key: "createdAt", label: "Time" },
  ],
};

const humanizeKey = (key) =>
  String(key)
    .replace(/_/g, " ")
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/^./, (c) => c.toUpperCase());

const getReportColumns = (reportName, rows) => {
  if (REPORT_COLUMNS[reportName]) return REPORT_COLUMNS[reportName];

  const first = rows.find((r) => r && typeof r === "object");

  if (!first) return [];

  return Object.keys(first)
    .filter((k) => k !== "id")
    .map((k) => ({
      key: k,
      label: humanizeKey(k),
      wide: true,
    }));
};

const formatCell = (value) => {
  if (value === null || value === undefined || value === "") return "-";
  if (typeof value === "object") return JSON.stringify(value);

  const str = String(value);

  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(str)) {
    return str.replace("T", " ").replace(/\.\d+$/, "");
  }

  return str;
};

const DANGER_WORDS = [
  "prevent", "block", "deny", "delete",
  "fail", "disconnect", "error", "remove",
];

const SUCCESS_WORDS = [
  "allow", "success", "connect",
  "complete", "printed", "insert",
];

const getBadgeTone = (value) => {
  const v = String(value ?? "").toLowerCase();

  if (DANGER_WORDS.some((w) => v.includes(w))) return "danger";
  if (SUCCESS_WORDS.some((w) => v.includes(w))) return "success";

  return "neutral";
};

// ====================================================
// DATE HELPERS
// ====================================================

const formatDateValue = (date) => {
  if (!date) return "";

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const parseDateValue = (value) => {
  if (!value) return null;

  const [year, month, day] = value.split("-").map(Number);

  return new Date(year, month - 1, day);
};

const displayDate = (value) => {
  if (!value) return "";

  return parseDateValue(value).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

// ====================================================
// COMMON HEADING STYLE
// Same font for Module, Report and Device Selection
// ====================================================

const CARD_HEADING_CLASS =
  "font-sans text-[13px] font-semibold leading-5 tracking-normal mb-4";

// ====================================================
// CUSTOM DARK DATE PICKER
// ====================================================


function DatePickerField({
  label,
  value,
  onChange,
  minDate,
  maxDate,
  isDark,
}) {
  const [open, setOpen] = useState(false);

  const [visibleMonth, setVisibleMonth] = useState(
    () => parseDateValue(value) || new Date()
  );

  const [popupStyle, setPopupStyle] = useState({});

  const calendarRef = useRef(null);

  const updatePopupPosition = () => {
    if (!calendarRef.current) return;

    const rect = calendarRef.current.getBoundingClientRect();

    const popupWidth = 280;
    const popupHeight = 340;
    const padding = 8;

    let left = rect.left;

    // Keep calendar inside the screen horizontally
    if (left + popupWidth > window.innerWidth - padding) {
      left = window.innerWidth - popupWidth - padding;
    }

    left = Math.max(padding, left);

    // Open above when there is insufficient space below
    let top = rect.bottom + 8;

    if (top + popupHeight > window.innerHeight - padding) {
      top = rect.top - popupHeight - 8;
    }

    // Keep calendar inside the screen vertically
    top = Math.max(
      padding,
      Math.min(top, window.innerHeight - popupHeight - padding)
    );

    setPopupStyle({
      position: "fixed",
      top: `${top}px`,
      left: `${left}px`,
      width: `${popupWidth}px`,
      zIndex: 99999,
    });
  };

  useEffect(() => {
    if (value) {
      setVisibleMonth(parseDateValue(value));
    }
  }, [value]);

  useEffect(() => {
    if (!open) return;

    updatePopupPosition();

    const handlePositionUpdate = () => {
      updatePopupPosition();
    };

    const handleOutsideClick = (event) => {
      if (
        calendarRef.current &&
        !calendarRef.current.contains(event.target)
      ) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    window.addEventListener("resize", handlePositionUpdate);
    window.addEventListener("scroll", handlePositionUpdate, true);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      window.removeEventListener("resize", handlePositionUpdate);
      window.removeEventListener("scroll", handlePositionUpdate, true);
    };
  }, [open]);

  const year = visibleMonth.getFullYear();
  const month = visibleMonth.getMonth();

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const calendarDays = [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  const weekdays = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

  const previousMonth = () => {
    setVisibleMonth(new Date(year, month - 1, 1));
  };

  const nextMonth = () => {
    setVisibleMonth(new Date(year, month + 1, 1));
  };

  const isDisabled = (dateString) => {
    if (minDate && dateString < minDate) return true;
    if (maxDate && dateString > maxDate) return true;
    return false;
  };

  const selectDate = (day) => {
    const selected = formatDateValue(
      new Date(year, month, day)
    );

    if (isDisabled(selected)) return;

    onChange(selected);
    setOpen(false);
  };

  return (
    <div className="relative w-full" ref={calendarRef}>
      <label
        className={`block text-[11px] mb-1.5 ${
          isDark ? "text-slate-400" : "text-slate-600"
        }`}
      >
        {label}
      </label>

      <button
        type="button"
        onClick={() => {
          if (!open) {
            setOpen(true);
          } else {
            setOpen(false);
          }
        }}
        className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg border text-xs transition-all ${
          isDark
            ? "bg-[#020617] border-white/[0.10] text-slate-200 hover:border-indigo-500"
            : "bg-white border-slate-300 text-slate-700 hover:border-indigo-400"
        } ${open ? "ring-2 ring-indigo-500/20 border-indigo-500" : ""}`}
      >
        <span className={!value ? "text-slate-500" : ""}>
          {value ? displayDate(value) : "Select date"}
        </span>

        <Calendar
          size={14}
          className="text-indigo-400 flex-shrink-0"
        />
      </button>

      {open && (
        <div
          style={popupStyle}
          className={`rounded-xl border p-3 shadow-2xl ${
            isDark
              ? "bg-[#020617] border-indigo-950 text-white"
              : "bg-white border-slate-200 text-slate-800"
          }`}
        >
          {/* MONTH NAVIGATION */}

          <div className="flex items-center justify-between mb-4">
            <button
              type="button"
              onClick={previousMonth}
              className={`p-1.5 rounded-md ${
                isDark
                  ? "bg-white/[0.06] text-slate-300 hover:bg-indigo-500/20"
                  : "bg-slate-100 text-slate-600 hover:bg-indigo-100"
              }`}
            >
              <ChevronLeft size={17} />
            </button>

            <span className="text-sm font-semibold">
              {visibleMonth.toLocaleDateString("en-US", {
                month: "long",
                year: "numeric",
              })}
            </span>

            <button
              type="button"
              onClick={nextMonth}
              className={`p-1.5 rounded-md ${
                isDark
                  ? "bg-white/[0.06] text-slate-300 hover:bg-indigo-500/20"
                  : "bg-slate-100 text-slate-600 hover:bg-indigo-100"
              }`}
            >
              <ChevronRight size={17} />
            </button>
          </div>

          {/* WEEKDAYS */}

          <div className="grid grid-cols-7 mb-2">
            {weekdays.map((day) => (
              <div
                key={day}
                className={`text-center text-[10px] font-semibold py-1 ${
                  isDark ? "text-slate-500" : "text-slate-400"
                }`}
              >
                {day}
              </div>
            ))}
          </div>

          {/* CALENDAR DAYS */}

          <div className="grid grid-cols-7 gap-y-1">
            {calendarDays.map((day, index) => {
              if (!day) {
                return <div key={`empty-${index}`} />;
              }

              const dateString = formatDateValue(
                new Date(year, month, day)
              );

              const selected = dateString === value;
              const disabled = isDisabled(dateString);

              const today =
                dateString === formatDateValue(new Date());

              return (
                <button
                  key={dateString}
                  type="button"
                  disabled={disabled}
                  onClick={() => selectDate(day)}
                  className={`h-8 w-8 mx-auto rounded-md text-xs transition-all ${
                    selected
                      ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30"
                      : disabled
                      ? isDark
                        ? "text-slate-700 cursor-not-allowed"
                        : "text-slate-300 cursor-not-allowed"
                      : isDark
                      ? "text-slate-300 hover:bg-indigo-500/20 hover:text-white"
                      : "text-slate-700 hover:bg-indigo-50 hover:text-indigo-700"
                  } ${
                    today && !selected
                      ? "border border-indigo-500"
                      : ""
                  }`}
                >
                  {day}
                </button>
              );
            })}
          </div>

          {/* FOOTER */}

          <div
            className={`flex justify-between items-center border-t mt-3 pt-3 ${
              isDark ? "border-white/[0.08]" : "border-slate-100"
            }`}
          >
            <button
              type="button"
              onClick={() => {
                onChange("");
                setOpen(false);
              }}
              className="text-xs text-slate-400 hover:text-red-400"
            >
              Clear
            </button>

            <button
              type="button"
              onClick={() => {
                const today = formatDateValue(new Date());

                if (!isDisabled(today)) {
                  onChange(today);
                }

                setVisibleMonth(new Date());
                setOpen(false);
              }}
              className="text-xs text-indigo-400 hover:text-indigo-300"
            >
              Today
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ====================================================
// MAIN COMPONENT
// ====================================================

export default function ReportCenter() {
  const { isDark } = useTheme();

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedModule, setSelectedModule] = useState();
  const [selectedReport, setSelectedReport] = useState();

  const [branch, setBranch] = useState("");
  const [device, setDevice] = useState([]);

  const [user, setUser] = useState("");
  const [dateRange, setDateRange] = useState("");

  const [showReport, setShowReport] = useState(false);

  const [reportRows, setReportRows] = useState([]);
  const [reportMeta, setReportMeta] = useState(null);
  const [reportLoading, setReportLoading] = useState(false);

  const [fetchedDevices, setFetchedDevices] = useState([]);

  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const [currentPage, setCurrentPage] = useState(1);

  const itemsPerPage = 10;
  const reportRef = useRef(null);

  const [getbranches, setapibranches] = useState([]);

  // IMPORTANT:
  // Device dropdown open state is maintained by parent.
  // This prevents the dropdown from closing on parent re-render.

  const [deviceDropdownOpen, setDeviceDropdownOpen] = useState(false);

  // ====================================================
  // DATE RANGE HANDLERS
  // ====================================================

  const handlePresetDate = (option) => {
    const today = new Date();
    const end = new Date(today);
    const start = new Date(today);

    switch (option) {
      case "Today":
        break;
      case "Last 7 Days":
        start.setDate(today.getDate() - 6);
        break;
      case "Last 30 Days":
        start.setDate(today.getDate() - 29);
        break;
      case "Last 3 Months":
        start.setMonth(today.getMonth() - 3);
        break;
      case "Last 6 Months":
        start.setMonth(today.getMonth() - 6);
        break;
      default:
        return;
    }

    setDateRange(option);
    setFromDate(formatDateValue(start));
    setToDate(formatDateValue(end));
  };

  const handleCustomDate = () => {
    setDateRange("Custom");

    if (!fromDate && !toDate) {
      const today = formatDateValue(new Date());
      setFromDate(today);
      setToDate(today);
    }
  };

  const handleFromDateChange = (value) => {
    setFromDate(value);

    if (toDate && value && value > toDate) {
      setToDate("");
    }

    setDateRange("Custom");
  };

  const handleToDateChange = (value) => {
    setToDate(value);
    setDateRange("Custom");
  };

  // ====================================================
  // MODULE FILTER
  // ====================================================

  const filteredModules = modulesData.filter((m) =>
    m.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const reports = reportsData[selectedModule] || [];

  // ====================================================
  // LOAD BRANCHES
  // ====================================================

  const loadPageData = async () => {
    try {
      const ALLBranch = await dashboardService.getBranch();

      const branchData = Array.isArray(ALLBranch)
        ? ALLBranch
        : Array.isArray(ALLBranch?.data)
        ? ALLBranch.data
        : Array.isArray(ALLBranch?.data?.data)
        ? ALLBranch.data.data
        : [];

      setapibranches(branchData);
    } catch (error) {
      console.error("Error loading branches:", error);
      setapibranches([]);
    }
  };

  useEffect(() => {
    loadPageData();
  }, []);

  // ====================================================
  // DEVICE OPTIONS
  // ====================================================

  const deviceOptions = (fetchedDevices || [])
    .map((item, index) => {
      if (typeof item === "string") {
        return {
          value: item,
          label: item,
          status: "",
          key: `${item}-${index}`,
        };
      }

      const deviceName =
        item?.pcName ||
        item?.deviceName ||
        item?.hostName ||
        item?.computerName ||
        item?.name ||
        "";

      const status = item?.agentStatus || item?.status || "";

      return {
        value: String(deviceName),
        label: String(deviceName),
        status: String(status),
        key: `${deviceName}-${index}`,
      };
    })
    .filter((item) => item.value);

  // ====================================================
  // BRANCH CHANGE
  // ====================================================

  const handleBranchChange = async (selectedBranch) => {
    setBranch(selectedBranch);
    setDevice([]);
    setDeviceDropdownOpen(false);
    setFetchedDevices([]);

    if (!selectedBranch) return;

    try {
      const response =
        await dashboardService.getDevicesByBranch(selectedBranch);

      const devices = Array.isArray(response)
        ? response
        : Array.isArray(response?.data)
        ? response.data
        : Array.isArray(response?.data?.data)
        ? response.data.data
        : [];

      setFetchedDevices(devices);
    } catch (error) {
      console.error("Error loading devices:", error);
      setFetchedDevices([]);
      setDevice([]);
    }
  };

  // ====================================================
  // PAGINATION
  // ====================================================

  const reportColumns = getReportColumns(reportMeta?.report, reportRows);

  const totalPages = Math.max(
    1,
    Math.ceil(reportRows.length / itemsPerPage)
  );

  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;

  const paginatedRows = reportRows.slice(startIndex, endIndex);

  // ====================================================
  // VIEW REPORT
  // ====================================================

  const handleViewReport = async () => {
    if (reportLoading) return;

    if (!selectedModule || !selectedReport) {
      showAlert({
        icon: "warning",
        title: "Select Report",
        text: "Please select a module and report.",
        confirmButtonText: "OK",
      });
      return;
    }

    if (!dateRange) {
      showAlert({
        icon: "warning",
        title: "Select Date Range",
        text: "Please select a date range.",
        confirmButtonText: "OK",
      });
      return;
    }

    if (!fromDate || !toDate) {
      showAlert({
        icon: "warning",
        title: "Select Dates",
        text: "Please select both From Date and To Date.",
        confirmButtonText: "OK",
      });
      return;
    }

    if (fromDate > toDate) {
      showAlert({
        icon: "warning",
        title: "Invalid Date Range",
        text: "From Date cannot be later than To Date.",
        confirmButtonText: "OK",
      });
      return;
    }

    const requestData = {
      module: selectedModule,
      report: selectedReport,
      branch: branch,
      devices: device,
      duration: dateRange,
      fromDate: fromDate,
      toDate: toDate,
    };

    console.log("Report Request:", requestData);

    setReportLoading(true);

    try {
      const response = await dashboardService.GetReports(requestData);

      if (response?.success === false) {
        throw new Error(response?.message || "Could not fetch report");
      }
      // alert(JSON.stringify(response));
      console.log(JSON.stringify(response));

      const rows = Array.isArray(response?.data)
        ? response.data
        : Array.isArray(response)
        ? response
        : [];

      setReportRows(rows);

      setReportMeta({
        module: selectedModule,
        report: selectedReport,
        branch,
        devices: device,
        dateRange,
        fromDate,
        toDate,
      });

      setCurrentPage(1);
      setShowReport(true);

      setTimeout(() => {
        if (reportRef.current) {
          reportRef.current.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
        }
      }, 100);
    } catch (error) {
      console.error("Error fetching report:", error);

      showAlert({
        icon: "error",
        title: "Report Failed",
        text:
          error?.response?.data?.message ||
          error?.message ||
          "Could not fetch report",
        confirmButtonText: "Cancel",
      });
    } finally {
      setReportLoading(false);
    }
  };

  // ====================================================
  // RESET
  // ====================================================

  const handleReset = () => {
    setSearchTerm("");
    setSelectedModule();
    setSelectedReport("");

    setBranch("");
    setDevice([]);
    setFetchedDevices([]);
    setDeviceDropdownOpen(false);

    setUser("");
    setDateRange("");

    setFromDate("");
    setToDate("");

    setShowReport(false);
    setReportRows([]);
    setReportMeta(null);
    setCurrentPage(1);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // ====================================================
  // BRANCH DROPDOWN
  // ====================================================

  function Dropdown({
    value,
    onChange,
    options = [],
    placeholder = "Select...",
    disabled = false,
    searchable = false,
    error = false,
  }) {
    const { isDark: dropdownDark } = useTheme();

    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState("");
    const containerRef = useRef(null);

    const normalised = (options || [])
      .map((item, index) => {
        if (
          typeof item === "string" ||
          typeof item === "number"
        ) {
          return {
            value: String(item),
            label: String(item),
            key: `${item}-${index}`,
          };
        }

        const branchName =
          item?.branchName ||
          item?.branch_name ||
          item?.name ||
          item?.branch ||
          item?.BRANCH_NAME ||
          item?.value ||
          "";

        return {
          value: String(branchName),
          label: String(branchName),
          key: `${branchName}-${index}`,
        };
      })
      .filter((item) => item.value);

    const filtered =
      searchable && query
        ? normalised.filter((o) =>
            o.label.toLowerCase().includes(query.toLowerCase())
          )
        : normalised;

    const selected = normalised.find((o) => o.value === value);

    useEffect(() => {
      const handler = (e) => {
        if (
          containerRef.current &&
          !containerRef.current.contains(e.target)
        ) {
          setOpen(false);
          setQuery("");
        }
      };

      if (open) {
        document.addEventListener("mousedown", handler);
      }

      return () => {
        document.removeEventListener("mousedown", handler);
      };
    }, [open]);

    const handleSelect = (val) => {
      onChange(val);
      setOpen(false);
      setQuery("");
    };

    const triggerBorder = error
      ? "border-rose-500/60"
      : open
      ? "border-[#7094ff]/60"
      : dropdownDark
      ? "border-white/[0.10]"
      : "border-slate-300/70";

    return (
      <div ref={containerRef} className="relative font-sans">
        <button
          type="button"
          disabled={disabled}
          onClick={() => !disabled && setOpen(!open)}
          className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-[13px] font-normal leading-5 tracking-normal text-left border transition-all outline-none disabled:opacity-40 ${
            triggerBorder
          } ${
            dropdownDark ? "text-slate-200" : "text-slate-800"
          } ${open ? "ring-2 ring-[#7094ff]/20" : ""}`}
          style={{
            background: dropdownDark ? "#020617" : "#ffffff",
          }}
        >
          <span className={!selected ? "text-slate-500" : ""}>
            {selected ? selected.label : placeholder}
          </span>

          <ChevronDown
            size={14}
            className={`transition-transform ${
              open ? "rotate-180" : ""
            } ${dropdownDark ? "text-slate-500" : "text-slate-400"}`}
          />
        </button>

        {open && (
          <div
            className={`absolute top-full left-0 right-0 mt-1.5 z-[200] rounded-xl border overflow-hidden shadow-2xl ${
              dropdownDark
                ? "border-white/[0.10]"
                : "border-slate-200"
            }`}
            style={{
              background: dropdownDark ? "#020617" : "#ffffff",
            }}
          >
            {searchable && (
              <div
                className={`px-3 py-2 border-b ${
                  dropdownDark
                    ? "border-white/[0.07]"
                    : "border-slate-100"
                }`}
              >
                <div className="relative flex items-center">
                  <Search
                    size={12}
                    className="absolute left-2.5 text-slate-500"
                  />

                  <input
                    autoFocus
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search..."
                    className={`w-full pl-7 pr-3 py-1.5 text-xs rounded-lg outline-none border ${
                      dropdownDark
                        ? "bg-[#020617] border-white/[0.08] text-white placeholder-[#555]"
                        : "bg-slate-50 border-slate-200 text-slate-700"
                    }`}
                  />

                  {query && (
                    <button
                      type="button"
                      onClick={() => setQuery("")}
                      className="absolute right-2 text-slate-400"
                    >
                      <X size={11} />
                    </button>
                  )}
                </div>
              </div>
            )}

            <div className="max-h-52 overflow-y-auto py-1">
              {filtered.length === 0 ? (
                <p className="px-4 py-3 text-xs text-center text-slate-500">
                  No results
                </p>
              ) : (
                filtered.map((o) => {
                  const isSelected = o.value === value;

                  return (
                    <button
                      key={o.key}
                      type="button"
                      onClick={() => handleSelect(o.value)}
                      className={`w-full text-left px-4 py-2.5 text-[13px] font-normal leading-5 flex items-center justify-between ${
                        isSelected
                          ? "text-[#7094ff] bg-[#7094ff]/10"
                          : dropdownDark
                          ? "text-slate-300 hover:bg-white/[0.06]"
                          : "text-slate-700 hover:bg-slate-100"
                      }`}
                    >
                      {o.label}

                      {isSelected && (
                        <Check size={13} className="text-[#7094ff]" />
                      )}
                    </button>
                  );
                })
              )}
            </div>
          </div>
        )}
      </div>
    );
  }

  // ====================================================
  // MULTI SELECT DEVICE DROPDOWN
  // FIX: OPEN STATE IS CONTROLLED BY PARENT
  // ====================================================

  function MultiSelectDropdown({
    values = [],
    onChange,
    options = [],
    placeholder = "Select...",
    disabled = false,
    open,
    setOpen,
  }) {
    const containerRef = useRef(null);

    useEffect(() => {
      const handleOutsideClick = (event) => {
        if (
          containerRef.current &&
          !containerRef.current.contains(event.target)
        ) {
          setOpen(false);
        }
      };

      document.addEventListener("mousedown", handleOutsideClick);

      return () => {
        document.removeEventListener("mousedown", handleOutsideClick);
      };
    }, [setOpen]);

    const normalizedOptions = (options || [])
      .map((item, index) => {
        if (
          typeof item === "string" ||
          typeof item === "number"
        ) {
          return {
            value: String(item),
            label: String(item),
            status: "",
            key: `${item}-${index}`,
          };
        }

        const deviceName =
          item?.value ||
          item?.pcName ||
          item?.deviceName ||
          item?.hostName ||
          item?.computerName ||
          item?.name ||
          "";

        return {
          value: String(deviceName),
          label: String(deviceName),
          status: String(item?.status || item?.agentStatus || ""),
          key: `${deviceName}-${index}`,
        };
      })
      .filter((item) => item.value);

    const allSelected =
      normalizedOptions.length > 0 &&
      normalizedOptions.every((item) =>
        values.includes(item.value)
      );

    // Selection does not close the dropdown.
    const toggleDevice = (deviceValue) => {
      if (values.includes(deviceValue)) {
        onChange(values.filter((v) => v !== deviceValue));
      } else {
        onChange([...values, deviceValue]);
      }

      setOpen(true);
    };

    // Select all / deselect all also keeps dropdown open.
    const toggleSelectAll = () => {
      if (allSelected) {
        onChange([]);
      } else {
        onChange(normalizedOptions.map((item) => item.value));
      }

      setOpen(true);
    };

    return (
      <div ref={containerRef} className="relative w-full font-sans">

        {/* DROPDOWN TRIGGER */}

        <button
          type="button"
          disabled={disabled}
          onClick={() => !disabled && setOpen((prev) => !prev)}
          className={`w-full min-h-[42px] flex items-center justify-between px-3 py-2.5 rounded-xl text-[13px] font-normal leading-5 tracking-normal text-left border disabled:opacity-40 ${
            isDark
              ? "bg-[#020617] border-white/[0.10] text-slate-200"
              : "bg-white border-slate-300 text-slate-800"
          } ${
            open
              ? "ring-2 ring-[#7094ff]/20 border-[#7094ff]/60"
              : ""
          }`}
        >
          <span
            className={
              values.length > 0
                ? ""
                : isDark
                ? "text-slate-500"
                : "text-slate-400"
            }
          >
            {values.length > 0
              ? `${values.length} device${
                  values.length !== 1 ? "s" : ""
                } selected`
              : placeholder}
          </span>

          <ChevronDown
            size={14}
            className={`transition-transform ${
              open ? "rotate-180" : ""
            } text-slate-500`}
          />
        </button>

        {/* OPTIONS */}

        {open && (
          <div
            className={`absolute top-full left-0 right-0 mt-1.5 z-[200] rounded-xl border overflow-hidden shadow-2xl ${
              isDark
                ? "bg-[#020617] border-white/[0.10]"
                : "bg-white border-slate-200"
            }`}
          >
            {/* SELECT ALL */}

            <div
              className={`px-3 py-2.5 border-b ${
                isDark
                  ? "border-white/[0.06]"
                  : "border-slate-100"
              }`}
            >
              <button
                type="button"
                onClick={toggleSelectAll}
                className={`w-full flex items-center gap-2 text-left text-xs font-medium ${
                  isDark ? "text-slate-300" : "text-slate-700"
                }`}
              >
                {allSelected ? (
                  <>
                    <X size={14} className="text-red-400" />
                    Deselect all
                  </>
                ) : (
                  <>
                    <Check size={14} className="text-indigo-400" />
                    Select all
                  </>
                )}
              </button>
            </div>

            {/* DEVICE LIST */}

            <div className="max-h-52 overflow-y-auto py-1">
              {normalizedOptions.length === 0 ? (
                <p className="px-4 py-3 text-xs text-center text-slate-500">
                  No devices available
                </p>
              ) : (
                normalizedOptions.map((option) => {
                  const selected = values.includes(option.value);
                  const status = option.status.toUpperCase();

                  const isOnline = [
                    "UP",
                    "ONLINE",
                    "ACTIVE",
                  ].includes(status);

                  return (
                    <button
                      key={option.key}
                      type="button"
                      onClick={() => toggleDevice(option.value)}
                      className={`w-full text-left px-4 py-2.5 text-[13px] font-normal leading-5 flex items-center justify-between gap-2 transition-colors ${
                        selected
                          ? "text-[#7094ff] bg-[#7094ff]/10"
                          : isDark
                          ? "text-slate-300 hover:bg-white/[0.06]"
                          : "text-slate-700 hover:bg-slate-100"
                      }`}
                    >
                      <span className="truncate">
                        {option.label}
                      </span>

                      <div className="flex items-center gap-2 flex-shrink-0">
                        {option.status && (
                          <span
                            className={`text-[10px] px-2 py-0.5 rounded-full ${
                              isOnline
                                ? "bg-emerald-500/10 text-emerald-400"
                                : "bg-red-500/10 text-red-400"
                            }`}
                          >
                            {option.status}
                          </span>
                        )}

                        {selected && (
                          <Check
                            size={13}
                            className="text-indigo-400"
                          />
                        )}
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        )}
      </div>
    );
  }

  // ====================================================
  // RETURN
  // ====================================================

  return (
    <div className="min-h-screen p-6 font-sans">

      {/* HEADER */}

      <div
        className={`w-full mb-6 rounded-xl border px-6 py-4 ${
          isDark
            ? "bg-[#020617] border-[#2B3345]"
            : "bg-white border-slate-200"
        }`}
      >
        <h2
          className={`text-lg font-medium ${
            isDark ? "text-white" : "text-gray-900"
          }`}
        >
          Report
        </h2>

        <p
          className={`mt-1 text-sm ${
            isDark ? "text-gray-400" : "text-gray-500"
          }`}
        >
          Configure policy, source, destination, control, details.
        </p>
      </div>

      {/* FILTER CARDS */}

      <div className="grid grid-cols-4 gap-5 w-full">

        {/* MODULE */}

        <div
          className={`${
            isDark
              ? "bg-[#020617] border-indigo-950"
              : "bg-white border-slate-200"
          } border rounded-xl p-4 flex flex-col h-full`}
        >
          <h2 className={`${CARD_HEADING_CLASS} ${
            isDark ? "text-white" : "text-gray-800"
          }`}>
            Module
          </h2>

          <div className="flex-1 overflow-y-auto space-y-2 pr-1">
            {filteredModules.map((module) => {
              const Icon = module.icon;
              const isSelected = module.name === selectedModule;

              return (
                <button
                  key={module.name}
                  onClick={() => {
                    setSelectedModule(module.name);
                    setSelectedReport(
                      reportsData[module.name]?.[0] || null
                    );
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg border text-left transition-colors ${
                    isSelected
                      ? isDark
                        ? "bg-[#1a2454] border-[#4f56f0]"
                        : "bg-indigo-50 border-indigo-300"
                      : isDark
                      ? "bg-transparent border-transparent hover:bg-white/5"
                      : "bg-transparent border-transparent hover:bg-slate-100"
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon
                      className={`h-4 w-4 flex-shrink-0 ${
                        isSelected
                          ? "text-indigo-400"
                          : isDark
                          ? "text-gray-400"
                          : "text-gray-500"
                      }`}
                    />

                    <span
                      className={`text-[13px] font-normal leading-5 tracking-normal truncate ${
                        isSelected
                          ? isDark
                            ? "text-white font-medium"
                            : "text-indigo-700 font-medium"
                          : isDark
                          ? "text-gray-300"
                          : "text-gray-700"
                      }`}
                    >
                      {module.name}
                    </span>
                  </span>

                  <span className="flex items-center gap-2">
                    <span
                      className={`inline-flex items-center justify-center h-5 min-w-[20px] px-1.5 rounded-full text-xs font-semibold ${
                        isDark
                          ? "bg-indigo-600 text-white"
                          : "bg-indigo-100 text-indigo-700"
                      }`}
                    >
                      {module.count}
                    </span>

                    <ChevronRight className="h-4 w-4 text-gray-500" />
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* REPORT */}

        <div
          className={`${
            isDark
              ? "bg-[#020617] border-indigo-950"
              : "bg-white border-slate-200"
          } border rounded-xl p-4 flex flex-col h-full`}
        >
          <h2
            className={`${CARD_HEADING_CLASS} ${
              isDark ? "text-white" : "text-gray-800"
            }`}
            style={{ marginBottom: "4px" }}
          >
            Report
          </h2>

          <p
            className={`text-[13px] font-normal leading-5 mb-4 ${
              isDark ? "text-indigo-400" : "text-indigo-600"
            }`}
          >
            {selectedModule || "Select Module"} – Reports
          </p>

          <div className="flex-1 overflow-y-auto space-y-2 pr-1">
            {reports.length > 0 ? (
              reports.map((report) => {
                const isSelected = report === selectedReport;

                return (
                  <button
                    key={report}
                    onClick={() => setSelectedReport(report)}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg border text-left ${
                      isSelected
                        ? isDark
                          ? "bg-indigo-950/60 border-indigo-600"
                          : "bg-indigo-50 border-indigo-300"
                        : isDark
                        ? "bg-transparent border-gray-800 hover:bg-white/5"
                        : "bg-transparent border-slate-200 hover:bg-slate-100"
                    }`}
                  >
                    <span
                      className={`text-[13px] font-normal leading-5 ${
                        isSelected
                          ? isDark
                            ? "text-white font-medium"
                            : "text-indigo-700 font-medium"
                          : isDark
                          ? "text-gray-300"
                          : "text-gray-700"
                      }`}
                    >
                      {report}
                    </span>

                    {isSelected && (
                      <Check className="h-4 w-4 text-indigo-400" />
                    )}
                  </button>
                );
              })
            ) : (
              <div className="text-[13px] text-center py-6 text-gray-500">
                No reports available
              </div>
            )}
          </div>
        </div>

        {/* DEVICE SELECTION */}

        <div
          className={`${
            isDark
              ? "bg-[#020617] border-indigo-950"
              : "bg-white border-slate-200"
          } border rounded-xl p-4 flex flex-col h-full`}
        >
          <h2
            className={`${CARD_HEADING_CLASS} ${
              isDark ? "text-white" : "text-gray-800"
            }`}
          >
            Device Selection
          </h2>

          <div className="flex-1 space-y-4">
            <div>
              <label
                className={`block text-xs font-normal leading-5 mb-1.5 ${
                  isDark ? "text-gray-400" : "text-gray-600"
                }`}
              >
                Branch
              </label>

              <Dropdown
                value={branch}
                onChange={handleBranchChange}
                options={getbranches}
                placeholder="Select Branch"
                searchable
              />
            </div>

            <div>
              <label
                className={`block text-xs font-normal leading-5 mb-1.5 ${
                  isDark ? "text-gray-400" : "text-gray-600"
                }`}
              >
                Device
              </label>

              <MultiSelectDropdown
                values={device}
                onChange={setDevice}
                options={deviceOptions}
                placeholder={
                  branch
                    ? fetchedDevices.length > 0
                      ? "Select Device"
                      : "No devices available"
                    : "Select branch first"
                }
                disabled={!branch}
                open={deviceDropdownOpen}
                setOpen={setDeviceDropdownOpen}
              />

              {branch && fetchedDevices.length > 0 && (
                <p
                  className={`mt-2 text-[11px] ${
                    isDark ? "text-gray-500" : "text-gray-400"
                  }`}
                >
                  {fetchedDevices.length} device
                  {fetchedDevices.length !== 1 ? "s" : ""} available
                </p>
              )}
            </div>
          </div>
        </div>

        {/* DATE RANGE */}

        <div
          className={`${
            isDark
              ? "bg-[#020617] border-indigo-950"
              : "bg-white border-slate-200"
          } border rounded-xl p-4 flex flex-col h-full`}
        >
          <h2
            className={`${CARD_HEADING_CLASS} ${
              isDark ? "text-white" : "text-gray-800"
            }`}
          >
            Date Range
          </h2>

          {/* PRESET BUTTONS */}

          <div className="grid grid-cols-2 gap-2 mb-2">
            {dateRangeOptions.map((option) => {
              const isSelected = option === dateRange;

              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => handlePresetDate(option)}
                  className={`px-3 py-2 rounded-lg text-xs font-medium border transition-all ${
                    isSelected
                      ? "bg-[#4f56f0] border-transparent text-white"
                      : isDark
                      ? "bg-[#020617] border-gray-800 text-gray-300 hover:border-indigo-500 hover:bg-indigo-500/10"
                      : "bg-white border-slate-300 text-gray-700 hover:bg-slate-100"
                  }`}
                >
                  {option}
                </button>
              );
            })}
          </div>

          {/* CUSTOM BUTTON */}

          <button
            type="button"
            onClick={handleCustomDate}
            className={`w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-medium border mb-3 transition-all ${
              dateRange === "Custom"
                ? "bg-[#4f56f0] border-transparent text-white"
                : isDark
                ? "bg-[#020617] border-gray-800 text-gray-300 hover:border-indigo-500 hover:bg-indigo-500/10"
                : "bg-white border-slate-300 text-gray-700 hover:bg-slate-100"
            }`}
          >
            <Calendar className="h-3.5 w-3.5" />
            Custom
          </button>

          {/* CUSTOM DATE FIELDS */}

          {dateRange === "Custom" && (
            <div
              className={`grid grid-cols-2 gap-2 mb-3 p-3 rounded-lg border ${
                isDark
                  ? "bg-[#020617] border-indigo-950"
                  : "bg-slate-50 border-slate-200"
              }`}
            >
              <DatePickerField
                label="From Date"
                value={fromDate}
                onChange={handleFromDateChange}
                maxDate={toDate || formatDateValue(new Date())}
                isDark={isDark}
              />

              <DatePickerField
                label="To Date"
                value={toDate}
                onChange={handleToDateChange}
                minDate={fromDate}
                maxDate={formatDateValue(new Date())}
                isDark={isDark}
              />
            </div>
          )}

          {/* SUMMARY */}

          <div
            className={`flex-1 min-h-0 border rounded-lg p-3 mb-3 overflow-y-auto ${
              isDark
                ? "bg-[#020617] border-gray-800"
                : "bg-slate-50 border-slate-200"
            }`}
          >
            <div className="flex items-center gap-2 mb-3">
              <ClipboardList
                className={`h-4 w-4 ${
                  isDark ? "text-indigo-400" : "text-indigo-600"
                }`}
              />

              <span
                className={`text-sm font-medium ${
                  isDark ? "text-indigo-400" : "text-indigo-700"
                }`}
              >
                Selection Summary
              </span>
            </div>

            <dl className="space-y-1.5 text-xs">
              {[
                ["Module", selectedModule || "—"],
                ["Report", selectedReport || "—"],
                ["Branch", branch || "—"],
                [
                  "Device",
                  device.length > 0 ? device.join(", ") : "—",
                ],
                [
                  "Date Range",
                  dateRange === "Custom" && fromDate && toDate
                    ? `${displayDate(fromDate)} - ${displayDate(toDate)}`
                    : dateRange || "—",
                ],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="flex justify-between gap-3"
                >
                  <dt className="text-gray-500 flex-shrink-0">
                    {label}
                  </dt>

                  <dd
                    className={`truncate ml-4 text-right ${
                      isDark ? "text-gray-300" : "text-gray-800"
                    }`}
                  >
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          {/* BUTTONS */}

          <div className="flex gap-2">
            <button
              onClick={handleReset}
              className={`w-1/2 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border text-sm font-medium ${
                isDark
                  ? "border-gray-600 text-gray-300 hover:bg-white/5"
                  : "border-slate-300 text-gray-700 hover:bg-slate-100"
              }`}
            >
              <RefreshCw className="h-4 w-4" />
              Reset
            </button>

            <button
              onClick={handleViewReport}
              disabled={reportLoading}
              className="disabled:opacity-60 disabled:cursor-not-allowed w-1/2 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#4f56f0] text-white text-sm font-semibold shadow-lg shadow-indigo-900/40 hover:bg-[#5c63f5]"
            >
              <SquarePen className="h-4 w-4" />
              {reportLoading ? "Loading..." : "View Report"}
            </button>
          </div>
        </div>
      </div>

      {/* ====================================================
          REPORT RESULTS
      ==================================================== */}

      {showReport && (
        <div
          ref={reportRef}
          className={`mt-8 border rounded-xl p-6 ${
            isDark
              ? "bg-[#020617] border-indigo-950"
              : "bg-white border-slate-200"
          }`}
        >
          <div className="flex items-center gap-3 mb-4">
            <ClipboardList
              className={`h-5 w-5 ${
                isDark ? "text-indigo-400" : "text-indigo-600"
              }`}
            />

            <h3
              className={`font-semibold text-lg ${
                isDark ? "text-white" : "text-gray-900"
              }`}
            >
              Report Results
            </h3>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead
                className={`text-xs uppercase border-b ${
                  isDark
                    ? "text-gray-400 border-gray-800"
                    : "text-gray-500 border-slate-200"
                }`}
              >
                <tr>
                  <th className="px-4 py-3 whitespace-nowrap">#</th>

                  {reportColumns.map((col) => (
                    <th
                      key={col.key}
                      className="px-4 py-3 whitespace-nowrap"
                    >
                      {col.label}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {paginatedRows.length === 0 ? (
                  <tr>
                    <td
                      colSpan={reportColumns.length + 1}
                      className={`px-4 py-10 text-center ${
                        isDark ? "text-gray-500" : "text-gray-400"
                      }`}
                    >
                      No records found for the selected filters
                    </td>
                  </tr>
                ) : (
                  paginatedRows.map((row, index) => (
                    <tr
                      key={row?.id ?? startIndex + index}
                      className={`border-b ${
                        isDark
                          ? "border-gray-800/50 hover:bg-white/5 text-gray-200"
                          : "border-slate-100 hover:bg-slate-50 text-gray-800"
                      }`}
                    >
                      <td
                        className={`px-4 py-3 ${
                          isDark ? "text-gray-400" : "text-gray-500"
                        }`}
                      >
                        {startIndex + index + 1}
                      </td>

                      {reportColumns.map((col) => {
                        const text = formatCell(row?.[col.key]);

                        if (col.badge && text !== "-") {
                          const tone = getBadgeTone(text);

                          return (
                            <td
                              key={col.key}
                              className="px-4 py-3 whitespace-nowrap"
                            >
                              <span
                                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                                  tone === "danger"
                                    ? isDark
                                      ? "bg-red-900/30 text-red-400 border-red-800/50"
                                      : "bg-red-100 text-red-700 border-red-200"
                                    : tone === "success"
                                    ? isDark
                                      ? "bg-emerald-900/30 text-emerald-400 border-emerald-800/50"
                                      : "bg-emerald-100 text-emerald-700 border-emerald-200"
                                    : isDark
                                    ? "bg-slate-800/60 text-slate-300 border-slate-700"
                                    : "bg-slate-100 text-slate-700 border-slate-200"
                                }`}
                              >
                                {text}
                              </span>
                            </td>
                          );
                        }

                        return (
                          <td
                            key={col.key}
                            title={col.wide ? text : undefined}
                            className={`px-4 py-3 ${
                              col.wide
                                ? "max-w-[240px] truncate"
                                : "whitespace-nowrap"
                            }`}
                          >
                            {text}
                          </td>
                        );
                      })}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* PAGINATION */}

          <div className="flex items-center justify-between mt-4">
            <div
              className={`text-xs ${
                isDark ? "text-gray-500" : "text-gray-400"
              }`}
            >
              {reportRows.length === 0
                ? "0 records"
                : `Showing ${startIndex + 1}–${Math.min(
                    endIndex,
                    reportRows.length
                  )} of ${reportRows.length} records`}
              {" for "}
              {[
                reportMeta?.module && reportMeta?.report
                  ? `${reportMeta.module} – ${reportMeta.report}`
                  : reportMeta?.report,
                reportMeta?.branch,
                (reportMeta?.devices || []).join(", "),
                reportMeta?.dateRange,
              ]
                .filter(Boolean)
                .join(" • ")}
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() =>
                  setCurrentPage((prev) => Math.max(prev - 1, 1))
                }
                disabled={currentPage === 1}
                className={`px-3 py-1 rounded-md text-sm ${
                  currentPage === 1
                    ? "opacity-50 cursor-not-allowed"
                    : isDark
                    ? "bg-indigo-900/40 text-indigo-300 hover:bg-indigo-800/60"
                    : "bg-indigo-50 text-indigo-700 hover:bg-indigo-100"
                }`}
              >
                Previous
              </button>

              <span
                className={`text-sm ${
                  isDark ? "text-gray-400" : "text-gray-600"
                }`}
              >
                Page {currentPage} of {totalPages}
              </span>

              <button
                onClick={() =>
                  setCurrentPage((prev) =>
                    Math.min(prev + 1, totalPages)
                  )
                }
                disabled={currentPage === totalPages}
                className={`px-3 py-1 rounded-md text-sm ${
                  currentPage === totalPages
                    ? "opacity-50 cursor-not-allowed"
                    : isDark
                    ? "bg-indigo-900/40 text-indigo-300 hover:bg-indigo-800/60"
                    : "bg-indigo-50 text-indigo-700 hover:bg-indigo-100"
                }`}
              >
                Next
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
