import {
  FileText,
  Inbox,
} from "lucide-react";

import type {
  ReportRecord,
  ReportStatus,
} from "../types/report.types";

interface ReportTableProps {
  reports: ReportRecord[];
}

const statusStyles: Record<ReportStatus, string> = {
  Paid: "bg-emerald-50 text-emerald-600",
  Pending: "bg-amber-50 text-amber-600",
  Overdue: "bg-red-50 text-red-600",
};

export default function ReportTable({
  reports,
}: ReportTableProps) {
  const total = reports.reduce(
    (sum, report) => sum + report.amount,
    0,
  );

  return (
    <section className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center justify-between gap-3 p-5 sm:p-6">
        <div>
          <h2 className="text-lg font-bold text-[#123B32]">
            Detailed Expense Report
          </h2>

          <p className="mt-1 text-sm text-slate-400">
            {reports.length}{" "}
            {reports.length === 1
              ? "record"
              : "records"}{" "}
            on this page
          </p>
        </div>

        <div className="rounded-xl bg-[#E9F4EF] p-3 text-[#1D6B55]">
          <FileText size={20} />
        </div>
      </div>

      {reports.length === 0 ? (
        <div className="flex flex-col items-center justify-center border-t border-slate-100 px-5 py-16 text-center">
          <div className="rounded-2xl bg-slate-50 p-5 text-slate-400">
            <Inbox size={35} />
          </div>

          <h3 className="mt-4 font-semibold text-slate-700">
            No reports found
          </h3>

          <p className="mt-2 text-sm text-slate-400">
            Try changing or clearing your filters.
          </p>
        </div>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full min-w-225 text-left text-sm">
              <thead className="border-y border-slate-100 bg-slate-50">
                <tr className="text-xs font-semibold text-slate-500">
                  <th className="px-5 py-4">
                    Report ID
                  </th>

                  <th className="px-5 py-4">
                    Description
                  </th>

                  <th className="px-5 py-4">
                    Property
                  </th>

                  <th className="px-5 py-4">
                    Category
                  </th>

                  <th className="px-5 py-4">
                    Date
                  </th>

                  <th className="px-5 py-4">
                    Amount
                  </th>

                  <th className="px-5 py-4">
                    Status
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {reports.map((report) => (
                  <tr
                    key={report.id}
                    className="transition hover:bg-slate-50"
                  >
                    <td className="whitespace-nowrap px-5 py-4 text-xs font-medium text-slate-500">
                      {report.id}
                    </td>

                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-700">
                        {report.title}
                      </p>

                      <p className="mt-1 text-xs text-slate-400">
                        {report.contractor}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {report.property}
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {report.category}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-slate-500">
                      {report.date}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 font-bold text-[#123B32]">
                      Rs.{" "}
                      {report.amount.toLocaleString("en-LK")}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[report.status]}`}
                      >
                        {report.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-[#F3F8F5] p-5">
            <p className="text-sm font-medium text-slate-600">
              Page Total Amount
            </p>

            <p className="text-lg font-bold text-[#123B32]">
              Rs. {total.toLocaleString("en-LK")}
            </p>
          </div>
        </>
      )}
    </section>
  );
}
