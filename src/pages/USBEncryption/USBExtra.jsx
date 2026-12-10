
import React, { useState, useRef, useEffect } from "react";
import {
  Printer,
  Plus,
  Eye,
  RotateCcw,
  Check,
  AlertTriangle,
  ShieldCheck,
  Trash2,
  Search,
  ChevronDown,
  X,
} from "lucide-react";

import { useTheme } from "../../context/ThemeContext";
import { alert as showAlert } from "../../components/ui/AlertModal";
import { dashboardService } from "../../services/dashboardService";
import PolicyStatusTracker from "../PolicyStatusTracker/PolicyStatusTracker";

/* =========================================================
   STATUS PILL
========================================================= */
function StatusPill({ status }) {
  if (!status) return null;

  const lower = String(status).toLowerCase();

  const styles =
    lower === "up"
      ? "text-emerald-400 border-emerald-500/40 bg-emerald-500/[0.08]"
      : lower === "down"
      ? "text-rose-400 border-rose-500/40 bg-rose-500/[0.08]"
      : "text-slate-400 border-slate-500/40 bg-slate-500/[0.08]";

  return (
    <span
      className={`shrink-0 px-2 py-[1px] rounded-md text-[10px] font-bold uppercase border ${styles}`}
    >
      {status}
    </span>
  );
}

