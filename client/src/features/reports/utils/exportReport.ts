import type {
  ReportRecord,
} from "../types/report.types";

function escapeCsv(
  value: string | number,
): string {
  let text = String(value);

  if (
    typeof value === "string" &&
    /^[\s]*[=+\-@]/.test(text)
  ) {
    text = "'" + text;
  }

  return `"${text.replace(/"/g, '""')}"`;
}

export function exportReport(
  reports: ReportRecord[],
): void {
  const headers = [
    "Report ID",
    "Description",
    "Property",
    "Contractor",
    "Category",
    "Date",
    "Amount (LKR)",
    "Status",
  ];

  const rows = reports.map((report) => [
    report.id,
    report.title,
    report.property,
    report.contractor,
    report.category,
    report.date,
    report.amount,
    report.status,
  ]);

  const csvContent = [headers, ...rows]
    .map((row) =>
      row.map(escapeCsv).join(","),
    )
    .join("\r\n");

  const blob = new Blob(
    ["\uFEFF", csvContent],
    {
      type: "text/csv;charset=utf-8;",
    },
  );

  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");

  const date = new Date()
    .toISOString()
    .slice(0, 10);

  link.href = url;

  link.download =
    `PropertyCare-LK-Report-${date}.csv`;

  document.body.appendChild(link);

  link.click();

  link.remove();

  window.setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1000);
}