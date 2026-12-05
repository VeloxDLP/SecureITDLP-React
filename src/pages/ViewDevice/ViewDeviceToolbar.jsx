
import React, { useRef } from "react";
import {
  Search,
  Copy,
  FileSpreadsheet,
  FileText,
  Upload,
} from "lucide-react";
import * as XLSX from "xlsx";
import { useTheme } from "../../context/ThemeContext";

import {
  exportExcel,
  exportCSV,
  exportCopy,
  exportPDF,
} from "../../components/exportUtils";

function ViewDeviceToolbar({
  data = [],
  search = "",
  onSearchChange,
  onImportData,
  fileName = "Export",
}) {
  const { isDark } = useTheme();
  const fileInputRef = useRef(null);

  // Automatically detect all columns from dynamic data
  const columns = [
    ...new Set(
      data.flatMap((item) => Object.keys(item || {}))
    ),
  ].map((key) => ({
    key,
    label: key
      .replace(/([A-Z])/g, " $1")
      .replace(/[_-]/g, " ")
      .replace(/^./, (str) => str.toUpperCase()),
  }));

  // Excel Export
  const handleExcelDownload = () => {
    if (!data.length) {
      alert("No data available to export.");
      return;
    }

    exportExcel(data, columns, fileName);
  };

  // CSV Export
  const handleCSVDownload = () => {
    if (!data.length) {
      alert("No data available to export.");
      return;
    }

    exportCSV(data, columns, fileName);
  };

  // Copy Export
  const handleCopy = () => {
    if (!data.length) {
      alert("No data available to copy.");
      return;
    }

    exportCopy(data, columns);
  };

  // PDF Export
  const handlePDFDownload = () => {
    if (!data.length) {
      alert("No data available to export.");
      return;
    }

    exportPDF(data, columns, fileName);
  };

  // Import Excel or CSV dynamically
  const handleImport = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const workbook = XLSX.read(e.target.result, {
          type: "array",
        });

        const sheet = workbook.Sheets[workbook.SheetNames[0]];

        const importedData = XLSX.utils.sheet_to_json(sheet, {
          defval: "",
        });

        if (!importedData.length) {
          alert("The selected file contains no records.");
          return;
        }

        onImportData?.(importedData);

        alert(
          `${importedData.length} records imported successfully.`
        );
      } catch (error) {
        console.error("Import error:", error);
        alert("Unable to import file. Please check the file format.");
      } finally {
        event.target.value = "";
      }
    };

    reader.onerror = () => {
      alert("Unable to read the selected file.");
      event.target.value = "";
    };

    reader.readAsArrayBuffer(file);
  };

  const buttonStyle = {
    background: isDark ? "#020617" : "#f8fafc",
    border: `1px solid ${isDark ? "#1a2a4a" : "#e2e8f0"}`,
    color: isDark ? "#b7c0d8" : "#475569",
    fontSize: "11px",
    fontWeight: 500,
    padding: "5px 10px",
    borderRadius: "6px",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    gap: "5px",
    whiteSpace: "nowrap",
  };

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "flex-end",
        gap: "6px",
        flexWrap: "wrap",
      }}
    >
      {/* Excel */}
      <button
        type="button"
        style={buttonStyle}
        onClick={handleExcelDownload}
      >
        <FileSpreadsheet size={13} />
        Excel
      </button>



      {/* CSV */}
      <button
        type="button"
        style={buttonStyle}
        onClick={handleCSVDownload}
      >
        <FileText size={13} />
        CSV
      </button>

      {/* PDF */}
      <button
        type="button"
        style={buttonStyle}
        onClick={handlePDFDownload}
      >
        <FileText size={13} />
        PDF
      </button>



      <input
        ref={fileInputRef}
        type="file"
        accept=".xlsx,.xls,.csv"
        onChange={handleImport}
        style={{ display: "none" }}
      />

      {/* Search */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "4px",
          background: isDark ? "#020617" : "#f8fafc",
          border: `1px solid ${isDark ? "#1a2a4a" : "#e2e8f0"}`,
          borderRadius: "6px",
          padding: "4px 10px",
        }}
      >
        <Search
          size={12}
          color={isDark ? "#7c87a3" : "#94a3b8"}
        />

        <input
          type="text"
          placeholder="Search identities"
          value={search}
          onChange={(e) => onSearchChange?.(e.target.value)}
          style={{
            background: "transparent",
            border: "none",
            outline: "none",
            color: isDark ? "#e2e8f0" : "#1e293b",
            fontSize: "12px",
            width: "120px",
          }}
        />
      </div>
    </div>
  );
}

export default ViewDeviceToolbar;