/* =========================================================
   MULTI SELECT DROPDOWN
========================================================= */
function MultiSelectDropdown({
  values = [],
  onChange,
  options = [],
  placeholder = "Select...",
  disabled = false,
  isDark = false,
  searchable = false,
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const containerRef = useRef(null);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target)
      ) {
        setOpen(false);
        setQuery("");
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const normalizedOptions = (options || [])
    .map((item) => {
      if (typeof item === "string") {
        return { value: item, label: item, status: null };
      }

      const value =
        item?.value ??
        item?.deviceName ??
        item?.device ??
        item?.pcName ??
        item?.computerName ??
        item?.name ??
        "";

      const label =
        item?.label ??
        item?.deviceName ??
        item?.device ??
        item?.pcName ??
        item?.computerName ??
        item?.name ??
        value;

      return {
        value,
        label,
        status: item?.agentStatus ?? item?.status ?? null,
      };
    })
    .filter((item) => item.value !== "");

  const filteredOptions =
    searchable && query
      ? normalizedOptions.filter((option) =>
          String(option.label).toLowerCase().includes(query.toLowerCase())
        )
      : normalizedOptions;

  const allSelected =
    normalizedOptions.length > 0 &&
    normalizedOptions.every((item) => values.includes(item.value));

  const toggleDevice = (deviceValue) => {
    onChange(
      values.includes(deviceValue)
        ? values.filter((value) => value !== deviceValue)
        : [...values, deviceValue]
    );
  };

  const toggleSelectAll = () => {
    onChange(allSelected ? [] : normalizedOptions.map((item) => item.value));
  };

  const upCount = normalizedOptions.filter(
    (option) => String(option.status).toLowerCase() === "up"
  ).length;

  const downCount = normalizedOptions.filter(
    (option) => String(option.status).toLowerCase() === "down"
  ).length;

  return (
    <div ref={containerRef} className="relative w-full">
      <button
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setOpen((prev) => !prev)}
        className={`
          w-full min-h-[42px] flex items-center justify-between
          px-3 py-2.5 rounded-xl text-[13px] text-left border
          disabled:opacity-40 disabled:cursor-not-allowed
          ${
            isDark
              ? "bg-[#111827] border-[#334155] text-slate-200"
              : "bg-white border-slate-300 text-slate-800"
          }
          ${open ? "ring-2 ring-[#7094ff]/20 border-[#7094ff]/60" : ""}
        `}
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
            ? `${values.length} device${values.length !== 1 ? "s" : ""} selected`
            : placeholder}
        </span>

        <ChevronDown
          size={14}
          className={`transition-transform ${open ? "rotate-180" : ""} ${
            isDark ? "text-slate-500" : "text-slate-400"
          }`}
        />
      </button>

      {open && (
        <div
          className={`absolute top-full left-0 right-0 mt-1.5 z-[200] rounded-xl border overflow-hidden shadow-xl ${
            isDark
              ? "bg-[#111827] border-[#334155]"
              : "bg-white border-slate-200"
          }`}
        >
          {searchable && (
            <div
              className={`px-3 py-2 border-b ${
                isDark ? "border-white/[0.06]" : "border-slate-100"
              }`}
            >
              <div className="relative flex items-center">
                <Search
                  size={12}
                  className={`absolute left-2.5 ${
                    isDark ? "text-slate-500" : "text-slate-400"
                  }`}
                />

                <input
                  autoFocus
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search devices..."
                  className={`w-full pl-7 pr-3 py-1.5 text-[12px] rounded-lg outline-none border ${
                    isDark
                      ? "bg-[#111827] border-white/[0.08] text-slate-200"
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

          <div
            className={`px-3 py-2.5 border-b ${
              isDark ? "border-white/[0.06]" : "border-slate-100"
            }`}
          >
            <button
              type="button"
              onClick={toggleSelectAll}
              className={`w-full flex items-center justify-between gap-2 text-left text-[12px] ${
                isDark ? "text-gray-300" : "text-gray-600"
              }`}
            >
              <span className="flex items-center gap-2">
                <span
                  className={`h-4 w-4 rounded border flex items-center justify-center ${
                    allSelected
                      ? "bg-[#7094ff] border-[#7094ff]"
                      : isDark
                      ? "border-slate-500"
                      : "border-slate-300"
                  }`}
                >
                  {allSelected && <Check size={11} className="text-white" />}
                </span>

                {allSelected ? "Deselect all" : "Select all"}
              </span>

              <span className="text-[10px] text-slate-500">
                {upCount} Up / {downCount} Down
              </span>
            </button>
          </div>

          <div className="max-h-52 overflow-y-auto py-1">
            {filteredOptions.length === 0 ? (
              <p className="px-4 py-3 text-[12px] text-center text-slate-500">
                {normalizedOptions.length === 0
                  ? "No devices available"
                  : "No results"}
              </p>
            ) : (
              filteredOptions.map((option, index) => {
                const selected = values.includes(option.value);

                return (
                  <button
                    key={`${option.value}-${index}`}
                    type="button"
                    onClick={() => toggleDevice(option.value)}
                    className={`w-full text-left px-4 py-2.5 text-[13px] flex items-center justify-between gap-2 ${
                      selected
                        ? "text-[#7094ff] bg-[#7094ff]/10"
                        : isDark
                        ? "text-slate-300 hover:bg-white/[0.06]"
                        : "text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    <span className="truncate">{option.label}</span>

                    <span className="flex items-center gap-2">
                      {option.status && (
                        <StatusPill status={option.status} />
                      )}
                      {selected && (
                        <Check size={13} className="text-[#7094ff]" />
                      )}
                    </span>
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

/* =========================================================
   SINGLE SELECT DROPDOWN
========================================================= */
function Dropdown({
  value,
  onChange,
  options = [],
  placeholder = "Select...",
  disabled = false,
  searchable = false,
  error = false,
}) {
  const { isDark } = useTheme();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const containerRef = useRef(null);

  const normalized = options.map((option) =>
    typeof option === "string"
      ? { value: option, label: option, status: null }
      : { status: null, ...option }
  );

  const filtered =
    searchable && query
      ? normalized.filter((option) =>
          String(option.label).toLowerCase().includes(query.toLowerCase())
        )
      : normalized;

  const selected = normalized.find((option) => option.value === value);

  useEffect(() => {
    const handler = (event) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target)
      ) {
        setOpen(false);
        setQuery("");
      }
    };

    if (open) document.addEventListener("mousedown", handler);

    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  const handleSelect = (selectedValue) => {
    onChange(selectedValue);
    setOpen(false);
    setQuery("");
  };

  const triggerBorder = error
    ? "border-rose-500/60"
    : open
    ? "border-[#7094ff]/60"
    : isDark
    ? "border-white/[0.10]"
    : "border-slate-300/70";

  return (
    <div ref={containerRef} className="relative w-full">
      <button
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setOpen((prev) => !prev)}
        className={`w-full min-h-[42px] flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-[13px] text-left border ${triggerBorder} ${
          open ? "ring-2 ring-[#7094ff]/20" : ""
        } ${
          isDark ? "text-slate-200 bg-[#111827]" : "text-slate-800 bg-white"
        } disabled:opacity-40 disabled:cursor-not-allowed`}
      >
        <span
          className={`truncate flex-1 ${
            selected ? "" : isDark ? "text-slate-500" : "text-slate-400"
          }`}
        >
          {selected ? selected.label : placeholder}
        </span>

        <span className="flex items-center gap-2">
          {selected?.status && <StatusPill status={selected.status} />}
          <ChevronDown
            size={12}
            className={`transition-transform ${
              open ? "rotate-180" : ""
            } text-slate-400`}
          />
        </span>
      </button>

      {open && (
        <div
          className={`absolute top-full left-0 right-0 mt-1.5 z-[200] rounded-xl border overflow-hidden shadow-xl ${
            isDark
              ? "bg-[#111827] border-white/[0.10]"
              : "bg-white border-slate-200"
          }`}
        >
          {searchable && (
            <div className="px-3 py-2 border-b border-white/[0.07]">
              <input
                autoFocus
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search..."
                className={`w-full px-3 py-2 text-[12px] rounded-lg outline-none ${
                  isDark
                    ? "bg-[#0b1220] text-slate-200"
                    : "bg-slate-50 text-slate-700"
                }`}
              />
            </div>
          )}

          <div className="max-h-52 overflow-y-auto py-1">
            {filtered.length === 0 ? (
              <p className="px-4 py-3 text-center text-[12px] text-slate-500">
                No results
              </p>
            ) : (
              filtered.map((option, index) => (
                <button
                  key={`${option.value}-${index}`}
                  type="button"
                  onClick={() => handleSelect(option.value)}
                  className={`w-full text-left px-4 py-2.5 text-[13px] flex items-center justify-between gap-2 ${
                    option.value === value
                      ? "text-[#7094ff] bg-[#7094ff]/10"
                      : isDark
                      ? "text-slate-300 hover:bg-white/[0.06]"
                      : "text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  <span className="truncate">{option.label}</span>

                  {option.value === value && (
                    <Check size={13} className="text-[#7094ff]" />
                  )}
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/* =========================================================
   GLASS BUTTON
========================================================= */
function GlassButton({
  children,
  onClick,
  variant = "default",
  className = "",
  disabled = false,
  type = "button",
}) {
  const { isDark } = useTheme();

  const variants = {
    default: {
      className: isDark
        ? "text-slate-300 hover:text-white border-white/[0.10]"
        : "text-slate-600 hover:text-slate-900 border-slate-300/70",
      style: {
        background: isDark
          ? "rgba(255,255,255,0.06)"
          : "rgba(255,255,255,0.65)",
      },
    },
    primary: {
      className: "text-white border-[#7094ff]/40",
      style: {
        background: "rgba(112,148,255,0.85)",
        boxShadow: "0 4px 20px rgba(112,148,255,0.25)",
      },
    },
    tab_active: {
      className: "text-white border-[#7094ff]/40",
      style: { background: "rgba(112,148,255,0.82)" },
    },
    tab_inactive: {
      className: isDark
        ? "text-slate-400 hover:text-white border-transparent"
        : "text-slate-500 hover:text-slate-800 border-transparent",
      style: { background: "transparent" },
    },
    chip_allow: {
      className: "text-emerald-400 border-emerald-500/25",
      style: { background: "rgba(16,185,129,0.12)" },
    },
    chip_prevent: {
      className: "text-rose-400 border-rose-500/25",
      style: { background: "rgba(239,68,68,0.12)" },
    },
  };

  const selectedVariant = variants[variant] || variants.default;

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`flex items-center gap-2 rounded-xl border text-[13px] font-medium transition-all disabled:opacity-40 disabled:cursor-not-allowed ${selectedVariant.className} ${className}`}
      style={selectedVariant.style}
    >
      {children}
    </button>
  );
}

/* =========================================================
   BADGE
========================================================= */
function Badge({ mode }) {
  const normalMode = String(mode || "").toLowerCase();
  const base =
    "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold border";

  if (normalMode === "allow") {
    return (
      <span
        className={`${base} bg-emerald-500/10 text-emerald-500 border-emerald-500/20`}
      >
        <Check size={10} />
        Allow
      </span>
    );
  }

  return (
    <span
      className={`${base} bg-rose-500/10 text-rose-500 border-rose-500/20`}
    >
      <AlertTriangle size={10} />
      Prevent
    </span>
  );
}

/* =========================================================
   GLASS CARD
========================================================= */
function GlassCard({ children, className = "" }) {
  const { isDark } = useTheme();

  return (
    <div
      className={`rounded-2xl border ${className}`}
      style={{
        background: isDark ? "#020617" : "rgba(255,255,255,0.95)",
        borderColor: isDark ? "rgba(255,255,255,0.07)" : "#e2e8f0",
        boxShadow: isDark
          ? "0 4px 24px rgba(0,0,0,0.5)"
          : "0 2px 16px rgba(0,0,0,0.08)",
      }}
    >
      {children}
    </div>
  );
}

/* =========================================================
   ADD FORM
========================================================= */
function AddForm({ branches, onAdd }) {
  const { isDark } = useTheme();

  const [form, setForm] = useState({ branch: "", mode: "" });
  const [submitted, setSubmitted] = useState(false);
  const [fetchedDevices, setFetchedDevices] = useState([]);
  const [selectedDevices, setSelectedDevices] = useState([]);
  const [trackedEventIds, setTrackedEventIds] = useState([]);
  const [isSaving, setIsSaving] = useState(false);

  const [usbVidInput, setUsbVidInput] = useState("");
  const [usbVids, setUsbVids] = useState([]);
  const [usbVidError, setUsbVidError] = useState("");

  const isTracking = trackedEventIds.length > 0;
  const trackerRef = useRef(null);

  useEffect(() => {
    if (isTracking) {
      trackerRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  }, [isTracking]);

  const branchOptions = (branches || [])
    .map((branch) => {
      if (typeof branch === "string" || typeof branch === "number") {
        return { value: String(branch), label: String(branch) };
      }

      const value = branch.branchName || branch.name || branch.branch || "";
      return { value, label: value };
    })
    .filter((branch) => branch.value);

  const deviceOptions = (fetchedDevices || [])
    .map((device) => {
      if (typeof device === "string" || typeof device === "number") {
        return {
          value: String(device),
          label: String(device),
          status: null,
        };
      }

      const value =
        device.ipAddress ||
        device.deviceName ||
        device.hostName ||
        device.device ||
        device.pcName ||
        device.computerName ||
        "";

      return {
        value,
        label: value,
        status: device.agentStatus ?? device.status ?? null,
      };
    })
    .filter((device) => device.value);

  const modeOptions = [
    { value: "Allow", label: "Allow" },
    { value: "Prevent", label: "Prevent" },
  ];

  const isValid =
    Boolean(form.branch) &&
    selectedDevices.length > 0 &&
    Boolean(form.mode) &&
    (form.mode === "Allow" || usbVids.length > 0);

  const labelCls = `
    block text-[11px] font-semibold uppercase tracking-wider mb-1.5
    ${isDark ? "text-slate-500" : "text-slate-400"}
  `;

  /* LOAD DEVICES WHEN BRANCH CHANGES */
  const handleBranchChange = async (branch) => {
    setForm((prev) => ({ ...prev, branch }));
    setSelectedDevices([]);
    setFetchedDevices([]);

    try {
      const response = await dashboardService.getDevicesByBranch(branch);
      setFetchedDevices(response.data || []);
    } catch (error) {
      console.error("Error loading devices:", error);
      setFetchedDevices([]);
    }
  };

  /* ADD USB VID / FULL DEVICE INSTANCE ID */
  const handleAddUsbVid = () => {
    const value = usbVidInput.trim().toUpperCase();

    if (!value) {
      setUsbVidError("Please enter USB VID");
      return;
    }

    const isShortVid = /^[0-9A-F]{4}$/.test(value);
    const isVidFormat = /^VID_[0-9A-F]{4}$/.test(value);

    const isFullDeviceId =
      /^USB\\VID_[0-9A-F]{4}&PID_[0-9A-F]{4}\\[^\\]+$/i.test(value);

    if (!isShortVid && !isVidFormat && !isFullDeviceId) {
      setUsbVidError(
        "Enter XXXX, VID_XXXX or USB\\VID_XXXX&PID_XXXX\\DeviceID"
      );
      return;
    }

    if (usbVids.includes(value)) {
      setUsbVidError("This USB VID is already added");
      return;
    }

    setUsbVids((prev) => [...prev, value]);
    setUsbVidInput("");
    setUsbVidError("");
  };

  /* REMOVE USB VID */
  const handleRemoveUsbVid = (vid) => {
    setUsbVids((prev) => prev.filter((item) => item !== vid));
    setUsbVidError("");
  };

  /* RESET FORM */
  const handleReset = () => {
    setForm({ branch: "", mode: "" });
    setSelectedDevices([]);
    setFetchedDevices([]);
    setUsbVidInput("");
    setUsbVids([]);
    setUsbVidError("");
    setSubmitted(false);
  };

  /* SUBMIT USB BULK POLICY -> POLICY STATUS TRACKER */
  const handleSubmit = async () => {
    setSubmitted(true);

    if (!isValid || isTracking || isSaving) return;

    const payload = {
      branch: form.branch,
      devices: selectedDevices,
      mode: form.mode,
      usbVids: form.mode === "Prevent" ? usbVids : [],
    };

    console.log("USB Bulk Upload payload :", payload);

    setIsSaving(true);

    try {
      const response = await dashboardService.addUsbBulkUpload(payload);

      const body = response?.data;

      const eventIds = Array.isArray(body)
        ? body
        : Array.isArray(body?.data)
        ? body.data
        : Array.isArray(response)
        ? response
        : [];

      if (eventIds.length > 0) {
        setTrackedEventIds(eventIds);
      } else {
        await showAlert({
          icon: "error",
          title: "Policy Failed",
          text: response?.message || "Error sending policy",
          confirmButtonText: "Cancel",
        });
      }
    } catch (error) {
      console.error("Error adding USB bulk policy:", error);

      await showAlert({
        icon: "error",
        title: "Policy Failed",
        text:
          error?.response?.data?.message ||
          error?.message ||
          "Error sending policy",
        confirmButtonText: "Cancel",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleTrackerClose = async () => {
    setTrackedEventIds([]);
    handleReset();

    if (onAdd) await onAdd();
  };

  /* MODE CHANGE */
  const handleModeChange = (value) => {
    setForm((prev) => ({ ...prev, mode: value }));

    if (value === "Allow") {
      setUsbVidInput("");
      setUsbVids([]);
      setUsbVidError("");
    }
  };

  return (
    <>
      <GlassCard className="p-6 mb-5">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5 mb-6">
          {/* BRANCH */}
          <div>
            <label className={labelCls}>
              Branch Name <span className="text-rose-500">*</span>
            </label>

            <Dropdown
              value={form.branch}
              onChange={handleBranchChange}
              options={branchOptions}
              placeholder="Select Branch"
              searchable
              error={submitted && !form.branch}
            />

            {submitted && !form.branch && (
              <p className="text-[10px] text-rose-500 mt-1">Required</p>
            )}
          </div>

          {/* DEVICE */}
          <div>
            <label className={labelCls}>
              Device Name <span className="text-rose-500">*</span>
            </label>

            <MultiSelectDropdown
              values={selectedDevices}
              onChange={setSelectedDevices}
              options={deviceOptions}
              placeholder={form.branch ? "Select Device" : "Select branch first"}
              disabled={!form.branch}
              isDark={isDark}
              searchable
            />

            {submitted && selectedDevices.length === 0 && (
              <p className="text-[10px] text-rose-500 mt-1">
                Select at least one device
              </p>
            )}
          </div>

          {/* MODE */}
          <div>
            <label className={labelCls}>
              Mode of Access <span className="text-rose-500">*</span>
            </label>

            <Dropdown
              value={form.mode}
              onChange={handleModeChange}
              options={modeOptions}
              placeholder="Select Mode"
              error={submitted && !form.mode}
            />

            {submitted && !form.mode && (
              <p className="text-[10px] text-rose-500 mt-1">Required</p>
            )}
          </div>

          {/* USB VID - ONLY FOR PREVENT */}
          {form.mode === "Prevent" && (
            <div>
              <label className={labelCls}>
                USB VID / Device ID <span className="text-rose-500">*</span>
              </label>

              <div className="relative flex items-center">
                <input
                  type="text"
                  value={usbVidInput}
                  maxLength={255}
                  onChange={(event) => {
                    setUsbVidInput(event.target.value);
                    setUsbVidError("");
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      handleAddUsbVid();
                    }
                  }}
                  placeholder="USB\VID_346D&PID_5678\DeviceID"
                  className={`w-full h-[42px] px-3 pr-11 rounded-xl text-[13px] outline-none border transition-all focus:ring-2 focus:ring-[#7094ff]/20 ${
                    isDark
                      ? "bg-[#111827] border-[#334155] text-slate-200 placeholder-slate-500"
                      : "bg-white border-slate-300 text-slate-800 placeholder-slate-400"
                  }`}
                />

                <button
                  type="button"
                  onClick={handleAddUsbVid}
                  className="absolute right-2 w-6 h-6 rounded-md flex items-center justify-center bg-[#7094ff]/30 text-[#7094ff] hover:bg-[#7094ff] hover:text-white transition-all"
                  title="Add USB VID"
                >
                  <Plus size={15} />
                </button>
              </div>

              <div className="flex justify-between items-center mt-1">
                <span className="text-[10px] text-rose-500">
                  {usbVidError ||
                    (submitted && usbVids.length === 0
                      ? "Add at least one USB VID"
                      : "")}
                </span>

                <span className="text-[10px] text-[#7094ff]">
                  {usbVids.length} USB VID(s) added
                </span>
              </div>

              {usbVids.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {usbVids.map((vid) => (
                    <span
                      key={vid}
                      className="flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-semibold bg-[#7094ff]/10 text-[#7094ff] border border-[#7094ff]/20"
                    >
                      <span className="break-all">{vid}</span>

                      <button
                        type="button"
                        onClick={() => handleRemoveUsbVid(vid)}
                        className="hover:text-rose-500 shrink-0"
                        title="Remove VID"
                      >
                        <X size={11} />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-3">
          <GlassButton
            onClick={handleReset}
            disabled={isTracking || isSaving}
            variant="default"
            className="px-4 py-2"
          >
            <RotateCcw size={13} />
            Reset
          </GlassButton>

          <GlassButton
            onClick={handleSubmit}
            disabled={isTracking || isSaving}
            variant="primary"
            className="px-5 py-2 font-semibold"
          >
            <Plus size={13} />
            {isSaving || isTracking ? "Processing..." : "Submit"}
          </GlassButton>
        </div>
      </GlassCard>

      {isTracking && (
        <div
          ref={trackerRef}
          className="mb-5 scroll-mt-5"
          style={{
            boxShadow: isDark
              ? "0 4px 24px rgba(0,0,0,0.5)"
              : "0 2px 16px rgba(0,0,0,0.08)",
          }}
        >
          <PolicyStatusTracker
            title="USB Bulk VID Policy"
            eventIds={trackedEventIds}
            onClose={handleTrackerClose}
          />
        </div>
      )}
    </>
  );
}

/* =========================================================
   POLICY TABLE
========================================================= */
function PolicyTable({ policies, onDelete }) {
  const { isDark } = useTheme();
  const [search, setSearch] = useState("");
  const [filterMode, setFilterMode] = useState("");

  const safePolicies = Array.isArray(policies) ? policies : [];

  const filtered = safePolicies.filter((policy) => {
    const query = search.toLowerCase();

    const branch = String(policy.branchName || "");
    const ip = String(policy.ipAddress || "");
    const device = String(policy.deviceName || "");
    const mode = String(policy.modeAccess || policy.usbMode || "");
    const created = String(policy.ctime || policy.uploadTime || "");

    const vids = Array.isArray(policy.usbVids)
      ? policy.usbVids.join(",")
      : String(policy.usbVids || policy.usbVidList || "");

    return (
      (!query ||
        branch.toLowerCase().includes(query) ||
        ip.toLowerCase().includes(query) ||
        device.toLowerCase().includes(query) ||
        mode.toLowerCase().includes(query) ||
        created.toLowerCase().includes(query) ||
        vids.toLowerCase().includes(query)) &&
      (!filterMode || mode.toLowerCase() === filterMode.toLowerCase())
    );
  });

  const thCls = `
    text-left text-[10px] font-semibold uppercase tracking-wider
    px-3 py-3 whitespace-nowrap sticky top-0 z-20
    ${
      isDark
        ? "text-slate-500 border-b border-white/[0.07]"
        : "text-slate-400 border-b border-slate-100"
    }
  `;

  const tdCls = `
    px-3 py-3 text-[11px] whitespace-nowrap
    ${isDark ? "text-slate-300" : "text-slate-700"}
  `;

  const filterOptions = [
    { value: "", label: "All" },
    { value: "Allow", label: "Allow" },
    { value: "Prevent", label: "Prevent" },
  ];

  return (
    <GlassCard className="overflow-hidden">
      <div
        className={`flex items-center justify-between gap-3 px-5 py-3 border-b ${
          isDark ? "border-white/[0.06]" : "border-slate-100"
        }`}
      >
        <div className="flex items-center gap-2">
          <ShieldCheck size={14} className="text-[#7094ff]" />

          <span
            className={`text-[13px] font-semibold ${
              isDark ? "text-slate-200" : "text-slate-700"
            }`}
          >
            USB Policies
          </span>

          <span className="px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-[#7094ff]/15 text-[#7094ff] border border-[#7094ff]/20">
            {filtered.length}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div
            className={`relative flex items-center rounded-lg border ${
              isDark
                ? "border-white/[0.08]"
                : "border-slate-200/80"
            }`}
          >
            <Search size={12} className="absolute left-2.5 text-slate-400" />

            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search..."
              className={`bg-transparent pl-7 pr-2.5 py-1.5 outline-none w-36 text-[11px] ${
                isDark
                  ? "text-slate-300 placeholder-slate-600"
                  : "text-slate-700 placeholder-slate-400"
              }`}
            />
          </div>

          <div className="w-28">
            <Dropdown
              value={filterMode}
              onChange={setFilterMode}
              options={filterOptions}
              placeholder="All Modes"
            />
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div
          className={`py-12 text-center text-[12px] ${
            isDark ? "text-slate-600" : "text-slate-400"
          }`}
        >
          No USB policies found.
        </div>
      ) : (
        <div className="w-full overflow-x-auto overflow-y-auto max-h-[440px]">
          <table className="w-full min-w-[1250px] table-fixed">
            <thead>
              <tr>
                <th className={`${thCls} w-[6%]`}>SR NO</th>
                <th className={`${thCls} w-[15%]`}>BRANCH</th>
                <th className={`${thCls} w-[16%]`}>IP ADDRESS</th>
                <th className={`${thCls} w-[17%]`}>DEVICE</th>
                <th className={`${thCls} w-[12%]`}>MODE</th>
                <th className={`${thCls} w-[16%]`}>USB VID</th>
                <th className={`${thCls} w-[12%]`}>CREATED TIME</th>
                {/* <th className={`${thCls} w-[6%] text-right`}>ACTION</th> */}
              </tr>
            </thead>

            <tbody>
              {filtered.map((policy, index) => {
                const vids = Array.isArray(policy.usbVids)
                  ? policy.usbVids.join(", ")
                  : policy.usbVids || policy.usbVidList || "N/A";

                return (
                  <tr
                    key={`${policy.branchName || "branch"}-${policy.ipAddress || "ip"}-${index}`}
                    className={`border-b last:border-b-0 ${
                      isDark
                        ? "border-white/[0.045] hover:bg-white/[0.025]"
                        : "border-slate-100 hover:bg-slate-50/60"
                    }`}
                  >
                    <td className={tdCls}>{index + 1}</td>

                    <td className={tdCls}>
                      {policy.branchName || "N/A"}
                    </td>

                    <td className={`${tdCls} font-mono`}>
                      {policy.ipAddress || "N/A"}
                    </td>

                    <td className={tdCls}>
                      {policy.deviceName || "N/A"}
                    </td>

                    <td className={tdCls}>
                      <Badge mode={policy.modeAccess || policy.usbMode} />
                    </td>

                    <td className={`${tdCls} font-mono whitespace-normal break-all`}>
                      {vids}
                    </td>

                    <td className={tdCls}>
                      {policy.ctime || policy.uploadTime || "N/A"}
                    </td>

                    {/* <td className={`${tdCls} text-right`}>
                      <button
                        type="button"
                        onClick={() => onDelete(policy)}
                        className="w-6 h-6 rounded-md flex items-center justify-center ml-auto text-slate-500 hover:text-rose-500 hover:bg-rose-500/10"
                        title="Remove from displayed list"
                      >
                        <Trash2 size={12} />
                      </button>
                    </td> */}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </GlassCard>
  );
}

/* =========================================================
   TAB BAR
========================================================= */
function TabBar({ active, onChange }) {
  const tabs = [
    { id: "add", label: "Add Policy", icon: Plus },
    { id: "view", label: "View Policies", icon: Eye },
  ];

  return (
    <div className="inline-flex items-center gap-1.5 rounded-2xl p-1.5 mb-6 border border-white/[0.07] bg-[#020617]">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = active === tab.id;

        return (
          <GlassButton
            key={tab.id}
            onClick={() => onChange(tab.id)}
            variant={isActive ? "tab_active" : "tab_inactive"}
            className="px-5 py-2.5 font-semibold"
          >
            <Icon size={14} />
            {tab.label}
          </GlassButton>
        );
      })}
    </div>
  );
}

/* =========================================================
   MAIN USB EXTRA PAGE
========================================================= */
export default function USBExtra() {
  const { isDark } = useTheme();

  const [tab, setTab] = useState("add");
  const [policies, setPolicies] = useState([]);
  const [branches, setBranches] = useState([]);

  /* LOAD BRANCHES AND USB BULK UPLOAD DETAILS */
  const loadPageData = async () => {
    try {
      const [allBranches, usbPolicies] = await Promise.all([
        dashboardService.getBranch(),
        dashboardService.getUsbBulkUploadDetails(),
      ]);

      console.log("Branches:", allBranches.data);
      console.log("USB Bulk Upload Details:", usbPolicies.data);

      setBranches(
        Array.isArray(allBranches.data) ? allBranches.data : []
      );

      setPolicies(
        Array.isArray(usbPolicies.data) ? usbPolicies.data : []
      );
    } catch (error) {
      console.error("Error loading USB protection data:", error);
      setPolicies([]);
      setBranches([]);
    }
  };

  /* LOAD DATA WHEN PAGE OPENS */
  useEffect(() => {
    loadPageData();
  }, []);

  /* REMOVE ROW FROM DISPLAYED LIST ONLY */
  const handleDelete = (selectedPolicy) => {
    setPolicies((prev) =>
      prev.filter((policy) => policy !== selectedPolicy)
    );
  };

  /* REFRESH AFTER SUCCESSFUL POLICY SUBMISSION */
  const handleAdd = async () => {
    await loadPageData();
    setTab("view");
  };

  /* ALLOWED POLICY COUNT */
  const allowedCount = policies.filter(
    (policy) =>
      String(policy.modeAccess || policy.usbMode || "").toLowerCase() ===
      "allow"
  ).length;

  /* PREVENTED POLICY COUNT */
  const preventedCount = policies.filter(
    (policy) =>
      String(policy.modeAccess || policy.usbMode || "").toLowerCase() ===
      "prevent"
  ).length;

  return (
    <div className="w-full">
      {/* PAGE HEADER */}
      <div className="flex items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0"
            style={{
              background: "rgba(112,148,255,0.15)",
              border: "1px solid rgba(112,148,255,0.25)",
              backdropFilter: "blur(12px)",
            }}
          >
            <Printer size={18} className="text-[#7094ff]" />
          </div>

          <div className="min-w-0">
            <h2
              className={`font-display font-bold text-lg leading-tight ${
                isDark ? "text-slate-100" : "text-slate-800"
              }`}
            >
              USB Bulk VID Management
            </h2>

            <p
              className={`text-[11px] mt-0.5 ${
                isDark ? "text-slate-500" : "text-slate-400"
              }`}
            >
              Manage USB access policies across endpoints
            </p>
          </div>
        </div>

        {/* POLICY COUNTS */}
        <div className="flex items-center justify-end gap-2 shrink-0">
          <GlassButton
            variant="chip_allow"
            className="px-3 py-1.5 text-[11px] font-semibold cursor-default"
          >
            {allowedCount} Allowed
          </GlassButton>

          <GlassButton
            variant="chip_prevent"
            className="px-3 py-1.5 text-[11px] font-semibold cursor-default"
          >
            {preventedCount} Prevented
          </GlassButton>
        </div>
      </div>

      {/* TABS */}
      <TabBar active={tab} onChange={setTab} />

      {/* ADD POLICY */}
      {tab === "add" && (
        <AddForm
          branches={branches}
          onAdd={handleAdd}
        />
      )}

      {/* VIEW POLICIES */}
      {tab === "view" && (
        <PolicyTable
          policies={policies}
          onDelete={handleDelete}
        />
      )}
    </div>
  );
}
