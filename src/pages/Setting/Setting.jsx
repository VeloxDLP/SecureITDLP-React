
import React, { useState, useRef, useEffect } from "react";

import {
  UserRound,
  Users,
  Mail,
  Phone,
  ChevronDown,
  Lock,
  X,
  Search,
  Check,
  Edit,
  Trash2,
  Monitor,
  Usb,
  Globe,
  Printer,
  FileText,
  HardDrive,
  Network,
  Settings,
  ShieldCheck,
} from "lucide-react";

import { dashboardService } from "../../services/dashboardService";
import { alert as showAlert } from "../../components/ui/AlertModal";
import { useTheme } from "../../context/ThemeContext";

/* =========================================================
   GLASS BUTTON
========================================================= */

const GlassButton = ({
  children,
  onClick,
  variant = "default",
  className = "",
  disabled = false,
}) => {
  const { isDark } = useTheme();

  const variants = {
    default: isDark
      ? "text-slate-300 border-white/10 hover:border-white/20 hover:bg-white/[0.06]"
      : "text-slate-700 border-slate-300 hover:border-slate-400 hover:bg-slate-100",

    primary:
      "text-white border-indigo-500/50 bg-indigo-500 hover:bg-indigo-600 shadow-md shadow-indigo-500/20",

    tab_active:
      "text-white border-indigo-500 bg-indigo-600 shadow-md shadow-indigo-500/20",

    tab_inactive: isDark
      ? "text-slate-400 border-transparent hover:text-white hover:bg-white/[0.06]"
      : "text-slate-500 border-transparent hover:text-indigo-600 hover:bg-indigo-50",
  };

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`
        inline-flex items-center justify-center gap-2
        rounded-xl border px-5 py-2.5
        font-semibold text-[13px]
        transition-all duration-200
        disabled:opacity-50 disabled:cursor-not-allowed
        ${variants[variant]}
        ${className}
      `}
    >
      {children}
    </button>
  );
};

/* =========================================================
   CUSTOM DROPDOWN
========================================================= */

