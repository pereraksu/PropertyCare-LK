import type { LucideIcon } from "lucide-react";

interface ReportSummaryCardProps {
  title: string;
  value: string | number;
  description: string;
  icon: LucideIcon;
  color: string;
  valueColor?: string;
}

export default function ReportSummaryCard({
  title,
  value,
  description,
  icon: Icon,
  color,
  valueColor = "text-[#123B32]",
}: ReportSummaryCardProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-slate-500">
            {title}
          </p>

          <h3
            className={`mt-3 text-2xl font-bold tracking-tight ${valueColor}`}
          >
            {value}
          </h3>

          <p className="mt-2 text-xs text-slate-400">
            {description}
          </p>
        </div>

        <div className={`shrink-0 rounded-xl p-3 ${color}`}>
          <Icon size={22} />
        </div>
      </div>
    </div>
  );
}