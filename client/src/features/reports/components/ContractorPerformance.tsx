import {
  Users,
  Star,
  CheckCircle2,
} from "lucide-react";

import type {
  ContractorPerformanceRecord,
} from "../types/report.types";

interface ContractorPerformanceProps {
  data: ContractorPerformanceRecord[];
}

export default function ContractorPerformance({
  data,
}: ContractorPerformanceProps) {
  const sortedContractors = [...data].sort(
    (a, b) => b.rating - a.rating,
  );

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[#123B32]">
            Contractor Performance
          </h2>

          <p className="mt-1 text-sm text-slate-400">
            Contractor ratings and job completion
          </p>
        </div>

        <div className="rounded-xl bg-purple-50 p-3 text-purple-600">
          <Users size={20} />
        </div>
      </div>

      <div className="mt-6 divide-y divide-slate-100">
        {sortedContractors.length === 0 && (
          <p className="py-8 text-center text-sm text-slate-400">
            No contractor data available.
          </p>
        )}

        {sortedContractors.map((contractor) => {
          const completionRate =
            contractor.totalJobs > 0
              ? Math.round(
                  (contractor.completedJobs /
                    contractor.totalJobs) *
                    100,
                )
              : 0;

          const initials = contractor.name
            .split(" ")
            .map((word) => word.charAt(0))
            .slice(0, 2)
            .join("");

          return (
            <div
              key={contractor.id}
              className="py-4"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E9F4EF] text-sm font-bold text-[#1D6B55]">
                    {initials}
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-700">
                      {contractor.name}
                    </p>

                    <p className="mt-1 text-xs text-slate-400">
                      {contractor.specialization}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1 rounded-lg bg-amber-50 px-2 py-1 text-xs font-semibold text-amber-600">
                  <Star
                    size={14}
                    fill="currentColor"
                  />

                  {contractor.rating.toFixed(1)}
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="flex items-center gap-1 text-slate-500">
                  <CheckCircle2
                    size={14}
                    className="text-emerald-600"
                  />

                  {contractor.completedJobs} /{" "}
                  {contractor.totalJobs} jobs
                </span>

                <span className="font-semibold text-[#1D6B55]">
                  {completionRate}%
                </span>
              </div>

              <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-[#1D6B55]"
                  style={{
                    width: `${completionRate}%`,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}