function Dropdown({
  value,
  onChange,
  options,
  placeholder = "Select...",
  disabled = false,
  error = false,
  multiple = false,
}) {
  const { isDark } = useTheme();

  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  const normalised = options.map((o) =>
    typeof o === "string" ? { value: o, label: o } : o
  );

  const selected = normalised.find((o) => o.value === value);

  useEffect(() => {
    const handler = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };

    if (open) document.addEventListener("mousedown", handler);

    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  const handleSelect = (val) => {
    if (multiple) {
      const currentValues = value
        ? value.split(",").filter(Boolean)
        : [];

      if (currentValues.includes(val)) {
        onChange(
          currentValues.filter((item) => item !== val).join(",")
        );
      } else {
        onChange([...currentValues, val].join(","));
      }
    } else {
      onChange(val);
      setOpen(false);
    }
  };

  const triggerBorder = error
    ? "border-rose-500"
    : open
    ? "border-indigo-500"
    : isDark
    ? "border-slate-700"
    : "border-slate-300";

  const selectedText = multiple
    ? value
      ? normalised
          .filter((o) => value.split(",").includes(o.value))
          .map((o) => o.label)
          .join(", ")
      : placeholder
    : selected
    ? selected.label
    : placeholder;

  return (
    <div ref={containerRef} className="relative w-full">
      <button
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setOpen(!open)}
        className={`
          w-full min-h-11 flex items-center justify-between gap-2
          px-4 py-2.5 rounded-xl text-[13px] text-left
          border transition-all duration-200 outline-none
          disabled:opacity-40 disabled:cursor-not-allowed
          ${triggerBorder}
          ${open ? "ring-2 ring-indigo-500/20" : ""}
          ${
            isDark
              ? "text-slate-200 bg-[#111827]"
              : "text-slate-800 bg-white"
          }
        `}
      >
        <span className="truncate">{selectedText}</span>

        <ChevronDown
          size={14}
          className={`
            flex-shrink-0 transition-transform duration-200
            ${open ? "rotate-180" : ""}
            ${isDark ? "text-slate-500" : "text-slate-400"}
          `}
        />
      </button>

      {open && (
        <div
          className={`
            absolute top-full left-0 right-0 mt-1.5 z-[300]
            rounded-xl border overflow-hidden
            shadow-[0_16px_48px_rgba(0,0,0,0.20)]
            ${
              isDark
                ? "border-slate-700 bg-[#111827]"
                : "border-slate-200 bg-white"
            }
          `}
        >
          <div className="max-h-52 overflow-y-auto py-1">
            {normalised.map((o) => {
              const isSelected = multiple
                ? value?.split(",").filter(Boolean).includes(o.value)
                : o.value === value;

              return (
                <button
                  key={o.value}
                  type="button"
                  onClick={() => handleSelect(o.value)}
                  className={`
                    w-full text-left px-4 py-2.5 text-[13px]
                    flex items-center justify-between gap-2
                    transition-colors duration-100
                    ${
                      isSelected
                        ? "text-indigo-600 bg-indigo-50 dark:text-indigo-400 dark:bg-indigo-500/10"
                        : isDark
                        ? "text-slate-300 hover:bg-white/[0.06]"
                        : "text-slate-600 hover:bg-slate-100"
                    }
                  `}
                >
                  {o.label}

                  {isSelected && (
                    <Check
                      size={13}
                      className="text-indigo-500 flex-shrink-0"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

/* =========================================================
   MODULE CARD
========================================================= */

const ModuleCard = ({ opt, selected, onClick, isDark }) => {
  const Icon = opt.icon;

  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-xl p-3 text-left transition-all duration-200"
      style={{
        background: selected
          ? isDark
            ? "rgba(99,102,241,0.12)"
            : "#eef2ff"
          : isDark
          ? "rgba(15,23,42,0.4)"
          : "#ffffff",

        border: selected
          ? "1px solid rgba(99,102,241,0.65)"
          : isDark
          ? "1px solid rgba(148,163,184,0.18)"
          : "1px solid #e2e8f0",

        boxShadow: selected
          ? "0 0 0 2px rgba(99,102,241,0.10)"
          : "none",
      }}
    >
      <div className="flex items-start gap-3">
        <div
          className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{
            background: isDark ? "rgba(99,102,241,0.15)" : "#e0e7ff",
            border: "1px solid rgba(99,102,241,0.25)",
          }}
        >
          <Icon size={15} className="text-indigo-500" />
        </div>

        <div className="flex-1 min-w-0">
          <p
            className={`text-[12px] font-semibold ${
              isDark ? "text-slate-200" : "text-slate-800"
            }`}
          >
            {opt.label}
          </p>

          <p
            className={`text-[10px] mt-0.5 ${
              isDark ? "text-slate-500" : "text-slate-500"
            }`}
          >
            {opt.desc}
          </p>
        </div>

        <div
          className="w-5 h-5 rounded-md flex items-center justify-center flex-shrink-0 mt-0.5"
          style={{
            border: selected
              ? "1px solid #6366f1"
              : isDark
              ? "1px solid rgba(148,163,184,0.4)"
              : "1px solid #cbd5e1",
            background: selected ? "#6366f1" : "transparent",
          }}
        >
          {selected && <Check size={12} className="text-white" />}
        </div>
      </div>
    </button>
  );
};

/* =========================================================
   MAIN SETTING COMPONENT
========================================================= */

function Setting() {
  const { isDark } = useTheme();

  const [view, setView] = useState("create");

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    userName: "",
    contactNumber: "",
    userType: "",
    password: "",
    confirmPassword: "",
    scopedata: "",
  });

  const [users, setUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedScopes, setSelectedScopes] = useState([]);
  const [editingUser, setEditingUser] = useState(null);
  const [savingScope, setSavingScope] = useState(false);

  /* =========================================================
     THEME COLORS
  ========================================================= */

  const pageStyle = {
    background: isDark ? "#070614" : "#f8fafc",
    color: isDark ? "#f8fafc" : "#0f172a",
  };

  const cardStyle = {
    background: isDark ? "#020617" : "#ffffff",
    border: isDark
      ? "1px solid #1e293b"
      : "1px solid #e2e8f0",
  };

  const innerCardStyle = {
    background: isDark ? "#020617" : "#ffffff",
    border: isDark
      ? "1px solid rgba(148,163,184,0.18)"
      : "1px solid #e2e8f0",
  };

  const inputClass = `
    w-full h-11 px-4 py-2.5 rounded-xl text-[13px]
    border outline-none transition-all duration-200
    ${
      isDark
        ? "text-slate-200 border-slate-700 bg-[#111827] placeholder:text-slate-500 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
        : "text-slate-800 border-slate-300 bg-white placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
    }
  `;

  const inputWithIconClass = `${inputClass} pl-10`;

  const labelClass = `
    block text-[11px] font-semibold uppercase tracking-wider mb-1.5
    ${isDark ? "text-slate-400" : "text-slate-600"}
  `;

  const primaryText = isDark ? "text-slate-100" : "text-slate-900";
  const secondaryText = isDark ? "text-slate-400" : "text-slate-600";
  const mutedText = isDark ? "text-slate-500" : "text-slate-500";

  /* =========================================================
     MODULE OPTIONS
  ========================================================= */

  const ScopeValue = [
    { value: "/app-control", label: "Application Control" },
    { value: "/DriveControl", label: "Drive Control" },
    { value: "/DataClassification", label: "Data Classification" },
    { value: "/NetworkPolicy", label: "Network Control" },
    { value: "/PrinterControl", label: "Printer Control" },
    { value: "/usb", label: "USB Control" },
    { value: "/devices", label: "View Device" },
    { value: "/web", label: "Website Control" },
    { value: "/OSDashboard", label: "OS Dashboard" },
    { value: "/SelfProtection", label: "Self Protection" },
    { value: "/UsbEncryption", label: "USB Encryption" },
    { value: "/Reports", label: "Reports" },
    { value: "/Setting", label: "Setting" },
  ];

  const ModuleScope = [
    {
      value: "/app-control",
      label: "Application Control",
      desc: "Manage application permissions",
      icon: Monitor,
    },
    {
      value: "/usb",
      label: "USB Protection",
      desc: "Control USB device access",
      icon: Usb,
    },
    {
      value: "/web",
      label: "Website Control",
      desc: "Block or allow websites",
      icon: Globe,
    },
    {
      value: "/PrinterControl",
      label: "Printer Control",
      desc: "Manage printer access and usage",
      icon: Printer,
    },
    {
      value: "/DataClassification",
      label: "Data Classification",
      desc: "Classify and protect sensitive data",
      icon: FileText,
    },
    {
      value: "/DriveControl",
      label: "Drive Control",
      desc: "Manage drive access and permissions",
      icon: HardDrive,
    },
    {
      value: "/NetworkPolicy",
      label: "Network Policy",
      desc: "Configure network access rules",
      icon: Network,
    },
    {
      value: "/OSDashboard",
      label: "OS Dashboard",
      desc: "View operating system information",
      icon: Monitor,
    },
    {
      value: "/SelfProtection",
      label: "Self Protection",
      desc: "Manage self protection settings",
      icon: ShieldCheck,
    },
    {
      value: "/UsbEncryption",
      label: "USB Encryption",
      desc: "Manage USB encryption",
      icon: Usb,
    },
    {
      value: "/devices",
      label: "View Device",
      desc: "Monitor and manage devices",
      icon: Monitor,
    },
    {
      value: "/Reports",
      label: "Report",
      desc: "View and manage system reports",
      icon: FileText,
    },
    {
      value: "/Setting",
      label: "Setting",
      desc: "Configure system settings",
      icon: Settings,
    },
  ];

  const INCIDENT_USER_SCOPES = ["/Reports", "/Setting"];

  const policyModules = ModuleScope.filter(
    (m) => !INCIDENT_USER_SCOPES.includes(m.value)
  );

  const incidentModules = ModuleScope.filter((m) =>
    INCIDENT_USER_SCOPES.includes(m.value)
  );

  const userTypeOptions = [
    { value: "ADMIN", label: "ADMIN" },
    { value: "SUPERADMIN", label: "SUPERADMIN" },
    { value: "USER", label: "USER" },
  ];

  /* =========================================================
     LOCK SCREEN WHEN MODAL IS OPEN
  ========================================================= */

  useEffect(() => {
    if (editModalOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }

    return () => {
      document.body.style.overflow = "";
    };
  }, [editModalOpen]);

  /* =========================================================
     FETCH USERS
  ========================================================= */

  useEffect(() => {
    if (view !== "list") return;

    let isCancelled = false;

    const fetchUsers = async () => {
      setLoadingUsers(true);

      try {
        const res = await dashboardService.GetApplicationUser();

        let data = [];

        if (Array.isArray(res)) data = res;
        else if (Array.isArray(res?.data)) data = res.data;
        else if (Array.isArray(res?.data?.data)) data = res.data.data;
        else if (Array.isArray(res?.data?.users)) data = res.data.users;
        else if (Array.isArray(res?.data?.result)) data = res.data.result;
        else if (Array.isArray(res?.users)) data = res.users;
        else if (Array.isArray(res?.result)) data = res.result;

        if (!isCancelled) setUsers(data);
      } catch (err) {
        if (!isCancelled) {
          showAlert({
            icon: "error",
            title: "Failed to load users",
            text:
              err.response?.data?.message ||
              err.message ||
              "Something went wrong",
            confirmButtonText: "OK",
          });
        }
      } finally {
        if (!isCancelled) setLoadingUsers(false);
      }
    };

    fetchUsers();

    return () => {
      isCancelled = true;
    };
  }, [view]);

  /* =========================================================
     INPUT HANDLER
  ========================================================= */

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const resetForm = () => {
    setFormData({
      firstName: "",
      lastName: "",
      email: "",
      userName: "",
      contactNumber: "",
      userType: "",
      password: "",
      confirmPassword: "",
      scopedata: "",
    });
  };

  /* =========================================================
     CREATE USER
  ========================================================= */

  const handleCreateUser = async () => {
    const { userName, password, confirmPassword } = formData;

    if (!userName || !password || !confirmPassword) {
      showAlert({
        icon: "error",
        title: "Invalid fields",
        text: "All fields are required",
        confirmButtonText: "Cancel",
      });
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(formData.email)) {
      showAlert({
        icon: "error",
        title: "Invalid Email",
        text: "Please enter a valid email address",
        confirmButtonText: "Cancel",
      });
      return;
    }

    const phoneRegex = /^[6-9]\d{9}$/;

    if (!phoneRegex.test(formData.contactNumber)) {
      showAlert({
        icon: "error",
        title: "Invalid Contact Number",
        text: "Please enter a valid 10-digit mobile number",
        confirmButtonText: "Cancel",
      });
      return;
    }

    if (password !== confirmPassword) {
      showAlert({
        icon: "error",
        title: "Incorrect Password",
        text: "Password is not matching",
        confirmButtonText: "Cancel",
      });
      return;
    }

    const requestData = {
      name: formData.firstName,
      last_name: formData.lastName,
      username: formData.userName,
      email: formData.email,
      contact_no: formData.contactNumber,
      password: formData.password,
      account_status: "ACTIVE",
      role: formData.userType,
      scope: formData.scopedata,
    };

    try {
      await dashboardService.CreateApplicationUser(requestData);

      await showAlert({
        icon: "success",
        title: "User Saved",
        text: "User Creation successful",
        timer: 2500,
        timerProgressBar: true,
        showConfirmButton: true,
      });

      resetForm();
    } catch (err) {
      showAlert({
        icon: "error",
        title: "Username Unavailable",
        text:
          err.response?.data?.message ||
          err.message ||
          "User already exists",
        confirmButtonText: "Cancel",
      });
    }
  };

  /* =========================================================
     EDIT USER / PARSE SCOPE
  ========================================================= */

  const parseScope = (scope) => {
    const raw = Array.isArray(scope)
      ? scope
      : String(scope ?? "").split(",");

    const wanted = new Set(
      raw
        .map((s) => String(s).trim().toLowerCase())
        .filter(Boolean)
    );

    return ModuleScope.filter((m) =>
      wanted.has(m.value.toLowerCase())
    ).map((m) => m.value);
  };

  const handleEditUser = (user) => {
    setEditingUser(user);
    setSelectedScopes(parseScope(user?.scope));
    setEditModalOpen(true);
  };

  const handleCloseEditModal = () => {
    setEditModalOpen(false);
    setEditingUser(null);
    setSelectedScopes([]);
  };

  /* =========================================================
     SAVE SCOPE
  ========================================================= */

  const handleSaveScope = async () => {
    if (!editingUser?.username || savingScope) return;

    const orderedScopes = ModuleScope
      .map((m) => m.value)
      .filter((v) => selectedScopes.includes(v));

    const payload = {
      username: editingUser.username,
      scope: orderedScopes.join(","),
    };

    setSavingScope(true);

    try {
      const res = await dashboardService.updateUserscope(payload);

      if (res?.success === false) {
        throw new Error(
          res?.data || res?.message || "Could not update scope"
        );
      }

      setUsers((prev) =>
        prev.map((u) =>
          u.username === payload.username
            ? { ...u, scope: payload.scope }
            : u
        )
      );

      handleCloseEditModal();

      await showAlert({
        icon: "success",
        title: "Scope Updated",
        text: `Scope updated for ${payload.username}`,
        timer: 2000,
        timerProgressBar: true,
      });
    } catch (err) {
      console.error("Error updating scope:", err);

      showAlert({
        icon: "error",
        title: "Update Failed",
        text:
          err?.response?.data?.data ||
          err?.response?.data?.message ||
          err?.message ||
          "Could not update scope",
        confirmButtonText: "Cancel",
      });
    } finally {
      setSavingScope(false);
    }
  };

  /* =========================================================
     SCOPE TOGGLES
  ========================================================= */

  const toggleScope = (value) => {
    setSelectedScopes((prev) =>
      prev.includes(value)
        ? prev.filter((v) => v !== value)
        : [...prev, value]
    );
  };

  const toggleSelectAllScopes = () => {
    setSelectedScopes((prev) =>
      prev.length === ModuleScope.length
        ? []
        : ModuleScope.map((s) => s.value)
    );
  };

  /* =========================================================
     DELETE USER
  ========================================================= */

  const handleDeleteUser = async (user) => {
    const confirmed = window.confirm(
      `Delete user "${user.username || user.name || ""}"?`
    );

    if (!confirmed) return;

    try {
      setUsers((prev) =>
        prev.filter(
          (u) => (u.id ?? u._id) !== (user.id ?? user._id)
        )
      );

      await showAlert({
        icon: "success",
        title: "User Deleted",
        text: "User removed successfully",
        timer: 2000,
        timerProgressBar: true,
      });
    } catch (err) {
      showAlert({
        icon: "error",
        title: "Delete Failed",
        text: err.message || "Could not delete user",
        confirmButtonText: "OK",
      });
    }
  };

  /* =========================================================
     SEARCH USERS
  ========================================================= */

  const filteredUsers = users.filter((u) => {
    const q = searchTerm.trim().toLowerCase();

    if (!q) return true;

    return (
      String(u.username || "").toLowerCase().includes(q) ||
      String(
        u.firstName || u.first_name || u.name || ""
      ).toLowerCase().includes(q) ||
      String(u.lastName || u.last_name || "").toLowerCase().includes(q) ||
      String(u.role || "").toLowerCase().includes(q) ||
      String(
        u.account_status || u.status || ""
      ).toLowerCase().includes(q)
    );
  });

  const tabs = [
    {
      id: "create",
      label: "Create User",
      icon: <UserRound size={16} />,
    },
    {
      id: "list",
      label: "View User",
      icon: <Users size={16} />,
    },
  ];

  /* =========================================================
     RENDER
  ========================================================= */

  return (
    <div
      className="min-h-screen w-full p-4 md:p-6 transition-colors duration-200"
      style={pageStyle}
    >
      {/* =====================================================
          TOP TABS
      ===================================================== */}

      <div
        className="mb-6 rounded-2xl border p-4 transition-colors duration-200"
        style={cardStyle}
      >
        <div className="flex flex-wrap gap-3">
          {tabs.map((t) => (
            <GlassButton
              key={t.id}
              onClick={() => setView(t.id)}
              variant={
                view === t.id ? "tab_active" : "tab_inactive"
              }
            >
              {t.icon}
              {t.label}
            </GlassButton>
          ))}
        </div>
      </div>

      {/* =====================================================
          CREATE USER
      ===================================================== */}

      {view === "create" ? (
        <div
          className="rounded-2xl border p-4 md:p-6 transition-colors duration-200"
          style={cardStyle}
        >
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* FIRST NAME */}

            <div>
              <label className={labelClass}>First Name</label>

              <div className="relative">
                <UserRound
                  size={18}
                  className={`absolute left-3.5 top-1/2 -translate-y-1/2 ${mutedText}`}
                />

                <input
                  type="text"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleInputChange}
                  placeholder="Enter first name"
                  className={inputWithIconClass}
                />
              </div>
            </div>

            {/* LAST NAME */}

            <div>
              <label className={labelClass}>Last Name</label>

              <div className="relative">
                <UserRound
                  size={18}
                  className={`absolute left-3.5 top-1/2 -translate-y-1/2 ${mutedText}`}
                />

                <input
                  type="text"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleInputChange}
                  placeholder="Enter last name"
                  className={inputWithIconClass}
                />
              </div>
            </div>
          </div>

          {/* EMAIL AND USERNAME */}

          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div>
              <label className={labelClass}>Email Address</label>

              <div className="relative">
                <Mail
                  size={18}
                  className={`absolute left-3.5 top-1/2 -translate-y-1/2 ${mutedText}`}
                />

                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="Enter email address"
                  className={inputWithIconClass}
                />
              </div>
            </div>

            <div>
              <label className={labelClass}>User Name</label>

              <div className="relative">
                <UserRound
                  size={18}
                  className={`absolute left-3.5 top-1/2 -translate-y-1/2 ${mutedText}`}
                />

                <input
                  type="text"
                  name="userName"
                  value={formData.userName}
                  onChange={handleInputChange}
                  placeholder="Enter username"
                  className={inputWithIconClass}
                />
              </div>
            </div>

            {/* CONTACT NUMBER */}

            <div>
              <label className={labelClass}>Contact Number</label>

              <div className="relative">
                <Phone
                  size={18}
                  className={`absolute left-3.5 top-1/2 -translate-y-1/2 ${mutedText}`}
                />

                <input
                  type="tel"
                  name="contactNumber"
                  value={formData.contactNumber}
                  onChange={handleInputChange}
                  placeholder="Enter contact number"
                  className={inputWithIconClass}
                />
              </div>
            </div>

            {/* USER TYPE */}

            <div>
              <label className={labelClass}>User Type</label>

              <Dropdown
                value={formData.userType}
                onChange={(val) =>
                  setFormData((prev) => ({
                    ...prev,
                    userType: val,
                  }))
                }
                options={userTypeOptions}
                placeholder="Select user type"
              />
            </div>
          </div>

          {/* PASSWORD */}

          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div>
              <label className={labelClass}>Password</label>

              <div className="relative">
                <Lock
                  size={18}
                  className={`absolute left-3.5 top-1/2 -translate-y-1/2 ${mutedText}`}
                />

                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  placeholder="Enter password"
                  className={inputWithIconClass}
                />
              </div>
            </div>

            <div>
              <label className={labelClass}>
                Confirm Password
              </label>

              <div className="relative">
                <Lock
                  size={18}
                  className={`absolute left-3.5 top-1/2 -translate-y-1/2 ${mutedText}`}
                />

                <input
                  type="password"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleInputChange}
                  placeholder="Confirm password"
                  className={inputWithIconClass}
                />
              </div>
            </div>
          </div>

          {/* SCOPE */}

          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div>
              <label className={labelClass}>Scope</label>

              <Dropdown
                value={formData.scopedata}
                onChange={(val) =>
                  setFormData((prev) => ({
                    ...prev,
                    scopedata: val,
                  }))
                }
                options={ScopeValue}
                placeholder="Select User scope"
                multiple={true}
              />
            </div>
          </div>

          {/* ACTION BUTTONS */}

          <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
            <GlassButton
              onClick={resetForm}
              variant="default"
              className="px-6 py-2.5"
            >
              Reset
            </GlassButton>

            <GlassButton
              onClick={handleCreateUser}
              variant="primary"
              className="px-6 py-2.5"
            >
              Create User
            </GlassButton>
          </div>
        </div>
      ) : (
        /* =====================================================
           VIEW USER
        ===================================================== */

        <div
          className="rounded-2xl border p-4 md:p-6 transition-colors duration-200"
          style={cardStyle}
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className={`text-xl font-semibold ${primaryText}`}>
              Application Users
            </h2>

            <div className="relative w-full sm:w-72">
              <Search
                size={18}
                className={`absolute left-3.5 top-1/2 -translate-y-1/2 ${mutedText}`}
              />

              <input
                type="text"
                placeholder="Search user..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className={inputWithIconClass}
              />
            </div>
          </div>

          {/* USER TABLE */}

          <div className="mt-6 overflow-hidden rounded-xl border"
            style={{
              borderColor: isDark ? "#1e293b" : "#e2e8f0",
            }}
          >
            <div className="overflow-x-auto">
              <div
                className="overflow-y-auto"
                style={{ maxHeight: "320px" }}
              >
                <table className="w-full border-collapse">
                  <thead
                    className="sticky top-0 z-10"
                    style={{
                      background: isDark ? "#020617" : "#f8fafc",
                    }}
                  >
                    <tr
                      className="border-b"
                      style={{
                        borderColor: isDark ? "#1e293b" : "#e2e8f0",
                      }}
                    >
                      {[
                        "SR NO",
                        "ACCOUNT STATUS",
                        "USERNAME",
                        "FIRST NAME",
                        "LAST NAME",
                        "ROLE",
                        "ACTIONS",
                      ].map((heading) => (
                        <th
                          key={heading}
                          className={`px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider whitespace-nowrap ${
                            isDark ? "text-slate-400" : "text-slate-500"
                          }`}
                        >
                          {heading}
                        </th>
                      ))}
                    </tr>
                  </thead>

                  <tbody>
                    {loadingUsers ? (
                      <tr>
                        <td
                          colSpan={7}
                          className={`px-4 py-6 text-center text-[13px] ${secondaryText}`}
                        >
                          Loading users...
                        </td>
                      </tr>
                    ) : filteredUsers.length === 0 ? (
                      <tr>
                        <td
                          colSpan={7}
                          className={`px-4 py-6 text-center text-[13px] ${secondaryText}`}
                        >
                          No users found
                        </td>
                      </tr>
                    ) : (
                      filteredUsers.map((user, index) => (
                        <tr
                          key={user.id ?? user._id ?? index}
                          className="border-b last:border-b-0 transition-colors duration-150"
                          style={{
                            borderColor: isDark
                              ? "rgba(255,255,255,0.05)"
                              : "#f1f5f9",
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.background = isDark
                              ? "#0f172a"
                              : "#f8fafc";
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.background = "transparent";
                          }}
                        >
                          <td className={`px-4 py-3 text-[11px] whitespace-nowrap ${mutedText}`}>
                            {index + 1}
                          </td>

                          <td className="px-4 py-3 whitespace-nowrap">
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold border ${
                                String(
                                  user.account_status || user.status || ""
                                ).toUpperCase() === "ACTIVE"
                                  ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20"
                                  : "bg-rose-500/10 text-rose-500 border-rose-500/20"
                              }`}
                            >
                              {user.account_status || user.status}
                            </span>
                          </td>

                          <td className={`px-4 py-3 text-[11px] font-mono whitespace-nowrap ${secondaryText}`}>
                            {user.username}
                          </td>

                          <td className={`px-4 py-3 text-[12px] whitespace-nowrap ${primaryText}`}>
                            {user.firstName || user.first_name || user.name}
                          </td>

                          <td className={`px-4 py-3 text-[12px] whitespace-nowrap ${primaryText}`}>
                            {user.lastName || user.last_name}
                          </td>

                          <td className={`px-4 py-3 text-[12px] whitespace-nowrap ${primaryText}`}>
                            <span className="inline-flex items-center gap-1.5">
                              <UserRound
                                size={12}
                                className="text-indigo-500"
                              />
                              {user.role}
                            </span>
                          </td>

                          <td className="px-4 py-3 whitespace-nowrap text-right">
                            <div className="flex items-center justify-end gap-1">
                              <button
                                type="button"
                                onClick={() => handleEditUser(user)}
                                className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-indigo-500 hover:bg-indigo-500/10 transition-all"
                                title="Edit"
                              >
                                <Edit size={14} />
                              </button>

                              <button
                                type="button"
                                onClick={() => handleDeleteUser(user)}
                                className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition-all"
                                title="Delete"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================
          POLICY CONTROLLER MODAL
      ===================================================== */}

      {editModalOpen && (
        <div
          className="fixed inset-0 z-[999] flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
          style={{
            background: isDark
              ? "rgba(2,6,23,0.78)"
              : "rgba(15,23,42,0.45)",
            backdropFilter: "blur(4px)",
            WebkitBackdropFilter: "blur(4px)",
          }}
          onClick={handleCloseEditModal}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-5xl rounded-2xl p-4 md:p-5 my-6"
            style={{
              background: isDark ? "#070614" : "#f8fafc",
              border: isDark
                ? "1px solid rgba(148,163,184,0.15)"
                : "1px solid #e2e8f0",
              boxShadow: isDark
                ? "0 24px 80px rgba(0,0,0,0.75)"
                : "0 24px 80px rgba(15,23,42,0.20)",
            }}
          >
            {/* =================================================
                SECTION 1: POLICY CONTROLLER
            ================================================= */}

            <div
              className="rounded-2xl p-4 md:p-5 mb-4"
              style={innerCardStyle}
            >
              <div className="flex flex-wrap items-start justify-between gap-4 mb-5">
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-2xl flex items-center justify-center"
                    style={{
                      background: isDark ? "rgba(99,102,241,0.15)" : "#e0e7ff",
                      border: "1px solid rgba(99,102,241,0.30)",
                    }}
                  >
                    <ShieldCheck
                      size={18}
                      className="text-indigo-500"
                    />
                  </div>

                  <div>
                    <h3 className={`text-[14px] font-semibold ${primaryText}`}>
                      Policy Controller
                    </h3>

                    <p className={`text-[11px] mt-0.5 ${mutedText}`}>
                      Configure and manage security policies and controls
                    </p>

                    {editingUser && (
                      <p className={`text-[11px] mt-1 ${secondaryText}`}>
                        Editing access for{" "}
                        <span className="font-semibold text-indigo-500">
                          {editingUser.username}
                        </span>

                        {(editingUser.name || editingUser.last_name) && (
                          <>
                            {" "}
                            (
                            {[
                              editingUser.name,
                              editingUser.last_name,
                            ]
                              .filter(Boolean)
                              .join(" ")}
                            )
                          </>
                        )}

                        {" · "}
                        {selectedScopes.length} of {ModuleScope.length} modules
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex flex-col items-end gap-2">
                  <span className={`text-[11px] ${mutedText}`}>
                    Step 1 of 2
                  </span>

                  <GlassButton
                    onClick={toggleSelectAllScopes}
                    variant="tab_active"
                    className="px-3 py-1.5 text-[11px]"
                  >
                    {selectedScopes.length === ModuleScope.length
                      ? "Deselect All"
                      : "Select All"}
                  </GlassButton>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {policyModules.map((opt) => (
                  <ModuleCard
                    key={opt.value}
                    opt={opt}
                    selected={selectedScopes.includes(opt.value)}
                    onClick={() => toggleScope(opt.value)}
                    isDark={isDark}
                  />
                ))}
              </div>
            </div>

            {/* =================================================
                SECTION 2: INCIDENT AND USER CONTROL
            ================================================= */}

            <div
              className="rounded-2xl p-4 md:p-5"
              style={innerCardStyle}
            >
              <div className="flex flex-wrap items-start justify-between gap-4 mb-5">
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-2xl flex items-center justify-center"
                    style={{
                      background: isDark ? "rgba(99,102,241,0.15)" : "#e0e7ff",
                      border: "1px solid rgba(99,102,241,0.30)",
                    }}
                  >
                    <Users
                      size={18}
                      className="text-indigo-500"
                    />
                  </div>

                  <div>
                    <h3 className={`text-[14px] font-semibold ${primaryText}`}>
                      Incident and User Control
                    </h3>

                    <p className={`text-[11px] mt-0.5 ${mutedText}`}>
                      Manage users, incidents and reports
                    </p>
                  </div>
                </div>

                <span className={`text-[11px] ${mutedText}`}>
                  Step 2 of 2
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {incidentModules.map((opt) => (
                  <ModuleCard
                    key={opt.value}
                    opt={opt}
                    selected={selectedScopes.includes(opt.value)}
                    onClick={() => toggleScope(opt.value)}
                    isDark={isDark}
                  />
                ))}
              </div>

              {/* FOOTER BUTTONS */}

              <div
                className="mt-5 pt-4 flex flex-wrap items-center justify-end gap-3 border-t"
                style={{
                  borderColor: isDark ? "#1e293b" : "#e2e8f0",
                }}
              >
                <GlassButton
                  onClick={handleCloseEditModal}
                  variant="default"
                  className="px-4 py-2 text-[12px]"
                >
                  <X size={13} />
                  Close
                </GlassButton>

                <GlassButton
                  onClick={handleSaveScope}
                  disabled={savingScope}
                  variant="primary"
                  className="px-4 py-2 text-[12px]"
                >
                  {savingScope ? (
                    "Updating..."
                  ) : (
                    <>
                      <Check size={13} />
                      Update
                    </>
                  )}
                </GlassButton>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Setting;
