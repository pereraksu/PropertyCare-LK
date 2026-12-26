import {
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";

import type {
  NotificationFilterValues,
  NotificationCategory,
  NotificationPriority,
  NotificationStatus,
} from "../types/notification.types";

interface NotificationFiltersProps {
  filters: NotificationFilterValues;
  onChange: (filters: NotificationFilterValues) => void;
  onClear: () => void;
}

const categories: NotificationCategory[] = [
  "Property",
  "Maintenance",
  "Contractor",
  "Quotation",
  "Work Order",
  "Expense",
  "System",
];

const priorities: NotificationPriority[] = [
  "Low",
  "Medium",
  "High",
  "Urgent",
];

const statuses: NotificationStatus[] = [
  "Read",
  "Unread",
];

const selectClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600 outline-none transition focus:border-[#1D6B55] focus:ring-2 focus:ring-[#1D6B55]/10";

export default function NotificationFilters({
  filters,
  onChange,
  onClear,
}: NotificationFiltersProps) {
  const hasActiveFilters =
    filters.search !== "" ||
    filters.category !== "All" ||
    filters.priority !== "All" ||
    filters.status !== "All";

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-[#123B32]">
          <SlidersHorizontal size={18} />

          <h2 className="text-sm font-bold">
            Notification Filters
          </h2>
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onClear}
            className="flex items-center gap-1 text-xs font-semibold text-[#1D6B55] hover:underline"
          >
            <X size={14} />
            Clear Filters
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {/* Search */}
        <div className="relative">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="search"
            aria-label="Search notifications"
            placeholder="Search notifications..."
            value={filters.search}
            onChange={(event) =>
              onChange({
                ...filters,
                search: event.target.value,
              })
            }
            className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm text-slate-600 outline-none transition placeholder:text-slate-400 focus:border-[#1D6B55] focus:ring-2 focus:ring-[#1D6B55]/10"
          />
        </div>

        {/* Category */}
        <select
          aria-label="Filter by category"
          value={filters.category}
          onChange={(event) =>
            onChange({
              ...filters,
              category: event.target.value as
                NotificationFilterValues["category"],
            })
          }
          className={selectClass}
        >
          <option value="All">
            All Categories
          </option>

          {categories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>

        {/* Priority */}
        <select
          aria-label="Filter by priority"
          value={filters.priority}
          onChange={(event) =>
            onChange({
              ...filters,
              priority: event.target.value as
                NotificationFilterValues["priority"],
            })
          }
          className={selectClass}
        >
          <option value="All">
            All Priorities
          </option>

          {priorities.map((priority) => (
            <option key={priority} value={priority}>
              {priority}
            </option>
          ))}
        </select>

        {/* Status */}
        <select
          aria-label="Filter by status"
          value={filters.status}
          onChange={(event) =>
            onChange({
              ...filters,
              status: event.target.value as
                NotificationFilterValues["status"],
            })
          }
          className={selectClass}
        >
          <option value="All">
            All Status
          </option>

          {statuses.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </div>
    </section>
  );
}