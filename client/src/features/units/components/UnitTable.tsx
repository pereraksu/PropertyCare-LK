import {
  Building2,
  Eye,
  Pencil,
  Trash2,
} from "lucide-react";

import type { Unit } from "../types/unit.types";

interface UnitTableProps {
  units: Unit[];
  canEdit: boolean;
  canDelete: boolean;
  onView: (unit: Unit) => void;
  onEdit: (unit: Unit) => void;
  onDelete: (unit: Unit) => void;
}

const statusStyles = {
  Occupied: "bg-emerald-50 text-emerald-700",
  Vacant: "bg-blue-50 text-blue-700",
  Maintenance: "bg-amber-50 text-amber-700",
};

export default function UnitTable({
  units,
  canEdit,
  canDelete,
  onView,
  onEdit,
  onDelete,
}: UnitTableProps) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-225 text-left">
          <thead className="border-b border-slate-200 bg-slate-50">
            <tr className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              <th className="px-5 py-4">Unit</th>
              <th className="px-5 py-4">Property</th>
              <th className="px-5 py-4">Type</th>
              <th className="px-5 py-4">Floor</th>
              <th className="px-5 py-4">Monthly Rent</th>
              <th className="px-5 py-4">Status</th>
              <th className="px-5 py-4">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {units.map((unit) => (
              <tr
                key={unit.id}
                className="transition hover:bg-slate-50"
              >
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E9F4EF] text-[#123B32]">
                      <Building2 size={20} />
                    </div>

                    <div>
                      <p className="text-sm font-semibold text-[#123B32]">
                        {unit.unitNumber}
                      </p>

                      <p className="mt-1 text-xs text-slate-400">
                        {unit.id}
                      </p>
                    </div>
                  </div>
                </td>

                <td className="px-5 py-4 text-sm text-slate-600">
                  {unit.propertyName}
                </td>

                <td className="px-5 py-4 text-sm text-slate-600">
                  {unit.type}
                </td>

                <td className="px-5 py-4 text-sm text-slate-600">
                  {unit.floor}
                </td>

                <td className="whitespace-nowrap px-5 py-4 text-sm font-semibold text-[#123B32]">
                  Rs. {unit.monthlyRent.toLocaleString("en-LK")}
                </td>

                <td className="px-5 py-4">
                  <span
                    className={
                      "whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold " +
                      statusStyles[unit.status]
                    }
                  >
                    {unit.status}
                  </span>
                </td>

                <td className="px-5 py-4">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onView(unit)}
                      aria-label="View unit"
                      title="View unit"
                      className="rounded-lg p-2 text-[#1D6B55] hover:bg-[#E9F4EF]"
                    >
                      <Eye size={17} />
                    </button>

                    {canEdit && (
                      <button
                        type="button"
                        onClick={() => onEdit(unit)}
                        aria-label="Edit unit"
                        title="Edit unit"
                        className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"
                      >
                        <Pencil size={17} />
                      </button>
                    )}

                    {canDelete && (
                      <button
                        type="button"
                        onClick={() => onDelete(unit)}
                        aria-label="Delete unit"
                        title="Delete unit"
                        className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                      >
                        <Trash2 size={17} />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}

            {units.length === 0 && (
              <tr>
                <td
                  colSpan={7}
                  className="px-5 py-12 text-center text-sm text-slate-400"
                >
                  No units found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
