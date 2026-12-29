import {
  Eye,
  Pencil,
  Trash2,
} from "lucide-react";

import type { Quotation } from "../types/quotation.types";

interface QuotationTableProps {
  quotations: Quotation[];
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

export default function QuotationTable({
  quotations,
  canEdit,
  canDelete,
  onView,
  onEdit,
  onDelete,
}: QuotationTableProps) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">

      <table className="w-full min-w-250 text-left text-sm">

        <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
          <tr>
            <th className="px-5 py-4">Quotation</th>
            <th className="px-5 py-4">Property</th>
            <th className="px-5 py-4">Contractor</th>
            <th className="px-5 py-4">Amount</th>
            <th className="px-5 py-4">Date</th>
            <th className="px-5 py-4">Valid Until</th>
            <th className="px-5 py-4">Status</th>
            <th className="px-5 py-4 text-right">Actions</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-100">

          {quotations.map((quotation) => (
            <tr
              key={quotation.id}
              className="transition hover:bg-slate-50"
            >

              <td className="px-5 py-4">
                <p className="font-semibold text-[#123B32]">
                  {quotation.title}
                </p>

                <p className="mt-1 text-xs text-slate-400">
                  {`#${quotation.id.slice(-8).toUpperCase()}`}
                </p>
              </td>

              <td className="px-5 py-4 text-slate-600">
                {quotation.property}
              </td>

              <td className="px-5 py-4 text-slate-600">
                {quotation.contractor}
              </td>

              <td className="whitespace-nowrap px-5 py-4 font-bold text-[#123B32]">
                Rs. {quotation.amount.toLocaleString("en-LK")}
              </td>

              <td className="whitespace-nowrap px-5 py-4 text-slate-500">
                {quotation.quotationDate}
              </td>

              <td className="whitespace-nowrap px-5 py-4 text-slate-500">
                {quotation.validUntil}
              </td>

              <td className="px-5 py-4">
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[quotation.status]}`}
                >
                  {quotation.status}
                </span>
              </td>

              <td className="px-5 py-4">

                <div className="flex justify-end gap-1">

                  <button
                    type="button"
                    onClick={() => onView(quotation)}
                    aria-label="View quotation"
                    title="View quotation"
                    className="rounded-lg p-2 text-[#1D6B55] hover:bg-[#E9F4EF]"
                  >
                    <Eye size={17} />
                  </button>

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
              </td>

            </tr>
          ))}

        </tbody>
      </table>
    </div>
  );
}
