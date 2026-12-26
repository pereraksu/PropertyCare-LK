import {
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import { Wrench } from "lucide-react";

import type { ChartItem } from "../types/report.types";

interface MaintenanceChartProps {
  data: ChartItem[];
}

export default function MaintenanceChart({
  data,
}: MaintenanceChartProps) {
  const total = data.reduce(
    (sum, item) => sum + item.value,
    0,
  );

  const completed =
    data.find((item) => item.name === "Completed")
      ?.value ?? 0;

  const completionRate =
    total > 0
      ? Math.round((completed / total) * 100)
      : 0;

  return (
    <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[#123B32]">
            Maintenance Analytics
          </h2>

          <p className="mt-1 text-sm text-slate-400">
            Maintenance request status overview
          </p>
        </div>

        <div className="rounded-xl bg-amber-50 p-3 text-amber-600">
          <Wrench size={20} />
        </div>
      </div>

      <div className="mt-7 h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{
              top: 10,
              right: 5,
              left: 0,
              bottom: 5,
            }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="#E2E8F0"
            />

            <XAxis
              dataKey="name"
              axisLine={false}
              tickLine={false}
              tick={{
                fontSize: 11,
                fill: "#94A3B8",
              }}
            />

            <YAxis
              allowDecimals={false}
              axisLine={false}
              tickLine={false}
              width={30}
              tick={{
                fontSize: 11,
                fill: "#94A3B8",
              }}
            />

            <Tooltip
              cursor={{ fill: "#F8FAFC" }}
            />

            <Bar
              dataKey="value"
              name="Requests"
              radius={[6, 6, 0, 0]}
              maxBarSize={65}
            >
              {data.map((item) => (
                <Cell
                  key={item.name}
                  fill={item.color}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-5 rounded-xl bg-[#F3F8F5] p-4">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm font-medium text-slate-600">
            Completion Rate
          </p>

          <p className="text-lg font-bold text-[#1D6B55]">
            {completionRate}%
          </p>
        </div>

        <div
          className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200"
          role="progressbar"
          aria-label="Maintenance completion rate"
          aria-valuenow={completionRate}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="h-full rounded-full bg-[#1D6B55]"
            style={{
              width: `${completionRate}%`,
            }}
          />
        </div>

        <p className="mt-2 text-xs text-slate-400">
          {completed} of {total} requests completed
        </p>
      </div>
    </div>
  );
}