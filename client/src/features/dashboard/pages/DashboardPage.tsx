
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
} from "lucide-react";

const stats = [
  {
    title: "Total Properties",
    value: "124",
    change: "+12.5%",
    description: "Compared to last month",
    icon: Building2,
    positive: true,
    color: "bg-blue-50 text-blue-600",
  },
  {
    title: "Maintenance Requests",
    value: "28",
    change: "+4.2%",
    description: "Compared to last month",
    icon: Wrench,
    positive: false,
    color: "bg-amber-50 text-amber-600",
  },
  {
    title: "Active Contractors",
    value: "18",
    change: "+8.4%",
    description: "Compared to last month",
    icon: Users,
    positive: true,
    color: "bg-purple-50 text-purple-600",
  },
  {
    title: "Monthly Expenses",
    value: "Rs. 485K",
    change: "-6.2%",
    description: "Compared to last month",
    icon: Wallet,
    positive: true,
    color: "bg-emerald-50 text-emerald-600",
  },
];

const activities = [
  {
    title: "Maintenance request created",
    detail: "Water leakage - Apartment 204",
    time: "10 minutes ago",
    icon: Wrench,
    color: "bg-amber-50 text-amber-600",
  },
  {
    title: "New property registered",
    detail: "Green Valley Residence",
    time: "1 hour ago",
    icon: Building2,
    color: "bg-blue-50 text-blue-600",
  },
  {
    title: "Work order completed",
    detail: "Electrical repair - Unit 105",
    time: "3 hours ago",
    icon: CheckCircle2,
    color: "bg-emerald-50 text-emerald-600",
  },
  {
    title: "New quotation received",
    detail: "ABC Construction Services",
    time: "Yesterday",
    icon: FileText,
    color: "bg-purple-50 text-purple-600",
  },
];

const expenses = [
  { month: "Jan", amount: 45 },
  { month: "Feb", amount: 65 },
  { month: "Mar", amount: 50 },
  { month: "Apr", amount: 80 },
  { month: "May", amount: 60 },
  { month: "Jun", amount: 90 },
  { month: "Jul", amount: 72 },
  { month: "Aug", amount: 55 },
  { month: "Sep", amount: 75 },
  { month: "Oct", amount: 60 },
  { month: "Nov", amount: 85 },
  { month: "Dec", amount: 68 },
];

