import {
  Building2,
  Wrench,
  Users,
  Wallet,
  ArrowUpRight,
  ArrowDownRight,
  Plus,
  ClipboardList,
  Clock,
  CheckCircle2,
  CalendarDays,
  FileText,
  TrendingUp,
  RefreshCw,
  Bell,
  LoaderCircle,
  AlertCircle,
  Minus,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useDashboard } from "../hooks/useDashboard";
import type { NotificationCategory } from "../types/dashboard.types";

const money = (amount: number) => "Rs. " + new Intl.NumberFormat("en-LK", {
  maximumFractionDigits: 2,
  minimumFractionDigits: 0,
}).format(amount);

const number = (value: number) => new Intl.NumberFormat("en-LK").format(value);

const activityStyles: Record<NotificationCategory, {
  icon: typeof Bell;
  color: string;
}> = {
  Property: { icon: Building2, color: "bg-blue-50 text-blue-600" },
  Maintenance: { icon: Wrench, color: "bg-amber-50 text-amber-600" },
  Contractor: { icon: Users, color: "bg-purple-50 text-purple-600" },
  Quotation: { icon: FileText, color: "bg-purple-50 text-purple-600" },
  "Work Order": { icon: ClipboardList, color: "bg-blue-50 text-blue-600" },
  Expense: { icon: Wallet, color: "bg-emerald-50 text-emerald-600" },
  System: { icon: Bell, color: "bg-slate-100 text-slate-600" },
};

