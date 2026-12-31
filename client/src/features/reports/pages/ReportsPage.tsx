import {
  useEffect,
  useRef,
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
  RefreshCw,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import ReportSummaryCard from "../components/ReportSummaryCard";
import ExpenseChart from "../components/ExpenseChart";
import OccupancyChart from "../components/OccupancyChart";
import MaintenanceChart from "../components/MaintenanceChart";
import ContractorPerformance from "../components/ContractorPerformance";
import ReportFilters from "../components/ReportFilters";
import ReportTable from "../components/ReportTable";

import { useAuth } from "../../auth/hooks/useAuth";
import { useProperties } from "../../properties/hooks/useProperties";
import {
  useReports,
  fetchAllFinancialReportRecords,
} from "../hooks/useReports";

import type {
  ReportFilterValues,
  ReportPropertyOption,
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

// Only mounted for Admin and Manager, so Staff never loads financial filter options.
function FinancialFilters({
  filters,
  reportProperties,
  onChange,
  onReset,
}: {
  filters: ReportFilterValues;
  reportProperties?: ReportPropertyOption[];
  onChange: (filters: ReportFilterValues) => void;
  onReset: () => void;
}) {
  const propertyQuery = useProperties();
  const properties = reportProperties ??
    propertyQuery.properties.map(({ id, name }) => ({ id, name }));

  return (
    <>
      <ReportFilters
        filters={filters}
        properties={properties}
        onChange={onChange}
        onReset={onReset}
      />
      {propertyQuery.error && !reportProperties && (
        <div role="status" className="flex flex-wrap items-center gap-2 text-sm text-amber-700">
          <span>Property options could not be loaded.</span>
          <button
            type="button"
            onClick={() => void propertyQuery.fetchProperties()}
            className="font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}
    </>
  );
}

export default function ReportsPage() {
  const { user, loading } = useAuth();

  if (loading) {
    return <p role="status" className="p-4 text-sm text-slate-500">Loading reports...</p>;
  }

  if (!user?.isActive ||
      !["admin", "manager", "staff"].includes(user.role)) {
    return <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-600">You do not have permission to view reports.</p>;
  }

  // Reset filters and abort any export when the account or role changes.
  return <ReportsContent key={JSON.stringify([user.id, user.role])} />;
}

function ReportsContent() {
  const [filters, setFilters] =
    useState<ReportFilterValues>(initialFilters);

  const [notification, setNotification] =
    useState("");

  const [page, setPage] = useState(1);
  const [exporting, setExporting] = useState(false);
  const exportLock = useRef(false);
  const exportController = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      exportController.current?.abort();
    };
  }, []);
  const limit = 20;

  const {
    canViewFinancial,
    financialReport,
    operationalReport,
    financialLoading,
    operationalLoading,
    financialError,
    operationalError,
    invalidDateRange,
    fetching,
    refreshReports,
  } = useReports(filters, page, limit);

  const financial = !canViewFinancial || financialError || invalidDateRange
    ? undefined
    : financialReport;
  const operational = operationalError
    ? undefined
    : operationalReport;

  const summary = financial?.summary;
  const paymentRate = financial?.paymentOverview.paymentCompletionRate ?? 0;
  const pagination = financial?.pagination;
  const filteredReports = financial?.records ?? [];

  const monthlyExpenses = (financial?.monthlyExpenses ?? []).map((item) => ({
    ...item,
    month: /^\d{4}-\d{2}$/.test(item.month)
      ? new Date(`${item.month}-01T00:00:00Z`).toLocaleDateString(
          "en-US", { month: "short", year: "numeric", timeZone: "UTC" },
        )
      : item.month,
  }));

  function handleFilterChange(updatedFilters: ReportFilterValues) {
    setFilters(updatedFilters);
    setPage(1);
    setNotification("");
  }

  function handleResetFilters() {
    handleFilterChange(initialFilters);
  }

  async function handleExport() {
    if (!canViewFinancial || exportLock.current || !summary?.totalRecords ||
        financialLoading || fetching || financialError || invalidDateRange) return;

    exportLock.current = true;
    const controller = new AbortController();
    exportController.current = controller;
    setExporting(true);
    setNotification("");

    try {
      const records = await fetchAllFinancialReportRecords({ ...filters }, controller.signal);
      if (controller.signal.aborted) return;
      if (records.length === 0) {
        setNotification("No records available to export.");
        return;
      }
      exportReport(records);
      setNotification(`CSV download started: ${records.length} expense records.`);
    } catch {
      if (!controller.signal.aborted) {
        setNotification("Unable to export the report. Please refresh and try again.");
      }
    } finally {
      exportLock.current = false;
      exportController.current = null;
      if (!controller.signal.aborted) setExporting(false);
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
            {canViewFinancial
              ? "Monitor property performance, financial reports and operational analytics."
              : "Monitor property occupancy, maintenance and contractor performance."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void refreshReports()}
            disabled={fetching || exporting}
            className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-[#1D6B55] hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw size={17} className={fetching ? "animate-spin" : ""} />
            Refresh
          </button>
          {canViewFinancial && (
            <button
              type="button"
              onClick={() => void handleExport()}
              disabled={exporting || fetching || !summary?.totalRecords || financialLoading || !!financialError || invalidDateRange}
              className="flex w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-[#123B32] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1D6B55] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
            >
              <Download size={18} />
              {exporting ? "Exporting..." : "Export Report"}
            </button>
          )}
        </div>
      </section>

      {/* Notification */}
      {canViewFinancial && notification && (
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

      {canViewFinancial && (
        <>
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
                value={summary ? formatCurrency(summary.totalExpenses) : "—"}
                description="Combined expense amount"
                icon={Wallet}
                color="bg-[#E9F4EF] text-[#1D6B55]"
              />

              <ReportSummaryCard
                title="Total Paid Amount"
                value={summary ? formatCurrency(summary.paidAmount) : "—"}
                description="Successfully completed payments"
                icon={CheckCircle2}
                color="bg-emerald-50 text-emerald-600"
                valueColor="text-emerald-600"
              />

              <ReportSummaryCard
                title="Outstanding Amount"
                value={summary ? formatCurrency(summary.outstandingAmount) : "—"}
                description="Pending and overdue payments"
                icon={CreditCard}
                color="bg-amber-50 text-amber-600"
                valueColor="text-amber-600"
              />

              <ReportSummaryCard
                title="Total Records"
                value={summary?.totalRecords ?? "—"}
                description="Selected expense records"
                icon={FileText}
                color="bg-blue-50 text-blue-600"
              />
            </div>
          </section>

          {/* Report Filters */}
          <FinancialFilters
            filters={filters}
            reportProperties={financial?.properties}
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

          {!invalidDateRange && financialLoading && (
            <p role="status" className="rounded-xl bg-white p-4 text-sm text-slate-500">
              Loading financial reports...
            </p>
          )}
          {!invalidDateRange && financialError && (
            <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-600">
              Financial reports could not be loaded: {financialError}
            </p>
          )}

          {/* Financial Analytics */}
          {financial && summary && (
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

          )}
        </>
      )}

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
            Operational analytics use current database records.
            {canViewFinancial && " Financial report filters do not affect this section."}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          <ReportSummaryCard
            title="Total Units"
            value={operational?.occupancy.totalUnits ?? "—"}
            description="Registered property units"
            icon={Building2}
            color="bg-[#E9F4EF] text-[#1D6B55]"
          />

          <ReportSummaryCard
            title="Occupancy Rate"
            value={operational ? `${operational.occupancy.occupancyRate}%` : "—"}
            description="Currently occupied units"
            icon={TrendingUp}
            color="bg-blue-50 text-blue-600"
          />

          <ReportSummaryCard
            title="Maintenance Requests"
            value={operational?.maintenance.totalRequests ?? "—"}
            description="Total maintenance requests"
            icon={Wrench}
            color="bg-amber-50 text-amber-600"
          />

          <ReportSummaryCard
            title="Completion Rate"
            value={operational ? `${operational.maintenance.completionRate}%` : "—"}
            description="Completed maintenance requests"
            icon={ClipboardList}
            color="bg-emerald-50 text-emerald-600"
          />
        </div>
      </section>

      {operationalLoading && (
        <p role="status" className="rounded-xl bg-white p-4 text-sm text-slate-500">
          Loading operational reports...
        </p>
      )}
      {operationalError && (
        <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-600">
          Operational reports could not be loaded: {operationalError}
        </p>
      )}

      {/* Operational Charts */}
      {operational && (
        <>
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <OccupancyChart
            data={operational.occupancyChart}
          />

          <MaintenanceChart
            data={operational.maintenanceChart}
          />
        </section>

        {/* Contractor Performance */}
        <ContractorPerformance
          data={operational.contractorPerformance}
        />

        </>
      )}

      {/* Detailed Reports */}
      {canViewFinancial && financial && pagination && (
        <div className="space-y-3">
          <ReportTable reports={filteredReports} />

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-600">
            <p>
              {pagination.total === 0 ? "0 records" : `${pagination.total} matching records`}
              {" · "}
              Page {page} of {Math.max(1, pagination.totalPages)}
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setPage(1)}
                disabled={page === 1 || fetching}
                className="rounded-lg border border-slate-200 px-3 py-2 font-medium disabled:opacity-40"
              >
                First
              </button>
              <button
                type="button"
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                disabled={page === 1 || fetching}
                className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 font-medium disabled:opacity-40"
              >
                <ChevronLeft size={16} /> Previous
              </button>
              <button
                type="button"
                onClick={() => setPage((current) => current + 1)}
                disabled={page >= pagination.totalPages || fetching}
                className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 font-medium disabled:opacity-40"
              >
                Next <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </div>
      )}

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
