import {
  FileText,
  Building2,
  Users,
  CalendarDays,
  Eye,
  Pencil,
  Trash2,
} from "lucide-react";

import type { Quotation } from "../types/quotation.types";

interface QuotationCardProps {
  quotation: Quotation;
  canEdit: boolean;
  canDelete: boolean;
  onView: (quotation: Quotation) => void;
  onEdit: (quotation: Quotation) => void;
  onDelete: (quotation: Quotation) => void;
}

const statusStyles = {
  Pending: "bg-amber-50 text-amber-700",
  Approved: "bg-emerald-50 text-emerald-700",
  Rejected: "bg-red-50 text-red-600",
};

export default function QuotationCard({
  quotation,
  canEdit,
  canDelete,
  onView,
  onEdit,
  onDelete,
}: QuotationCardProps) {
  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md">

      <div className="flex h-36 items-center justify-center bg-[#E9F4EF]">
        <FileText size={44} className="text-[#1D6B55]" />
      </div>

      <div className="space-y-4 p-5">

        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-slate-400">
            {`#${quotation.id.slice(-8).toUpperCase()}`}
          </span>

          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[quotation.status]}`}
          >
            {quotation.status}
          </span>
        </div>

        <div>
          <h3 className="wrap-break-word text-lg font-bold text-[#123B32]">
            {quotation.title}
          </h3>

          <p className="mt-2 flex items-center gap-2 text-sm text-slate-500">
            <Building2 size={16} className="shrink-0" />
            {quotation.property}
          </p>

          <p className="mt-2 flex items-center gap-2 text-sm text-slate-500">
            <Users size={16} className="shrink-0" />
            {quotation.contractor}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3">

          <div className="rounded-xl bg-slate-50 p-3">
            <p className="flex items-center gap-1 text-xs text-slate-400">
              <CalendarDays size={13} />
              Quotation Date
            </p>

            <p className="mt-1 text-sm font-semibold text-slate-700">
              {quotation.quotationDate}
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 p-3">
            <p className="flex items-center gap-1 text-xs text-slate-400">
              <CalendarDays size={13} />
              Valid Until
            </p>

            <p className="mt-1 text-sm font-semibold text-slate-700">
              {quotation.validUntil}
            </p>
          </div>

        </div>

        <div className="rounded-xl bg-[#F3F8F5] p-4">
          <p className="text-xs text-slate-500">
            Quotation Amount
          </p>

          <p className="mt-1 text-2xl font-bold text-[#123B32]">
            Rs. {quotation.amount.toLocaleString("en-LK")}
          </p>
        </div>

        <div className="flex items-center justify-between border-t border-slate-100 pt-4">

          <button
            type="button"
            onClick={() => onView(quotation)}
            className="flex items-center gap-2 text-sm font-semibold text-[#1D6B55] hover:underline"
          >
            <Eye size={17} />
            View Details
          </button>

          <div className="flex items-center gap-2">

            {canEdit && (<button
              type="button"
              onClick={() => onEdit(quotation)}
              aria-label="Edit quotation"
              title="Edit quotation"
              className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"
            >
              <Pencil size={17} />
            </button>)}

            {canDelete && (<button
              type="button"
              onClick={() => onDelete(quotation)}
              aria-label="Delete quotation"
              title="Delete quotation"
              className="rounded-lg p-2 text-red-500 hover:bg-red-50"
            >
              <Trash2 size={17} />
            </button>)}

          </div>
        </div>
      </div>
    </article>
  );
}