function formatActivityDate(value: string): string {
  return new Intl.DateTimeFormat("en-LK", {
    timeZone: "Asia/Colombo",
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export default function DashboardPage() {
  const navigate = useNavigate();
  const { data, user, enabled, isError, errorMessage, isFetching, refetch } =
    useDashboard();

  if (!enabled) {
    return <p className="p-6 text-sm text-slate-500">Dashboard unavailable for this account.</p>;
  }

  if (isError) {
    return (
      <section className="rounded-2xl border border-red-100 bg-white p-6 text-slate-700 shadow-sm" role="alert">
        <div className="flex items-center gap-2 font-semibold text-red-700">
          <AlertCircle size={20} /> Unable to load dashboard
        </div>
        <p className="mt-2 text-sm">{errorMessage}</p>
        <button type="button" onClick={() => void refetch()} disabled={isFetching}
          className="mt-4 rounded-xl bg-[#123B32] px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">
          Try again
        </button>
      </section>
    );
  }

  if (!data) {
    return (
      <div className="flex min-h-64 items-center justify-center gap-3 text-slate-500" role="status">
        <LoaderCircle className="animate-spin" size={22} />
        Loading dashboard...
      </div>
    );
  }

  const { portfolio, maintenance, contractors, workOrders, quotations } = data;
  const canManage = user?.role === "admin" || user?.role === "manager";
  const financial = canManage && data.permissions.canViewFinancialOverview
    ? data.financial : null;

  const currentDate = new Intl.DateTimeFormat("en-LK", {
    dateStyle: "long", timeZone: "UTC",
  }).format(new Date(data.currentDate + "T00:00:00.000Z"));

  const change = financial?.monthlyChangePercentage ?? null;

  const stats = [
    {
      title: "Total Properties",
      value: number(portfolio.totalProperties),
      description: `${number(portfolio.totalUnits)} registered units`,
      icon: Building2,
      color: "bg-blue-50 text-blue-600",
      trend: null as number | null,
    },
    {
      title: "Maintenance Requests",
      value: number(maintenance.totalRequests),
      description: `${number(maintenance.pendingRequests)} pending requests`,
      icon: Wrench,
      color: "bg-amber-50 text-amber-600",
      trend: null as number | null,
    },
    {
      title: "Active Contractors",
      value: number(contractors.activeContractors),
      description: `${number(contractors.availableContractors)} available contractors`,
      icon: Users,
      color: "bg-purple-50 text-purple-600",
      trend: null as number | null,
    },
    ...(financial ? [{
      title: "Monthly Expenses",
      value: money(financial.currentMonthExpenses),
      description: change === null
        ? "No nonzero previous-month baseline"
        : "vs. previous full month",
      icon: Wallet,
      color: "bg-emerald-50 text-emerald-600",
      trend: change,
    }] : []),
  ];

  const expenses = financial?.monthlyExpenses ?? [];
  const maxExpense = Math.max(0, ...expenses.map(item => item.amount));
  return (
    <div className="space-y-8">

      {/* Welcome Section */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

        <div>
          <p className="mb-2 text-sm font-medium text-[#1D6B55]">
            Welcome back, {user?.name || "User"}
          </p>

          <h1 className="text-2xl font-bold tracking-tight text-[#123B32] md:text-3xl">
            Dashboard Overview
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Here is what's happening with your properties today.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">

          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600">
            <CalendarDays size={17} />
            {currentDate}
          </div>

          <button type="button" onClick={() => void refetch()} disabled={isFetching}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-600 disabled:opacity-60">
            <RefreshCw size={17} className={isFetching ? "animate-spin" : ""} />
            Refresh
          </button>
          <button type="button" onClick={() => navigate("/properties")}
            className="flex items-center gap-2 rounded-xl bg-[#123B32] px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1D6B55]">
            {canManage ? <Plus size={18} /> : <Building2 size={18} />}
            {canManage ? "Manage Properties" : "View Properties"}
          </button>

        </div>
      </section>

      {/* Statistics Cards */}
      <section className={`grid grid-cols-1 gap-5 sm:grid-cols-2 ${financial ? "xl:grid-cols-4" : "xl:grid-cols-3"}`}>

        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >

              <div className="flex items-start justify-between">

                <div>
                  <p className="text-sm font-medium text-slate-500">
                    {stat.title}
                  </p>

                  <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-800">
                    {stat.value}
                  </h2>
                </div>

                <div className={`rounded-xl p-3 ${stat.color}`}>
                  <Icon size={22} />
                </div>

              </div>

              <div className="mt-5 flex items-center gap-2">

                {stat.trend !== null && (
                  <span className={`flex shrink-0 items-center gap-1 text-xs font-semibold ${
                    stat.trend > 0 ? "text-amber-600" : stat.trend < 0 ? "text-emerald-600" : "text-slate-500"
                  }`}>
                    {stat.trend > 0 ? <ArrowUpRight size={15} /> :
                      stat.trend < 0 ? <ArrowDownRight size={15} /> : <Minus size={15} />}
                    {stat.trend > 0 ? "+" : ""}{stat.trend}%
                  </span>
                )}

                <span className="text-xs text-slate-400">
                  {stat.description}
                </span>

              </div>
            </div>
          );
        })}

      </section>

      {/* Main Dashboard Grid */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">

        {/* Property Portfolio */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm xl:col-span-2">

          <div className="flex flex-wrap items-center justify-between gap-3">

            <div>
              <h2 className="text-lg font-bold text-[#123B32]">
                Property Portfolio
              </h2>

              <p className="mt-1 text-sm text-slate-400">
                Overview of your property management portfolio
              </p>
            </div>

            <button type="button" onClick={() => navigate("/properties")} className="text-sm font-semibold text-[#1D6B55] hover:underline">
              View all
            </button>

          </div>

          <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2">

            <div className="rounded-xl bg-[#F3F8F5] p-5">
              <div className="flex items-center gap-2 text-sm text-slate-500">
                <Building2 size={17} />
                Total Properties
              </div>

              <p className="mt-3 text-3xl font-bold text-[#123B32]">
                {number(portfolio.totalProperties)}
              </p>

              <p className="mt-2 text-xs text-slate-400">
                Registered properties
              </p>
            </div>

            <div className="rounded-xl bg-blue-50 p-5">
              <div className="flex items-center gap-2 text-sm text-blue-600">
                <CheckCircle2 size={17} />
                Occupied Units
              </div>

              <p className="mt-3 text-3xl font-bold text-blue-700">
                {number(portfolio.occupiedUnits)}
              </p>

              <p className="mt-2 text-xs text-blue-500">
                Currently occupied units
              </p>
            </div>

            <div className="rounded-xl bg-amber-50 p-5">
              <div className="flex items-center gap-2 text-sm text-amber-600">
                <Clock size={17} />
                Vacant Units
              </div>

              <p className="mt-3 text-3xl font-bold text-amber-700">
                {number(portfolio.vacantUnits)}
              </p>

              <p className="mt-2 text-xs text-amber-500">
                Available units
              </p>
            </div>

            <div className="rounded-xl bg-slate-50 p-5">
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <Wrench size={17} />
                Under Maintenance
              </div>
              <p className="mt-3 text-3xl font-bold text-slate-700">
                {number(portfolio.underMaintenanceUnits)}
              </p>
              <p className="mt-2 text-xs text-slate-500">Units being maintained</p>
            </div>
          </div>

          {/* Occupancy Progress */}
          <div className="mt-7">

            <div className="mb-3 flex items-center justify-between">
              <p className="text-sm font-semibold text-slate-700">
                Unit Occupancy Rate
              </p>

              <p className="text-sm font-bold text-[#123B32]">
                {portfolio.occupancyRate}%
              </p>
            </div>

            <div className="h-3 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-[#1D6B55]"
                style={{ width: `${Math.max(0, Math.min(100, portfolio.occupancyRate))}%` }}
              />
            </div>

            <p className="mt-2 text-xs text-slate-400">
              {number(portfolio.occupiedUnits)} out of {number(portfolio.totalUnits)} registered units are currently occupied.
            </p>

          </div>

        </div>

        {/* Maintenance Overview */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

          <div>
            <h2 className="text-lg font-bold text-[#123B32]">
              Maintenance Overview
            </h2>

            <p className="mt-1 text-sm text-slate-400">
              Current maintenance status
            </p>
          </div>

          <div className="mt-7 space-y-6">

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">

                <div className="rounded-xl bg-amber-50 p-3 text-amber-600">
                  <Clock size={20} />
                </div>

                <div>
                  <p className="text-sm font-semibold text-slate-700">
                    Pending
                  </p>

                  <p className="text-xs text-slate-400">
                    Awaiting action
                  </p>
                </div>

              </div>

              <span className="text-xl font-bold text-slate-800">
                {number(maintenance.pendingRequests)}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">

                <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                  <Wrench size={20} />
                </div>

                <div>
                  <p className="text-sm font-semibold text-slate-700">
                    In Progress
                  </p>

                  <p className="text-xs text-slate-400">
                    Currently working
                  </p>
                </div>

              </div>

              <span className="text-xl font-bold text-slate-800">
                {number(maintenance.inProgressRequests)}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">

                <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
                  <CheckCircle2 size={20} />
                </div>

                <div>
                  <p className="text-sm font-semibold text-slate-700">
                    Completed
                  </p>

                  <p className="text-xs text-slate-400">
                    Successfully resolved
                  </p>
                </div>

              </div>

              <span className="text-xl font-bold text-slate-800">
                {number(maintenance.completedRequests)}
              </span>
            </div>

          </div>

          <button type="button" onClick={() => navigate("/maintenance")} className="mt-8 w-full rounded-xl border border-[#123B32] py-3 text-sm font-semibold text-[#123B32] transition hover:bg-[#123B32] hover:text-white">
            View Maintenance Requests
          </button>

        </div>

      </section>

      {/* Analytics and Activities */}
      <section className={`grid grid-cols-1 gap-6 ${financial ? "xl:grid-cols-3" : ""}`}>

        {/* Expense Chart */}
        {financial && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm xl:col-span-2">

          <div className="flex flex-wrap items-center justify-between gap-3">

            <div>
              <h2 className="text-lg font-bold text-[#123B32]">
                Monthly Expenses
              </h2>

              <p className="mt-1 text-sm text-slate-400">
                Actual recorded expenses by month (LKR)
              </p>
            </div>

            <div className="rounded-lg bg-[#F3F8F5] px-3 py-2 text-xs font-semibold text-[#123B32]">
              {data.currentYear} Overview
            </div>

          </div>

          <div className="mt-8 flex items-end justify-between gap-2 overflow-x-auto pb-2">

            {expenses.map((expense) => (
              <div
                key={expense.month}
                className="flex min-w-[4rem] flex-1 flex-col items-center gap-2"
              >

                <div className="flex h-44 w-full items-end justify-center rounded-t-lg bg-slate-50">

                  <div
                    className="w-full max-w-8 rounded-t-md bg-[#1D6B55] transition-all duration-300 hover:bg-[#123B32]"
                    style={{
                      height: `${maxExpense > 0 ? (expense.amount / maxExpense) * 100 : 0}%`,
                    }}
                    title={`${expense.month}: ${money(expense.amount)}`}
                    role="img"
                    aria-label={`${expense.month}: ${money(expense.amount)}`}
                  />

                </div>

                <span className="text-[10px] font-medium text-slate-400 sm:text-xs">
                  {expense.month}
                </span>
                <span className="max-w-full break-all text-center text-[10px] tabular-nums text-slate-600">
                  {number(expense.amount)}
                </span>

              </div>
            ))}

          </div>

          <p className="mt-2 text-xs text-slate-500">Bar height relative to the largest monthly total: {money(maxExpense)}</p>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-5">

            <div>
              <p className="text-xs text-slate-400">
                Yearly Total Expenses
              </p>

              <p className="mt-1 text-xl font-bold text-[#123B32]">
                {money(financial.currentYearExpenses)}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-400">Outstanding (all dates)</p>
              <p className="mt-1 text-lg font-bold text-amber-700">{money(financial.outstandingAmount)}</p>
            </div>
            <button type="button" onClick={() => navigate("/reports")}
              className="flex items-center gap-1 text-xs font-semibold text-emerald-600 hover:underline">
              <TrendingUp size={15} /> Expense Analytics
            </button>

          </div>

        </div>
        )}

        {/* Recent Activities */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

          <div className="flex items-center justify-between">

            <div>
              <h2 className="text-lg font-bold text-[#123B32]">
                Recent Activities
              </h2>

              <p className="mt-1 text-sm text-slate-400">
                Your latest notifications · {number(data.unreadNotifications)} unread
              </p>
            </div>

            <button
              type="button"
              onClick={() => navigate("/notifications")}
              aria-label="View activities"
              className="rounded-lg p-2 text-slate-400 hover:bg-slate-50"
            >
              <ArrowUpRight size={19} />
            </button>

          </div>

          <div className="mt-7 space-y-6">

            {data.recentActivities.length === 0 && (
              <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">No recent notifications.</p>
            )}
            {data.recentActivities.map((activity) => {
              const style = activityStyles[activity.category] ?? activityStyles.System;
              const Icon = style.icon;

              return (
                <div
                  key={activity.id}
                  className="relative flex gap-3"
                >

                  <div className={`z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${style.color}`}>
                    <Icon size={18} />
                  </div>

                  <div className="min-w-0 flex-1">

                    <p className="text-sm font-semibold text-slate-700">
                      {activity.title}
                    </p>

                    <p className="mt-1 break-words text-xs text-slate-500">
                      {activity.message}
                    </p>

                    <p className="mt-2 text-[11px] text-slate-400">
                      {formatActivityDate(activity.createdAt)}
                    </p>

                  </div>

                </div>
              );
            })}

          </div>

        </div>

      </section>

      {/* Quick Actions */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

        <div className="mb-5">
          <h2 className="text-lg font-bold text-[#123B32]">
            Quick Actions
          </h2>

          <p className="mt-1 text-sm text-slate-400">
            Quickly access frequently used features
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">

          <button type="button" onClick={() => navigate("/properties")} className="flex items-center gap-3 rounded-xl border border-slate-200 p-4 text-left transition hover:border-[#1D6B55] hover:bg-[#F3F8F5]">

            <div className="rounded-lg bg-[#E9F4EF] p-3 text-[#123B32]">
              <Plus size={20} />
            </div>

            <div>
              <p className="text-sm font-semibold text-slate-700">
                Properties
              </p>

              <p className="text-xs text-slate-400">
                {canManage ? "Register or view properties" : "View properties"}
              </p>
            </div>

          </button>

          <button type="button" onClick={() => navigate("/maintenance")} className="flex items-center gap-3 rounded-xl border border-slate-200 p-4 text-left transition hover:border-[#1D6B55] hover:bg-[#F3F8F5]">

            <div className="rounded-lg bg-amber-50 p-3 text-amber-600">
              <Wrench size={20} />
            </div>

            <div>
              <p className="text-sm font-semibold text-slate-700">
                Maintenance
              </p>

              <p className="text-xs text-slate-400">
                {canManage ? "Manage requests" : "View requests"}
              </p>
            </div>

          </button>

          <button type="button" onClick={() => navigate("/work-orders")} className="flex items-center gap-3 rounded-xl border border-slate-200 p-4 text-left transition hover:border-[#1D6B55] hover:bg-[#F3F8F5]">

            <div className="rounded-lg bg-blue-50 p-3 text-blue-600">
              <ClipboardList size={20} />
            </div>

            <div>
              <p className="text-sm font-semibold text-slate-700">
                Work Orders
              </p>

              <p className="text-xs text-slate-400">
                {number(workOrders.activeWorkOrders)} active work orders
              </p>
            </div>

          </button>

          <button type="button" onClick={() => navigate("/quotations")} className="flex items-center gap-3 rounded-xl border border-slate-200 p-4 text-left transition hover:border-[#1D6B55] hover:bg-[#F3F8F5]">

            <div className="rounded-lg bg-purple-50 p-3 text-purple-600">
              <FileText size={20} />
            </div>

            <div>
              <p className="text-sm font-semibold text-slate-700">
                Quotations
              </p>

              <p className="text-xs text-slate-400">
                {number(quotations.pendingQuotations)} pending quotations
              </p>
            </div>

          </button>

        </div>

      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 py-5 text-center">
        <p className="text-xs text-slate-400">
          © {data.currentYear} PropertyCare LK. All rights reserved.
        </p>
      </footer>

    </div>
  );
}
