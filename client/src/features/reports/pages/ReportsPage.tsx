import {
  useMemo,
  useState,
} from "react";

import {
  Download,
  Wallet,
  CheckCircle2,
  CreditCard,
  Building2,
  Wrench,
  ClipboardList,
  FileText,
  TrendingUp,
  Info,
} from "lucide-react";

import ReportSummaryCard from "../components/ReportSummaryCard";
import ExpenseChart from "../components/ExpenseChart";
import OccupancyChart from "../components/OccupancyChart";
import MaintenanceChart from "../components/MaintenanceChart";
import ContractorPerformance from "../components/ContractorPerformance";
import ReportFilters from "../components/ReportFilters";
import ReportTable from "../components/ReportTable";

import {
  mockReports,
  mockOccupancy,
  mockMaintenanceStatus,
  mockContractorPerformance,
} from "../data/mockReports";

import type {
  ReportFilterValues,
  MonthlyExpense,
  ReportSummary,
} from "../types/report.types";

import {
  exportReport,
} from "../utils/exportReport";

const initialFilters: ReportFilterValues = {
  property: "All",
  startDate: "",
  endDate: "",
  status: "All",
};

function formatCurrency(amount: number) {
  return `Rs. ${amount.toLocaleString("en-LK")}`;
}

export default function ReportsPage() {
  const [filters, setFilters] =
    useState<ReportFilterValues>(initialFilters);

  const [notification, setNotification] =
    useState("");

  const properties = useMemo(
    () =>
      Array.from(
        new Set(
          mockReports.map(
            (report) => report.property,
          ),
        ),
      ).sort(),
    [],
  );

  const invalidDateRange =
    filters.startDate !== "" &&
    filters.endDate !== "" &&
    filters.startDate > filters.endDate;

  const filteredReports = useMemo(() => {
    if (invalidDateRange) return [];

    return mockReports
      .filter((report) => {
        const matchesProperty =
          filters.property === "All" ||
          report.property === filters.property;

        const matchesStatus =
          filters.status === "All" ||
          report.status === filters.status;

        const matchesStartDate =
          !filters.startDate ||
          report.date >= filters.startDate;

        const matchesEndDate =
          !filters.endDate ||
          report.date <= filters.endDate;

        return (
          matchesProperty &&
          matchesStatus &&
          matchesStartDate &&
          matchesEndDate
        );
      })
      .sort((a, b) =>
        b.date.localeCompare(a.date),
      );
  }, [filters, invalidDateRange]);

  const summary = useMemo<ReportSummary>(() => {
    const totalExpenses =
      filteredReports.reduce(
        (sum, report) =>
          sum + report.amount,
        0,
      );

    const paidAmount = filteredReports
      .filter(
        (report) => report.status === "Paid",
      )
      .reduce(
        (sum, report) =>
          sum + report.amount,
        0,
      );

    return {
      totalExpenses,
      paidAmount,
      outstandingAmount:
        totalExpenses - paidAmount,
      totalRecords: filteredReports.length,
    };
  }, [filteredReports]);

  const monthlyExpenses =
    useMemo<MonthlyExpense[]>(() => {
      const grouped = new Map<string, number>();

      filteredReports.forEach((report) => {
        const month = report.date.slice(0, 7);

        grouped.set(
          month,
          (grouped.get(month) ?? 0) +
            report.amount,
        );
      });

      return Array.from(grouped.entries())
        .sort(([a], [b]) =>
          a.localeCompare(b),
        )
        .map(([month, amount]) => {
          const date = new Date(
            `${month}-01T00:00:00`,
          );

          return {
            month: date.toLocaleDateString(
              "en-US",
              {
                month: "short",
                year: "numeric",
              },
            ),
            amount,
          };
        });
    }, [filteredReports]);

  const totalUnits = mockOccupancy.reduce(
    (sum, item) => sum + item.value,
    0,
  );

  const occupiedUnits =
    mockOccupancy.find(
      (item) => item.name === "Occupied",
    )?.value ?? 0;

  const occupancyRate =
    totalUnits > 0
      ? Math.round(
          (occupiedUnits / totalUnits) * 100,
        )
      : 0;

  const totalMaintenance =
    mockMaintenanceStatus.reduce(
      (sum, item) => sum + item.value,
      0,
    );

  const completedMaintenance =
    mockMaintenanceStatus.find(
      (item) => item.name === "Completed",
    )?.value ?? 0;

  const maintenanceRate =
    totalMaintenance > 0
      ? Math.round(
          (completedMaintenance /
            totalMaintenance) *
            100,
        )
      : 0;

  const paymentRate =
    summary.totalExpenses > 0
      ? Math.round(
          (summary.paidAmount /
            summary.totalExpenses) *
            100,
        )
      : 0;

  function handleFilterChange(
    updatedFilters: ReportFilterValues,
  ) {
    setFilters(updatedFilters);
    setNotification("");
  }

  function handleResetFilters() {
    setFilters(initialFilters);
    setNotification("");
  }

  function handleExport() {
    if (filteredReports.length === 0) {
      setNotification(
        "No records available to export.",
      );

      return;
    }

    try {
      exportReport(filteredReports);

      setNotification(
        "CSV report download started.",
      );
    } catch {
      setNotification(
        "Unable to export the report. Please try again.",
      );
    }
  }

  return (
    <div className="min-w-0 space-y-8">
      {/* Page Header */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-2 text-sm font-medium text-[#1D6B55]">
            Property Management
          </p>

          <h1 className="text-2xl font-bold tracking-tight text-[#123B32] md:text-3xl">
            Reports & Analytics
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Monitor property performance,
            financial reports and operational
            analytics.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExport}
          disabled={filteredReports.length === 0}
          className="flex w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-[#123B32] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1D6B55] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
        >
          <Download size={18} />
          Export Report
        </button>
      </section>

      {/* Notification */}
      {notification && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-600"
        >
          <span>{notification}</span>

          <button
            type="button"
            onClick={() => setNotification("")}
            className="font-semibold text-[#1D6B55] hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Financial Summary */}
      <section>
        <div className="mb-4">
          <h2 className="text-lg font-bold text-[#123B32]">
            Financial Overview
          </h2>

          <p className="mt-1 text-sm text-slate-400">
            Summary of selected expense records
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          <ReportSummaryCard
            title="Total Expenses"
            value={formatCurrency(
              summary.totalExpenses,
            )}
            description="Combined expense amount"
            icon={Wallet}
            color="bg-[#E9F4EF] text-[#1D6B55]"
          />

          <ReportSummaryCard
            title="Total Paid Amount"
            value={formatCurrency(
              summary.paidAmount,
            )}
            description="Successfully completed payments"
            icon={CheckCircle2}
            color="bg-emerald-50 text-emerald-600"
            valueColor="text-emerald-600"
          />

          <ReportSummaryCard
            title="Outstanding Amount"
            value={formatCurrency(
              summary.outstandingAmount,
            )}
            description="Pending and overdue payments"
            icon={CreditCard}
            color="bg-amber-50 text-amber-600"
            valueColor="text-amber-600"
          />

          <ReportSummaryCard
            title="Total Records"
            value={summary.totalRecords}
            description="Selected expense records"
            icon={FileText}
            color="bg-blue-50 text-blue-600"
          />
        </div>
      </section>

      {/* Report Filters */}
      <ReportFilters
        filters={filters}
        properties={properties}
        onChange={handleFilterChange}
        onReset={handleResetFilters}
      />

      {invalidDateRange && (
        <p
          role="alert"
          className="rounded-xl bg-red-50 p-4 text-sm text-red-600"
        >
          Start date must be before or equal
          to the end date.
        </p>
      )}

      {/* Financial Analytics */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="min-w-0 xl:col-span-2">
          <ExpenseChart
            data={monthlyExpenses}
          />
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-[#123B32]">
                Payment Overview
              </h2>

              <p className="mt-1 text-sm text-slate-400">
                Expense payment performance
              </p>
            </div>

            <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
              <TrendingUp size={20} />
            </div>
          </div>

          <div className="mt-8 text-center">
            <p className="text-4xl font-bold text-[#1D6B55]">
              {paymentRate}%
            </p>

            <p className="mt-2 text-sm text-slate-400">
              Payment Completion Rate
            </p>
          </div>

          <div
            className="mt-6 h-3 overflow-hidden rounded-full bg-slate-100"
            role="progressbar"
            aria-label="Payment completion rate"
            aria-valuenow={paymentRate}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className="h-full rounded-full bg-[#1D6B55] transition-all duration-300"
              style={{
                width: `${paymentRate}%`,
              }}
            />
          </div>

          <div className="mt-7 space-y-4">
            <div className="rounded-xl bg-emerald-50 p-4">
              <p className="text-xs font-medium text-emerald-600">
                Paid Amount
              </p>

              <p className="mt-2 text-lg font-bold text-emerald-700">
                {formatCurrency(
                  summary.paidAmount,
                )}
              </p>
            </div>

            <div className="rounded-xl bg-amber-50 p-4">
              <p className="text-xs font-medium text-amber-600">
                Outstanding Amount
              </p>

              <p className="mt-2 text-lg font-bold text-amber-700">
                {formatCurrency(
                  summary.outstandingAmount,
                )}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Operational Summary */}
      <section>
        <div className="mb-5">
          <h2 className="text-lg font-bold text-[#123B32]">
            Operational Overview
          </h2>

          <p className="mt-1 text-sm text-slate-400">
            Overall property and maintenance
            performance
          </p>
        </div>

        <div className="mb-5 flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-500">
          <Info
            size={18}
            className="mt-0.5 shrink-0 text-[#1D6B55]"
          />

          <p>
            Operational analytics show overall
            demo data. Financial report filters
            do not affect this section.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          <ReportSummaryCard
            title="Total Units"
            value={totalUnits}
            description="Registered property units"
            icon={Building2}
            color="bg-[#E9F4EF] text-[#1D6B55]"
          />

          <ReportSummaryCard
            title="Occupancy Rate"
            value={`${occupancyRate}%`}
            description="Currently occupied units"
            icon={TrendingUp}
            color="bg-blue-50 text-blue-600"
          />

          <ReportSummaryCard
            title="Maintenance Requests"
            value={totalMaintenance}
            description="Total maintenance requests"
            icon={Wrench}
            color="bg-amber-50 text-amber-600"
          />

          <ReportSummaryCard
            title="Completion Rate"
            value={`${maintenanceRate}%`}
            description="Completed maintenance requests"
            icon={ClipboardList}
            color="bg-emerald-50 text-emerald-600"
          />
        </div>
      </section>

      {/* Operational Charts */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <OccupancyChart
          data={mockOccupancy}
        />

        <MaintenanceChart
          data={mockMaintenanceStatus}
        />
      </section>

      {/* Contractor Performance */}
      <ContractorPerformance
        data={mockContractorPerformance}
      />

      {/* Detailed Reports */}
      <ReportTable
        reports={filteredReports}
      />

      {/* Footer */}
      <footer className="border-t border-slate-200 py-5 text-center">
        <p className="text-xs text-slate-400">
          © {new Date().getFullYear()}{" "}
          PropertyCare LK. All rights reserved.
        </p>
      </footer>
    </div>
  );
}