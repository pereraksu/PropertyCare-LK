import {
  Filter,
  RotateCcw,
  CalendarDays,
} from "lucide-react";

import type {
  ReportFilterValues,
  ReportFilterStatus,
  ReportPropertyOption,
} from "../types/report.types";

interface ReportFiltersProps {
  filters: ReportFilterValues;
  properties: ReportPropertyOption[];
  onChange: (filters: ReportFilterValues) => void;
  onReset: () => void;
}

export default function ReportFilters({
  filters,
  properties,
  onChange,
  onReset,
}: ReportFiltersProps) {
  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-600 outline-none transition focus:border-[#1D6B55] focus:ring-2 focus:ring-[#1D6B55]/10";

  const hasFilters =
    filters.property !== "All" ||
    filters.status !== "All" ||
    filters.startDate !== "" ||
    filters.endDate !== "";

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Filter
            size={19}
            className="text-[#1D6B55]"
          />

          <h2 className="font-bold text-[#123B32]">
            Report Filters
          </h2>
        </div>

        {hasFilters && (
          <button
            type="button"
            onClick={onReset}
            className="flex items-center gap-2 text-sm font-medium text-[#1D6B55] hover:underline"
          >
            <RotateCcw size={15} />
            Clear Filters
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {/* Property Filter */}
        <div>
          <label
            htmlFor="report-property"
            className="mb-2 block text-sm font-medium text-slate-600"
          >
            Property
          </label>

          <select
            id="report-property"
            value={filters.property}
            onChange={(event) =>
              onChange({
                ...filters,
                property: event.target.value,
              })
            }
            className={inputClass}
          >
            <option value="All">
              All Properties
            </option>

            {properties.map((property) => (
              <option
                key={property.id}
                value={property.id}
              >
                {property.name}
              </option>
            ))}
          </select>
        </div>

        {/* Start Date */}
        <div>
          <label
            htmlFor="report-start-date"
            className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-600"
          >
            <CalendarDays size={15} />
            Start Date
          </label>

          <input
            id="report-start-date"
            type="date"
            value={filters.startDate}
            max={filters.endDate || undefined}
            onChange={(event) =>
              onChange({
                ...filters,
                startDate: event.target.value,
              })
            }
            className={inputClass}
          />
        </div>

        {/* End Date */}
        <div>
          <label
            htmlFor="report-end-date"
            className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-600"
          >
            <CalendarDays size={15} />
            End Date
          </label>

          <input
            id="report-end-date"
            type="date"
            value={filters.endDate}
            min={filters.startDate || undefined}
            onChange={(event) =>
              onChange({
                ...filters,
                endDate: event.target.value,
              })
            }
            className={inputClass}
          />
        </div>

        {/* Payment Status Filter */}
        <div>
          <label
            htmlFor="report-status"
            className="mb-2 block text-sm font-medium text-slate-600"
          >
            Payment Status
          </label>

          <select
            id="report-status"
            value={filters.status}
            onChange={(event) =>
              onChange({
                ...filters,
                status: event.target
                  .value as ReportFilterStatus,
              })
            }
            className={inputClass}
          >
            <option value="All">
              All Status
            </option>

            <option value="Paid">
              Paid
            </option>

            <option value="Pending">
              Pending
            </option>

            <option value="Overdue">
              Overdue
            </option>
          </select>
        </div>
      </div>
    </section>
  );
}
