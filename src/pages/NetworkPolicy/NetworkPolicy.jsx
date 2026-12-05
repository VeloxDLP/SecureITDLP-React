import React, { useState } from "react";
import {
  FileText,
  Package,
  FolderOpen,
  FileCode,
  Clock3,
  PlayCircle,
  ClipboardCheck,
  ChevronLeft,
  Settings2,
  Shield,
  AlertCircle,
  Image,
  File,
  FileSpreadsheet,
  FileArchive,
  Plus,
  X,
  AlertTriangle,
  AlertCircle as AlertCircleIcon,
  Info,
  Globe,
  Upload,
  Share2,
  Network,
  Copy,
  Mail,
  Monitor,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { dashboardService } from "../../services/dashboardService";
import { alert as showAlert } from "../../components/ui/AlertModal";

const CreateNetworkPolicy = () => {
  const navigate = useNavigate();
  const [activeStep, setActiveStep] = useState(0);
  const [selectedFileTypes, setSelectedFileTypes] = useState([]);
  const [selectedApplications, setSelectedApplications] = useState([]);
  const [selectedChannels, setSelectedChannels] = useState([]);
  const [policyName, setPolicyName] = useState("");
  const [description, setDescription] = useState("");
  const [regularExpression, setRegularExpression] = useState("");
  const [regularExpressions, setRegularExpressions] = useState([]);
  const [keywords, setKeywords] = useState([]);
  const [keyword, setKeyword] = useState("");
  const [mode, setMode] = useState("Content");
  const [selectedSeverityLevel, setSelectedSeverityLevel] = useState(""); 
  const [submitting, setSubmitting] = useState(false);
  const [attemptedSteps, setAttemptedSteps] = useState([]); // steps where Next/Create was pressed

  const steps = [
    { title: "General Info", icon: FileText },
    { title: "File Type", icon: Package },
    { title: "Application", icon: FolderOpen },
    { title: "Conditions", icon: FileCode },
    { title: "Channels", icon: Clock3 },
    { title: "Severity", icon: PlayCircle },
    { title: "Summary", icon: ClipboardCheck },
  ];

  const fileTypes = [
    { name: "Png", description: "Lossless raster image", icon: Image },
    { name: "Jpeg", description: "Compressed photo image", icon: Image },
    { name: "Txt", description: "Plain text file", icon: FileText },
    { name: "Docx", description: "Word document", icon: File },
      { name: "Jpg", description: "Compressed photo image", icon: Image },
    { name: "Doc", description: "Legacy Word document", icon: File },
    { name: "Pdf", description: "Portable document format", icon: File },
    { name: "Csv", description: "Comma separated values", icon: FileCode },
    { name: "Xlsx ", description: " spreadsheet workbook format ", icon: FileSpreadsheet },
    { name: "Zip", description: "Compressed archive", icon: FileArchive },
    { name: "7z", description: " A Highly Compressed", icon: FileArchive },
    { name: "RAR", description: " To Bundle Multiple Files ", icon: FileArchive },
    { name: "XLS", description: "Microsoft Excel documents", icon: FileSpreadsheet },
  ];

  const applicationGroups = [
    { name: "Chrome", description: "Google Chrome web browser", icon: <Globe size={20} /> },
     { name: "WhatsApp", description: "Whatsapp.exe file transfer client", icon: <Share2 size={20} /> },
    { name: "FireFox", description: "Mozilla Firefox web browser", icon: <Globe size={20} /> },
    { name: "Safari", description: "Apple Safari web browser", icon: <Globe size={20} /> },
    { name: "Iexplore", description: "Microsoft Internet Explorer web browser", icon: <Globe size={20} /> },
    { name: "Brave", description: "Brave privacy-focused web browser", icon: <Shield size={20} /> },
    { name: "Ms-Teams", description: "ms-teams.exe customizable web browser", icon: <Globe size={20} /> },
    { name: "Edge", description: "Microsoft Edge web browser", icon: <Globe size={20} /> },
    { name: "Opera", description: "Opera web browser", icon: <Globe size={20} /> },
    { name: "WinSCP", description: "Secure file transfer application", icon: <Share2 size={20} /> },
    { name: "Coreftp", description: "FTP and SFTP file transfer client", icon: <Upload size={20} /> },
    { name: "Cyberduck", description: "File transfer and cloud storage client", icon: <FolderOpen size={20} /> },
    { name: "FileZilla", description: "FTP and SFTP file transfer client", icon: <Share2 size={20} /> },
    { name: "AnyDesk", description: "AnyDesk.exe file transfer client", icon: <Share2 size={20} /> },
    { name: "Msrdc", description: "msrdc.exe file transfer client", icon: <Share2 size={20} /> },
    { name: "mstsc", description: "mstsc.exe file transfer client", icon: <Share2 size={20} /> },
    { name: "UltraViewer", description: "UltraViewer.exe file transfer client", icon: <Share2 size={20} /> },
    { name: "TeamViewer", description: "TeamViewer.exe file transfer client", icon: <Share2 size={20} /> },
    // { name: "ChromeRemoteDesktop", description: "Chrome Remote Desktop", icon: <Upload size={20} /> },
    // { name: "WhatsApp", description: "Whatsapp.exe file transfer client", icon: <Share2 size={20} /> },
  ];

  const channelControls = [
    { name: "Browser Upload", description: "Controls sensitive data uploaded through web browsers", icon: Upload },
    { name: "FTP Transfer", description: "Controls sensitive data transferred through FTP/SFTP", icon: Share2 },
    { name: "Peripheral Transfer", description: "Controls sensitive data transferred through USB and removable devices", icon: Monitor },
    { name: "Network Share", description: "Controls sensitive data transferred through network shares", icon: Network },
    { name: "Clipboard Copy", description: "Controls copying of sensitive data through the clipboard", icon: Copy },
    { name: "Email Shares", description: "Controls sensitive data shared through email", icon: Mail },
      { name: "Remote Access Control", description: "Controls sensitive data shared through email", icon: Mail },
  ];

  const severityLevels = [
    { name: "Critical", description: "Critical severity level", icon: AlertTriangle, color: "red" },
    { name: "High", description: "High severity level", icon: AlertCircleIcon, color: "orange" },
    { name: "Medium", description: "Medium severity level", icon: AlertCircle, color: "yellow" },
    { name: "Low", description: "Low severity level", icon: Info, color: "blue" },
  ];

  const toggleFileType = (fileName) => {
    setSelectedFileTypes(prev => {
      if (prev.includes(fileName)) {
        return prev.filter(name => name !== fileName);
      } else {
        return [...prev, fileName];
      }
    });
  };

  const selectAllFileTypes = () => {
    if (selectedFileTypes.length === fileTypes.length) {
      setSelectedFileTypes([]);
    } else {
      setSelectedFileTypes(fileTypes.map(file => file.name));
    }
  };

  const toggleApplication = (appName) => {
    setSelectedApplications(prev => {
      if (prev.includes(appName)) {
        return prev.filter(name => name !== appName);
      } else {
        return [...prev, appName];
      }
    });
  };


  const handleCreatePolicy = async () => {
  // Re-check every step; jump to the first one that is still incomplete
  if (!goToStep(steps.length - 1)) return;

  setSubmitting(true);
  try {
    const payload = buildPolicyPayload();
    const response = await dashboardService.saveNetworkPolicy(payload);

    // Backend can reply 200 with { success: false } — treat that as a failure (stay on page)
    if (response?.success === false) {
      await showAlert({
        icon: "error",
        title: "Policy Failed",
        text: response?.message || "Error saving policy",
        confirmButtonText: "Cancel",
      });
      return;
    }

    await showAlert({
      icon: "success",
      title: "Policy Created",
      text: response?.message || `"${payload.policyName}" saved successfully`,
      timer: 2500,
    });

    // Success → go to Apply Network Policy (leaving the page also clears this form)
    navigate("/ApplyNetworkPolicy");
  } catch (error) {
    console.error("Error saving network policy:", error);
    await showAlert({
      icon: "error",
      title: "Policy Failed",
      text: error?.response?.data?.message || "Error saving policy",
      confirmButtonText: "Cancel",
    });
  } finally {
    setSubmitting(false);
  }
};


  const buildPolicyPayload = () => {
    const isContentBased = mode === "Content";

    return {
      policyName: policyName.trim(),
      description: description.trim(),
      fileTypes: selectedFileTypes,
      applications: selectedApplications,
      // condition: {
      //   mode,
        
      //   keywords: isContentBased ? keywords : [],
      //   regularExpressions: isContentBased ? regularExpressions : [],
      // },
      mode: mode,
      keywords: isContentBased ? keywords : [],
      regex: isContentBased ? regularExpressions : [],
      channels: selectedChannels,
      severity: selectedSeverityLevel,
    };
  };

  const selectAllApplications = () => {
    if (selectedApplications.length === applicationGroups.length) {
      setSelectedApplications([]);
    } else {
      setSelectedApplications(applicationGroups.map(app => app.name));
    }
  };

  const toggleChannel = (channelName) => {
    setSelectedChannels(prev => {
      if (prev.includes(channelName)) {
        return prev.filter(name => name !== channelName);
      } else {
        return [...prev, channelName];
      }
    });
  };

  const selectAllChannels = () => {
    if (selectedChannels.length === channelControls.length) {
      setSelectedChannels([]);
    } else {
      setSelectedChannels(channelControls.map(channel => channel.name));
    }
  };

  const toggleSeverityLevel = (severityName) => {
    setSelectedSeverityLevel(prev => {
      if (prev === severityName) {
        return "";
      } else {
        return severityName;
      }
    });
  };

  const addRegularExpression = () => {
    if (regularExpression.trim()) {
      setRegularExpressions([...regularExpressions, regularExpression.trim()]);
      setRegularExpression("");
    }
  };

  const removeRegularExpression = (index) => {
    setRegularExpressions(regularExpressions.filter((_, i) => i !== index));
  };

  const addKeyword = () => {
    if (keyword.trim()) {
      setKeywords([...keywords, keyword.trim()]);
      setKeyword("");
    }
  };

  const removeKeyword = (index) => {
    setKeywords(keywords.filter((_, i) => i !== index));
  };

  const hasSelections = (stepIndex) => {
    switch (stepIndex) {
      case 0: return policyName || description;
      case 1: return selectedFileTypes.length > 0;
      case 2: return selectedApplications.length > 0;
      case 3: return keywords.length > 0 || regularExpressions.length > 0;
      case 4: return selectedChannels.length > 0;
      case 5: return selectedSeverityLevel !== "";
      default: return false;
    }
  };

  // ─── Validation ───────────────────────────────────────────────
  const stepErrors = {
    0: "Policy name is required",
    1: "Select at least one file type",
    2: "Select at least one application",
    3: "Add at least one keyword or regular expression",
    4: "Select at least one channel",
    5: "Select a severity level",
  };

  const isStepValid = (stepIndex) => {
    switch (stepIndex) {
      case 0: return policyName.trim() !== "";
      case 1: return selectedFileTypes.length > 0;
      case 2: return selectedApplications.length > 0;
      case 3: return mode === "Block" || keywords.length > 0 || regularExpressions.length > 0;
      case 4: return selectedChannels.length > 0;
      case 5: return selectedSeverityLevel !== "";
      default: return true;
    }
  };

  // Error shows only after the user tried to leave that step, and clears as soon as it's fixed
  const showError = (stepIndex) => attemptedSteps.includes(stepIndex) && !isStepValid(stepIndex);

  // Moving forward requires every step before the target to be valid; going back is always allowed
  const goToStep = (target) => {
    for (let i = 0; i < target; i++) {
      if (!isStepValid(i)) {
        setAttemptedSteps((prev) => (prev.includes(i) ? prev : [...prev, i]));
        setActiveStep(i);
        return false;
      }
    }
    setActiveStep(target);
    return true;
  };

  const errorBorder = "bg-white border-rose-500 dark:bg-[#111827] dark:border-rose-500";

  const RequiredText = ({ step }) =>
    showError(step) ? <p className="text-[11px] text-rose-500 mt-1">{stepErrors[step]}</p> : null;

  const RequiredMark = () => <span className="text-rose-500 ml-0.5">*</span>;

  const Pill = ({ children, tone = "slate" }) => {
    const tones = {
      slate: "bg-slate-100 text-slate-600 border-slate-200 dark:bg-[#1a2744] dark:text-gray-300 dark:border-[#2d3748]",
      blue: "bg-blue-50 text-blue-600 border-blue-200 dark:bg-[#1a2744] dark:text-[#8fa8ff] dark:border-[#324a86]",
      green: "bg-green-50 text-green-600 border-green-200 dark:bg-[#1a2744] dark:text-[#8fa8ff] dark:border-[#324a86]",
      orange: "bg-orange-50 text-orange-600 border-orange-200 dark:bg-[#1a2744] dark:text-[#8fa8ff] dark:border-[#324a86]",
      pink: "bg-pink-50 text-pink-600 border-pink-200 dark:bg-[#1a2744] dark:text-[#8fa8ff] dark:border-[#1a2744]",
      purple: "bg-purple-50 text-purple-600 border-purple-200 dark:bg-[#1a2744] dark:text-[#8fa8ff] dark:border-[#324a86]",
    };
    return (
      <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${tones[tone]}`}>
        {children}
      </span>
    );
  };

  const SummaryRow = ({ label, values, tone, emptyText = "Not specified" }) => (
    <div className="flex items-start justify-between gap-6 py-1.5">
      <span className="text-sm text-slate-400 dark:text-gray-500 whitespace-nowrap pt-0.5">
        {label}
      </span>
      <div className="flex flex-wrap gap-1.5 justify-end">
        {values && values.length > 0 ? (
          values.map((v, i) => (
            <Pill key={i} tone={tone}>{v}</Pill>
          ))
        ) : (
          <span className="text-sm text-slate-500 dark:text-gray-500">{emptyText}</span>
        )}
      </div>
    </div>
  );

  const SummaryCard = ({ icon: Icon, title, children }) => (
    <div className="rounded-lg p-3 border bg-white border-slate-200 dark:bg-[#0b1220] dark:border-[#1a2a4a]">
      <div className="flex items-center gap-2 mb-2">
        <Icon size={14} className="text-blue-600 dark:text-[#5A7BFF]" />
        <h5 className="text-sm font-medium text-slate-700 dark:text-gray-200">{title}</h5>
      </div>
      <div className="space-y-0.5">{children}</div>
    </div>
  );

  const renderStepContent = () => {
    switch (activeStep) {
      case 0:
        return (
          <div className="grid grid-cols-3 gap-10 items-start">
            <div>
              <label className="text-sm text-slate-600 dark:text-gray-300 mb-2 block">Policy Name<RequiredMark /></label>
              <div className="relative">
                <input
                  type="text"
                  value={policyName}
                  onChange={(e) => setPolicyName(e.target.value)}
                  placeholder="Enter Policy Name"
                  className={`w-full border rounded-md px-4 py-3 outline-none text-slate-800 dark:text-gray-300 placeholder-slate-400 dark:placeholder-gray-500 transition-all ${showError(0) ? errorBorder : policyName ? 'bg-blue-50 border-blue-400 dark:bg-[#1a2744] dark:border-[#5A7BFF]' : 'bg-white border-slate-200 focus:border-blue-400 dark:bg-[#111827] dark:border-[#2d3748] dark:focus:border-[#5A7BFF]'}`}
                />
              </div>
              <RequiredText step={0} />
            </div>
            <div>
              <label className="text-sm text-slate-600 dark:text-gray-300 mb-2 block">Description</label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Description"
                className={`w-full border rounded-md px-4 py-3 outline-none text-slate-800 dark:text-gray-300 placeholder-slate-400 dark:placeholder-gray-500 transition-all ${description ? 'bg-blue-50 border-blue-400 dark:bg-[#1a2744] dark:border-[#5A7BFF]' : 'bg-white border-slate-200 focus:border-blue-400 dark:bg-[#111827] dark:border-[#2d3748] dark:focus:border-[#5A7BFF]'}`}
              />
            </div>
          </div>
        );

      case 1:
        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between mb-4">
              <div><RequiredText step={1} /></div>
              <button
                onClick={selectAllFileTypes}
                className="px-4 py-2 bg-blue-50 border border-blue-400 text-blue-600 dark:bg-[#1a2744] dark:border-[#5A7BFF] dark:text-[#5A7BFF] rounded-md hover:bg-blue-100 dark:hover:bg-[#243b6b] transition text-sm font-medium flex items-center gap-2"
              >
                {selectedFileTypes.length === fileTypes.length ? "Deselect All" : "Select All"}
              </button>
            </div>

            <div className={`grid grid-cols-3 gap-4 rounded-lg transition-all ${showError(1) ? "ring-1 ring-rose-500 p-2" : ""}`}>
              {fileTypes.map((file) => {
                const Icon = file.icon;
                const isSelected = selectedFileTypes.includes(file.name);
                return (
                  <div
                    key={file.name}
                    onClick={() => toggleFileType(file.name)}
                    className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${isSelected ? "border-blue-400 bg-blue-50 dark:border-[#5A7BFF] dark:bg-[#1a2744]" : "border-slate-200 bg-white hover:border-slate-300 dark:border-[#2d3748] dark:bg-[#111827] dark:hover:border-[#4a5568]"}`}
                  >
                    <div className="flex items-start gap-3">
                      <div className={`p-2 rounded-lg ${isSelected ? "bg-blue-100 dark:bg-[#2d3748]" : "bg-slate-100 dark:bg-[#1a202c]"}`}>
                        <Icon size={20} className={isSelected ? "text-blue-600 dark:text-[#5A7BFF]" : "text-slate-400 dark:text-gray-400"} />
                      </div>
                      <div className="flex-1">
                        <h5 className={`font-medium ${isSelected ? "text-blue-600 dark:text-[#5A7BFF]" : "text-slate-700 dark:text-gray-200"}`}>
                          {file.name}
                        </h5>
                        <p className="text-sm text-slate-500 dark:text-gray-400">{file.description}</p>
                      </div>
                      {isSelected && (
                        <div className="w-5 h-5 rounded-full bg-[#5A7BFF] flex items-center justify-center flex-shrink-0">
                          <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between mb-4">
              <div><RequiredText step={2} /></div>
              <button
                onClick={selectAllApplications}
                className="px-4 py-2 bg-blue-50 border border-blue-400 text-blue-600 dark:bg-[#1a2744] dark:border-[#5A7BFF] dark:text-[#5A7BFF] rounded-md hover:bg-blue-100 dark:hover:bg-[#243b6b] transition text-sm font-medium flex items-center gap-2"
              >
                {selectedApplications.length === applicationGroups.length ? "Deselect All" : "Select All"}
              </button>
            </div>

            <div className={`grid grid-cols-3 gap-4 rounded-lg transition-all ${showError(2) ? "ring-1 ring-rose-500 p-2" : ""}`}>
              {applicationGroups.map((app) => {
                const isSelected = selectedApplications.includes(app.name);
                return (
                  <div
                    key={app.name}
                    onClick={() => toggleApplication(app.name)}
                    className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${isSelected ? "border-blue-400 bg-blue-50 dark:border-[#5A7BFF] dark:bg-[#1a2744]" : "border-slate-200 bg-white hover:border-slate-300 dark:border-[#2d3748] dark:bg-[#111827] dark:hover:border-[#4a5568]"}`}
                  >
                    <div className="flex items-start gap-3">
                      <div className={`p-2 rounded-lg ${isSelected ? "bg-blue-100 dark:bg-[#2d3748]" : "bg-slate-100 dark:bg-[#1a202c]"}`}>
                        <span className="text-xl">{app.icon}</span>
                      </div>
                      <div className="flex-1">
                        <h5 className={`font-medium ${isSelected ? "text-blue-600 dark:text-[#5A7BFF]" : "text-slate-700 dark:text-gray-200"}`}>
                          {app.name}
                        </h5>
                        <p className="text-sm text-slate-500 dark:text-gray-400">{app.description}</p>
                      </div>
                      {isSelected && (
                        <div className="w-5 h-5 rounded-full bg-[#5A7BFF] flex items-center justify-center flex-shrink-0">
                          <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );

      case 3:
        const isBlockMode = mode === "Block";
        return (
          <div className="space-y-6">
            {/* Mode Toggle */}
            <div className="flex flex-col gap-2">
              <span className="text-sm font-semibold text-slate-700 dark:text-gray-300">
                Mode
              </span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setMode("Content")}
                  className={`px-6 py-2.5 rounded-lg text-sm font-medium border transition-all duration-200 ${
                    mode === "Content"
                      ? "bg-[#5A7BFF] text-white border-[#5A7BFF] shadow-lg shadow-blue-500/30"
                      : "bg-white text-slate-700 border-slate-300 hover:bg-slate-50 dark:bg-[#0f172a] dark:text-gray-300 dark:border-[#334155] dark:hover:bg-[#1e293b]"
                  }`}
                >
                  Content Based
                </button>
                <button
                  type="button"
                  onClick={() => setMode("Block")}
                  className={`px-6 py-2.5 rounded-lg text-sm font-medium border transition-all duration-200 ${
                    mode === "Block"
                      ? "bg-[#5A7BFF] text-white border-[#5A7BFF] shadow-lg shadow-blue-500/30"
                      : "bg-white text-slate-700 border-slate-300 hover:bg-slate-50 dark:bg-[#0f172a] dark:text-gray-300 dark:border-[#334155] dark:hover:bg-[#1e293b]"
                  }`}
                >
                  Block Based
                </button>
              </div>
            </div>

            <RequiredText step={3} />
            {/* Keyword + Regex grid */}
            <div className={`grid grid-cols-2 gap-6 ${isBlockMode ? "opacity-60 pointer-events-none" : ""}`}>
              {/* Keyword Section */}
              <div>
                <label className="text-sm text-slate-600 dark:text-gray-300 mb-2 block">Keyword</label>
                <div className="relative">
                  <input
                    type="text"
                    value={keyword}
                    onChange={(e) => setKeyword(e.target.value)}
                    placeholder="eg: hello, get lost"
                    disabled={isBlockMode}
                    className={`w-full border rounded-md px-4 py-3 outline-none text-slate-800 dark:text-gray-300 placeholder-slate-400 dark:placeholder-gray-500 pr-12 transition-all ${showError(3) && !keyword ? errorBorder : keyword ? 'bg-blue-50 border-blue-400 dark:bg-[#1a2744] dark:border-[#5A7BFF]' : 'bg-white border-slate-200 focus:border-blue-400 dark:bg-[#111827] dark:border-[#2d3748] dark:focus:border-[#5A7BFF]'} ${isBlockMode ? "cursor-not-allowed opacity-60" : ""}`}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter' && !isBlockMode) {
                        addKeyword();
                      }
                    }}
                  />
                  <button
                    onClick={addKeyword}
                    disabled={isBlockMode}
                    className={`absolute right-3 top-1/2 -translate-y-1/2 p-2.9 bg-[#5A7BFF] rounded-md transition ${isBlockMode ? "opacity-50 cursor-not-allowed" : "hover:bg-[#4a6bff]"}`}
                  >
                    <Plus size={18} className="text-white" />
                  </button>
                </div>

                {keywords.length > 0 && !isBlockMode && (
                  <div className="flex items-center gap-2 mt-3">
                    <div className="h-0.5 flex-1 bg-gradient-to-r from-[#5A7BFF] to-transparent"></div>
                    <span className="text-xs text-[#5A7BFF] whitespace-nowrap">
                      {keywords.length} keyword(s) added
                    </span>
                  </div>
                )}

                <div className="mt-4">
                  <div className="flex flex-wrap gap-2">
                    {keywords.map((item, index) => (
                      <div
                        key={index}
                        className={`flex items-center gap-2 bg-blue-50 border border-slate-200 dark:bg-[#1a2744] dark:border-[#2d3748] rounded-full px-4 py-2 text-sm text-slate-700 dark:text-gray-300 hover:border-blue-400 dark:hover:border-[#5A7BFF] transition ${isBlockMode ? "opacity-50" : ""}`}
                      >
                        <span>{item}</span>
                        {!isBlockMode && (
                          <button
                            onClick={() => removeKeyword(index)}
                            className="text-slate-400 hover:text-red-500 dark:text-gray-500 dark:hover:text-red-400 transition ml-1"
                          >
                            <X size={14} />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Regular Expression Section */}
              <div>
                <label className="text-sm text-slate-600 dark:text-gray-300 mb-2 block">
                  Regular Expression
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={regularExpression}
                    onChange={(e) => setRegularExpression(e.target.value)}
                    placeholder="eg: ^[a-z]+$"
                    disabled={isBlockMode}
                    className={`w-full border rounded-md px-4 py-3 outline-none text-slate-800 dark:text-gray-300 placeholder-slate-400 dark:placeholder-gray-500 pr-12 transition-all ${showError(3) && !regularExpression ? errorBorder : regularExpression ? 'bg-blue-50 border-blue-400 dark:bg-[#1a2744] dark:border-[#5A7BFF]' : 'bg-white border-slate-200 focus:border-blue-400 dark:bg-[#111827] dark:border-[#2d3748] dark:focus:border-[#5A7BFF]'} ${isBlockMode ? "cursor-not-allowed opacity-60" : ""}`}
                    onKeyPress={(e) => {
                      if (e.key === "Enter" && !isBlockMode) {
                        addRegularExpression();
                      }
                    }}
                  />
                  <button
                    onClick={addRegularExpression}
                    disabled={isBlockMode}
                    className={`absolute right-3 top-1/2 -translate-y-1/2 p-2.9 bg-[#5A7BFF] rounded-md transition ${isBlockMode ? "opacity-50 cursor-not-allowed" : "hover:bg-[#4a6bff]"}`}
                  >
                    <Plus size={18} className="text-white" />
                  </button>
                </div>

                {regularExpressions.length > 0 && !isBlockMode && (
                  <div className="flex items-center gap-2 mt-3">
                    <div className="h-0.5 flex-1 bg-gradient-to-r from-[#5A7BFF] to-transparent"></div>
                    <span className="text-xs text-[#5A7BFF] whitespace-nowrap">
                      {regularExpressions.length} regex(s) added
                    </span>
                  </div>
                )}

                <div className="mt-4">
                  <div className="flex flex-wrap gap-2">
                    {regularExpressions.map((item, index) => (
                      <div
                        key={index}
                        className={`flex items-center gap-2 bg-blue-50 border border-slate-200 dark:bg-[#1a2744] dark:border-[#2d3748] rounded-full px-4 py-2 text-sm text-slate-700 dark:text-gray-300 hover:border-blue-400 dark:hover:border-[#5A7BFF] transition ${isBlockMode ? "opacity-50" : ""}`}
                      >
                        <span className="font-mono">{item}</span>
                        {!isBlockMode && (
                          <button
                            onClick={() => removeRegularExpression(index)}
                            className="text-slate-400 hover:text-red-500 dark:text-gray-500 dark:hover:text-red-400 transition ml-1"
                          >
                            <X size={14} />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between mb-4">
              <div><RequiredText step={4} /></div>
              <button
                onClick={selectAllChannels}
                className="px-4 py-2 bg-blue-50 border border-blue-400 text-blue-600 dark:bg-[#1a2744] dark:border-[#5A7BFF] dark:text-[#5A7BFF] rounded-md hover:bg-blue-100 dark:hover:bg-[#243b6b] transition text-sm font-medium flex items-center gap-2"
              >
                {selectedChannels.length === channelControls.length ? "Deselect All" : "Select All"}
              </button>
            </div>

            <div className={`grid grid-cols-2 gap-4 rounded-lg transition-all ${showError(4) ? "ring-1 ring-rose-500 p-2" : ""}`}>
              {channelControls.map((channel) => {
                const Icon = channel.icon;
                const isSelected = selectedChannels.includes(channel.name);
                return (
                  <div
                    key={channel.name}
                    onClick={() => toggleChannel(channel.name)}
                    className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${isSelected ? "border-blue-400 bg-blue-50 dark:border-[#5A7BFF] dark:bg-[#1a2744]" : "border-slate-200 bg-white hover:border-slate-300 dark:border-[#2d3748] dark:bg-[#111827] dark:hover:border-[#4a5568]"}`}
                  >
                    <div className="flex items-start gap-3">
                      <div className={`p-2 rounded-lg ${isSelected ? "bg-blue-100 dark:bg-[#2d3748]" : "bg-slate-100 dark:bg-[#1a202c]"}`}>
                        <Icon size={20} className={isSelected ? "text-blue-600 dark:text-[#5A7BFF]" : "text-slate-400 dark:text-gray-400"} />
                      </div>
                      <div className="flex-1">
                        <h5 className={`font-medium ${isSelected ? "text-blue-600 dark:text-[#5A7BFF]" : "text-slate-700 dark:text-gray-200"}`}>
                          {channel.name}
                        </h5>
                        <p className="text-sm text-slate-500 dark:text-gray-400">{channel.description}</p>
                      </div>
                      {isSelected && (
                        <div className="w-5 h-5 rounded-full bg-[#5A7BFF] flex items-center justify-center flex-shrink-0">
                          <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );

      case 5:
        return (
          <div className="space-y-6">
            <RequiredText step={5} />
            <div className={`grid grid-cols-2 gap-4 rounded-lg transition-all ${showError(5) ? "ring-1 ring-rose-500 p-2" : ""}`}>
              {severityLevels.map((level) => {
                const Icon = level.icon;
                const isSelected = selectedSeverityLevel === level.name;
                const colorClasses = {
                  red: "border-red-300 bg-red-50 hover:border-red-400 dark:border-red-500/50 dark:bg-red-500/10 dark:hover:border-red-500",
                  orange: "border-orange-300 bg-orange-50 hover:border-orange-400 dark:border-orange-500/50 dark:bg-orange-500/10 dark:hover:border-orange-500",
                  yellow: "border-yellow-300 bg-yellow-50 hover:border-yellow-400 dark:border-yellow-500/50 dark:bg-yellow-500/10 dark:hover:border-yellow-500",
                  blue: "border-blue-300 bg-blue-50 hover:border-blue-400 dark:border-blue-500/50 dark:bg-blue-500/10 dark:hover:border-blue-500",
                };
                const selectedColorClasses = {
                  red: "border-red-500 bg-red-100 dark:bg-red-500/20",
                  orange: "border-orange-500 bg-orange-100 dark:bg-orange-500/20",
                  yellow: "border-yellow-500 bg-yellow-100 dark:bg-yellow-500/20",
                  blue: "border-blue-500 bg-blue-100 dark:bg-blue-500/20",
                };
                const iconColorClasses = {
                  red: "text-red-600 dark:text-red-500",
                  orange: "text-orange-600 dark:text-orange-500",
                  yellow: "text-yellow-600 dark:text-yellow-500",
                  blue: "text-blue-600 dark:text-blue-500",
                };

                return (
                  <div
                    key={level.name}
                    onClick={() => toggleSeverityLevel(level.name)}
                    className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${isSelected ? selectedColorClasses[level.color] : colorClasses[level.color]}`}
                  >
                    <div className="flex items-start gap-3">
                      <div className={`p-2 rounded-lg ${isSelected ? "bg-white dark:bg-[#2d3748]" : "bg-slate-100 dark:bg-[#1a202c]"}`}>
                        <Icon size={20} className={isSelected ? iconColorClasses[level.color] : "text-slate-400 dark:text-gray-400"} />
                      </div>
                      <div className="flex-1">
                        <h5 className={`font-medium ${isSelected ? "text-slate-800 dark:text-white" : "text-slate-700 dark:text-gray-200"}`}>
                          {level.name}
                        </h5>
                        <p className="text-sm text-slate-500 dark:text-gray-400">{level.description}</p>
                      </div>
                      {isSelected && (
                        <div className={`w-5 h-5 rounded-full ${level.color === "red" ? "bg-red-500" : level.color === "orange" ? "bg-orange-500" : level.color === "yellow" ? "bg-yellow-500" : "bg-blue-500"} flex items-center justify-center flex-shrink-0`}>
                          <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );

      case 6:
        return (
          <div className="space-y-3">
            <div className="grid grid-cols-3 gap-3">
              <SummaryCard icon={Info} title="General Information">
                <SummaryRow label="Policy Name" values={policyName ? [policyName] : []} tone="blue" />
                <SummaryRow label="Description" values={description ? [description] : []} tone="blue" />
              </SummaryCard>

              <SummaryCard icon={File} title="File Type">
                <SummaryRow label="" values={selectedFileTypes} tone="blue" />
              </SummaryCard>

              <SummaryCard icon={FolderOpen} title="Applications">
                <SummaryRow label="" values={selectedApplications} tone="green" />
              </SummaryCard>

              <SummaryCard icon={FileCode} title="Policy Condition">
                <SummaryRow label="Mode" values={mode ? [`${mode} Based`] : []} tone="orange" emptyText="None" />
                <SummaryRow label="Keywords" values={keywords} tone="orange" emptyText="None" />
                <SummaryRow label="Regular Expressions" values={regularExpressions} tone="orange" emptyText="None" />
              </SummaryCard>

              <SummaryCard icon={Clock3} title="Channels">
                <SummaryRow label="" values={selectedChannels} tone="pink" />
              </SummaryCard>

              <SummaryCard icon={Shield} title="Severity Level">
                <SummaryRow label="" values={selectedSeverityLevel ? [selectedSeverityLevel] : []} tone="purple" emptyText="Not selected" />
              </SummaryCard>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen p-6 space-y-6">
      <div className="w-full bg-white border border-slate-200 text-slate-800 dark:bg-[#020617] dark:border-[#2d2e30] dark:text-white rounded-xl p-6">
        <h2 className="text-xl font-semibold">
          Create Security Policy
        </h2>
        <p className="text-sm text-slate-500 dark:text-gray-400 mt-1">
          Configure policy, source, destination, control, details.
        </p>

        <div className="relative flex justify-between items-center px-4 mt-6">
          <div className="absolute left-0 right-0 top-4 h-[2px] bg-slate-200 dark:bg-gray-700"></div>
          <div
            className="absolute left-0 top-4 h-[2px] bg-[#5A7BFF] transition-all duration-500"
            style={{ width: `${(activeStep / (steps.length - 1)) * 100}%` }}
          ></div>

          {steps.map((step, index) => {
            const Icon = step.icon;
            const isActive = activeStep === index;
            const isCompleted = index < activeStep;
            const hasData = hasSelections(index);
            const hasError = showError(index);

            return (
              <div
                key={index}
                onClick={() => goToStep(index)}
                className="relative z-10 flex flex-col items-center cursor-pointer group"
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${hasError ? "bg-rose-50 border-rose-500 text-rose-500 dark:bg-rose-500/10" : isActive ?"bg-[#5A7BFF] border-[#5A7BFF] text-white shadow-lg shadow-[#5A7BFF]/30" : isCompleted ? "bg-blue-100 border-[#5A7BFF] text-[#5A7BFF] dark:bg-[#2d3748] dark:text-white" : hasData && !isActive ? "bg-blue-50 border-[#5A7BFF] text-[#5A7BFF] dark:bg-[#1a2744] dark:text-white" : "bg-white border-slate-300 text-slate-400 dark:bg-[#0a1628] dark:border-gray-600 dark:text-gray-400"}`}
                >
                  <Icon size={16} />
                </div>
                <span
                  className={`mt-3 text-xs transition-colors duration-300 ${hasError ? "text-rose-500" : isActive ?"text-slate-800 font-medium dark:text-white" : hasData || isCompleted ? "text-[#5A7BFF]" : "text-slate-400 dark:text-gray-400"}`}
                >
                  {step.title}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="bg-white border border-slate-200 text-slate-800 dark:bg-[#020617] dark:border-[#1a2a4a] dark:text-white rounded-xl p-4">
        <div className="flex items-start gap-2 mb-4">
          <div className="w-8 h-8 rounded-lg bg-blue-100 dark:bg-[#243b6b] flex items-center justify-center">
            <Settings2 size={16} className="text-blue-600 dark:text-[#82a5ff]" />
          </div>
          <div>
            <h3 className="text-lg font-medium">
              {steps[activeStep]?.title || "General Information"}
            </h3>
            <p className="text-sm text-slate-500 dark:text-gray-400">
              {activeStep === 0 && "Add basic policy details"}
              {activeStep === 1 && "Select the file type and extension"}
              {activeStep === 2 && "Choose which applications this DIP policy will monitor for data activity"}
              {activeStep === 3 && "Define policy conditions using keywords and regular expressions"}
              {activeStep === 4 && "Choose which channels this DLP policy will monitor for data activity"}
              {activeStep === 5 && "Choose one severity level for this DLP policy"}
              {activeStep === 6 && "Review all the details before creating the policy"}
            </p>
          </div>
          <span className="ml-auto text-sm text-slate-500 dark:text-gray-400">
            Step {activeStep + 1} of {steps.length}
          </span>
        </div>

        {renderStepContent()}

        <div className="flex justify-end items-center gap-3 mt-10 pt-6 ">
          <button
            onClick={() => setActiveStep(activeStep > 0 ? activeStep - 1 : 0)}
            className={`px-6 py-3 border border-slate-200 dark:border-[#1a2a4a] rounded-md flex items-center gap-2 transition ${activeStep === 0 ? "opacity-50 cursor-not-allowed" : "hover:bg-slate-50 dark:hover:bg-[#1f2937]"}`}
            disabled={activeStep === 0}
          >
            <ChevronLeft size={16} />
            Previous
          </button>
          <button
            disabled={submitting}
            onClick={() => {
              if (activeStep === steps.length - 1) {
                handleCreatePolicy();
              } else {
                goToStep(activeStep + 1);
              }
            }}
            className={`px-8 py-3 rounded-md transition text-white disabled:opacity-60 ${activeStep === steps.length - 1 ? "bg-green-600 hover:bg-green-700" : "bg-[#6b8cff] hover:bg-[#5a7bff]"}`}
          >
            {activeStep === steps.length - 1 ? (submitting ? "Creating..." : "Create Policy") : "Next"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CreateNetworkPolicy;