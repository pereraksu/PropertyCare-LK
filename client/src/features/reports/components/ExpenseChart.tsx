import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import { Wallet } from "lucide-react";

import type { MonthlyExpense } from "../types/report.types";

interface ExpenseChartProps {
  data: MonthlyExpense[];
}

export default function ExpenseChart({
  data,
}: ExpenseChartProps) {
  const total = data.reduce(
    (sum, item) => sum + item.amount,
    0,
  );

  return (
    <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[#123B32]">
            Monthly Expenses
          </h2>

          <p className="mt-1 text-sm text-slate-400">
            Monthly financial expense overview
          </p>
        </div>

        <div className="rounded-xl bg-[#E9F4EF] p-3 text-[#1D6B55]">
          <Wallet size={20} />
        </div>
      </div>

      <div className="mt-7 h-72 w-full min-w-0">
        {data.length === 0 ? (
          <div className="flex h-full items-center justify-center text-sm text-slate-400">
            No expense data available.
          </div>
        ) : (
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
                dataKey="month"
                axisLine={false}
                tickLine={false}
                tick={{
                  fontSize: 11,
                  fill: "#94A3B8",
                }}
              />

              <YAxis
                axisLine={false}
                tickLine={false}
                width={45}
                tick={{
                  fontSize: 11,
                  fill: "#94A3B8",
                }}
                tickFormatter={(value: number) =>
                  `${value / 1000}K`
                }
              />

              <Tooltip
                formatter={(value) =>
                  `Rs. ${Number(value).toLocaleString("en-LK")}`
                }
                contentStyle={{
                  borderRadius: "12px",
                  border: "1px solid #E2E8F0",
                }}
                cursor={{ fill: "#F3F8F5" }}
              />

              <Bar
                dataKey="amount"
                name="Expenses"
                fill="#1D6B55"
                radius={[6, 6, 0, 0]}
                maxBarSize={45}
              />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      <div className="mt-5 border-t border-slate-100 pt-5">
        <p className="text-xs text-slate-400">
          Total Expenses
        </p>

        <p className="mt-1 text-xl font-bold text-[#123B32]">
          Rs. {total.toLocaleString("en-LK")}
        </p>
      </div>
    </div>
  );
}