
import * as XLSX from "xlsx";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

// Excel Export
export const exportExcel = (
  data = [],
  columns = [],
  fileName = "Export"
) => {
  if (!data.length) return;

  const rows = data.map((item) => {
    const row = {};

    columns.forEach((col) => {
      row[col.label] = item[col.key] ?? "N/A";
    });

    return row;
  });

  const worksheet = XLSX.utils.json_to_sheet(rows);

  worksheet["!cols"] = columns.map((col) => ({
    wch: Math.max(String(col.label).length + 3, 18),
  }));

  const workbook = XLSX.utils.book_new();

  XLSX.utils.book_append_sheet(workbook, worksheet, "Data");

  XLSX.writeFile(workbook, `${fileName}.xlsx`);
};

// CSV Export
export const exportCSV = (
  data = [],
  columns = [],
  fileName = "Export"
) => {
  if (!data.length) return;

  const rows = data.map((item) => {
    const row = {};

    columns.forEach((col) => {
      row[col.label] = item[col.key] ?? "N/A";
    });

    return row;
  });

  const worksheet = XLSX.utils.json_to_sheet(rows);
  const csv = XLSX.utils.sheet_to_csv(worksheet);

  const blob = new Blob(["\uFEFF" + csv], {
    type: "text/csv;charset=utf-8;",
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = `${fileName}.csv`;
  link.click();

  URL.revokeObjectURL(url);
};

// Copy Export
export const exportCopy = async (
  data = [],
  columns = []
) => {
  if (!data.length) return;

  const headers = columns.map((col) => col.label).join("\t");

  const rows = data.map((item) =>
    columns.map((col) => item[col.key] ?? "N/A").join("\t")
  );

  try {
    await navigator.clipboard.writeText(
      [headers, ...rows].join("\n")
    );

    alert("Data copied successfully!");
  } catch (error) {
    console.error("Copy failed:", error);
    alert("Unable to copy data.");
  }
};

// PDF Export
export const exportPDF = (
  data = [],
  columns = [],
  fileName = "Export"
) => {
  if (!data.length) return;

  const doc = new jsPDF({
    orientation: "landscape",
    unit: "mm",
    format: "a4",
  });

  doc.setFontSize(16);
  doc.text(`${fileName} Report`, 14, 15);

  doc.setFontSize(9);
  doc.text(`Total Records: ${data.length}`, 14, 22);

  autoTable(doc, {
    startY: 28,

    head: [
      columns.map((col) => col.label),
    ],

    body: data.map((item) =>
      columns.map((col) => item[col.key] ?? "N/A")
    ),

    theme: "grid",

    styles: {
      fontSize: 8,
      cellPadding: 3,
      overflow: "linebreak",
    },

    headStyles: {
      fillColor: [15, 31, 58],
      textColor: [255, 255, 255],
      fontStyle: "bold",
    },

    alternateRowStyles: {
      fillColor: [241, 245, 249],
    },

    margin: {
      left: 10,
      right: 10,
    },
  });

  doc.save(`${fileName}.pdf`);
};