export default function DashboardPage() {
  return (
    <div className="space-y-8">

      {/* Welcome Section */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

        <div>
          <p className="mb-2 text-sm font-medium text-[#1D6B55]">
            Welcome back, Administrator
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
            December 25, 2026
          </div>

          <button className="flex items-center gap-2 rounded-xl bg-[#123B32] px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1D6B55]">
            <Plus size={18} />
            Add Property
          </button>

        </div>
      </section>

      {/* Statistics Cards */}
      <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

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

                <span
                  className={`flex items-center gap-1 text-xs font-semibold ${
                    stat.positive
                      ? "text-emerald-600"
                      : "text-amber-600"
                  }`}
                >
                  {stat.positive ? (
                    <ArrowUpRight size={15} />
                  ) : (
                    <ArrowDownRight size={15} />
                  )}

                  {stat.change}
                </span>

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

            <button className="text-sm font-semibold text-[#1D6B55] hover:underline">
              View all
            </button>

          </div>

          <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-3">

            <div className="rounded-xl bg-[#F3F8F5] p-5">
              <div className="flex items-center gap-2 text-sm text-slate-500">
                <Building2 size={17} />
                Total Properties
              </div>

              <p className="mt-3 text-3xl font-bold text-[#123B32]">
                124
              </p>

              <p className="mt-2 text-xs text-slate-400">
                Registered properties
              </p>
            </div>

            <div className="rounded-xl bg-blue-50 p-5">
              <div className="flex items-center gap-2 text-sm text-blue-600">
                <CheckCircle2 size={17} />
                Occupied
              </div>

              <p className="mt-3 text-3xl font-bold text-blue-700">
                98
              </p>

              <p className="mt-2 text-xs text-blue-500">
                Currently occupied
              </p>
            </div>

            <div className="rounded-xl bg-amber-50 p-5">
              <div className="flex items-center gap-2 text-sm text-amber-600">
                <Clock size={17} />
                Vacant
              </div>

              <p className="mt-3 text-3xl font-bold text-amber-700">
                26
              </p>

              <p className="mt-2 text-xs text-amber-500">
                Available properties
              </p>
            </div>

          </div>

          {/* Occupancy Progress */}
          <div className="mt-7">

            <div className="mb-3 flex items-center justify-between">
              <p className="text-sm font-semibold text-slate-700">
                Property Occupancy Rate
              </p>

              <p className="text-sm font-bold text-[#123B32]">
                79%
              </p>
            </div>

            <div className="h-3 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-[#1D6B55]"
                style={{ width: "79%" }}
              />
            </div>

            <p className="mt-2 text-xs text-slate-400">
              98 out of 124 properties are currently occupied.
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
                12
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
                9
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
                7
              </span>
            </div>

          </div>

          <button className="mt-8 w-full rounded-xl border border-[#123B32] py-3 text-sm font-semibold text-[#123B32] transition hover:bg-[#123B32] hover:text-white">
            View Maintenance Requests
          </button>

        </div>

      </section>

      {/* Analytics and Activities */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">

        {/* Expense Chart */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm xl:col-span-2">

          <div className="flex flex-wrap items-center justify-between gap-3">

            <div>
              <h2 className="text-lg font-bold text-[#123B32]">
                Monthly Expenses
              </h2>

              <p className="mt-1 text-sm text-slate-400">
                Expense overview for the year
              </p>
            </div>

            <div className="rounded-lg bg-[#F3F8F5] px-3 py-2 text-xs font-semibold text-[#123B32]">
              Yearly Overview
            </div>

          </div>

          <div className="mt-8 flex items-end justify-between gap-2">

            {expenses.map((expense) => (
              <div
                key={expense.month}
                className="flex flex-1 flex-col items-center gap-3"
              >

                <div className="flex h-44 w-full items-end justify-center rounded-t-lg bg-slate-50">

                  <div
                    className="w-full max-w-8 rounded-t-md bg-[#1D6B55] transition-all duration-300 hover:bg-[#123B32]"
                    style={{
                      height: `${expense.amount}%`,
                    }}
                    title={`${expense.amount}%`}
                  />

                </div>

                <span className="text-[10px] font-medium text-slate-400 sm:text-xs">
                  {expense.month}
                </span>

              </div>
            ))}

          </div>

          <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-5">

            <div>
              <p className="text-xs text-slate-400">
                Total Expenses
              </p>

              <p className="mt-1 text-xl font-bold text-[#123B32]">
                Rs. 485,000
              </p>
            </div>

            <div className="flex items-center gap-1 text-xs font-semibold text-emerald-600">
              <TrendingUp size={15} />
              Expense Analytics
            </div>

          </div>

        </div>

        {/* Recent Activities */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

          <div className="flex items-center justify-between">

            <div>
              <h2 className="text-lg font-bold text-[#123B32]">
                Recent Activities
              </h2>

              <p className="mt-1 text-sm text-slate-400">
                Latest system updates
              </p>
            </div>

            <button
              aria-label="View activities"
              className="rounded-lg p-2 text-slate-400 hover:bg-slate-50"
            >
              <ArrowUpRight size={19} />
            </button>

          </div>

          <div className="mt-7 space-y-6">

            {activities.map((activity) => {
              const Icon = activity.icon;

              return (
                <div
                  key={activity.title}
                  className="relative flex gap-3"
                >

                  <div className={`z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${activity.color}`}>
                    <Icon size={18} />
                  </div>

                  <div className="min-w-0 flex-1">

                    <p className="text-sm font-semibold text-slate-700">
                      {activity.title}
                    </p>

                    <p className="mt-1 truncate text-xs text-slate-400">
                      {activity.detail}
                    </p>

                    <p className="mt-2 text-[11px] text-slate-400">
                      {activity.time}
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

          <button className="flex items-center gap-3 rounded-xl border border-slate-200 p-4 text-left transition hover:border-[#1D6B55] hover:bg-[#F3F8F5]">

            <div className="rounded-lg bg-[#E9F4EF] p-3 text-[#123B32]">
              <Plus size={20} />
            </div>

            <div>
              <p className="text-sm font-semibold text-slate-700">
                Add Property
              </p>

              <p className="text-xs text-slate-400">
                Register property
              </p>
            </div>

          </button>

          <button className="flex items-center gap-3 rounded-xl border border-slate-200 p-4 text-left transition hover:border-[#1D6B55] hover:bg-[#F3F8F5]">

            <div className="rounded-lg bg-amber-50 p-3 text-amber-600">
              <Wrench size={20} />
            </div>

            <div>
              <p className="text-sm font-semibold text-slate-700">
                Maintenance
              </p>

              <p className="text-xs text-slate-400">
                Create request
              </p>
            </div>

          </button>

          <button className="flex items-center gap-3 rounded-xl border border-slate-200 p-4 text-left transition hover:border-[#1D6B55] hover:bg-[#F3F8F5]">

            <div className="rounded-lg bg-blue-50 p-3 text-blue-600">
              <ClipboardList size={20} />
            </div>

            <div>
              <p className="text-sm font-semibold text-slate-700">
                Work Orders
              </p>

              <p className="text-xs text-slate-400">
                Manage work orders
              </p>
            </div>

          </button>

          <button className="flex items-center gap-3 rounded-xl border border-slate-200 p-4 text-left transition hover:border-[#1D6B55] hover:bg-[#F3F8F5]">

            <div className="rounded-lg bg-purple-50 p-3 text-purple-600">
              <FileText size={20} />
            </div>

            <div>
              <p className="text-sm font-semibold text-slate-700">
                Quotations
              </p>

              <p className="text-xs text-slate-400">
                View quotations
              </p>
            </div>

          </button>

        </div>

      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 py-5 text-center">
        <p className="text-xs text-slate-400">
          © 2026 PropertyCare LK. All rights reserved.
        </p>
      </footer>

    </div>
  );
}
