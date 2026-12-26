import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import { Building2 } from "lucide-react";

import type { ChartItem } from "../types/report.types";

interface OccupancyChartProps {
  data: ChartItem[];
}

export default function OccupancyChart({
  data,
}: OccupancyChartProps) {
  const total = data.reduce(
    (sum, item) => sum + item.value,
    0,
  );

  const occupied =
    data.find((item) => item.name === "Occupied")
      ?.value ?? 0;

  const occupancyRate =
    total > 0
      ? Math.round((occupied / total) * 100)
      : 0;

  return (
    <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[#123B32]">
            Unit Occupancy
          </h2>

          <p className="mt-1 text-sm text-slate-400">
            Current occupancy distribution
          </p>
        </div>

        <div className="rounded-xl bg-[#E9F4EF] p-3 text-[#1D6B55]">
          <Building2 size={20} />
        </div>
      </div>

      <div className="relative mt-5 h-60 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius="58%"
              outerRadius="82%"
              paddingAngle={4}
              stroke="none"
            >
              {data.map((item) => (
                <Cell
                  key={item.name}
                  fill={item.color}
                />
              ))}
            </Pie>

            <Tooltip />
          </PieChart>
        </ResponsiveContainer>

        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <p className="text-3xl font-bold text-[#123B32]">
            {occupancyRate}%
          </p>

          <p className="mt-1 text-xs text-slate-400">
            Occupancy Rate
          </p>
        </div>
      </div>

      <div className="mt-3 space-y-4">
        {data.map((item) => (
          <div
            key={item.name}
            className="flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3">
              <span
                className="h-3 w-3 rounded-full"
                style={{
                  backgroundColor: item.color,
                }}
              />

              <span className="text-sm text-slate-600">
                {item.name}
              </span>
            </div>

            <span className="text-sm font-bold text-slate-800">
              {item.value}
            </span>
          </div>
        ))}
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
        <span className="text-sm text-slate-500">
          Total Units
        </span>

        <span className="font-bold text-[#123B32]">
          {total}
        </span>
      </div>
    </div>
  );
}