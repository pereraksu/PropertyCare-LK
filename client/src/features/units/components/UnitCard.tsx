import {
  Building2,
  Layers,
  BedDouble,
  Bath,
  Maximize,
  Eye,
  Pencil,
  Trash2,
  UserRound,
} from "lucide-react";

import type { Unit } from "../types/unit.types";

interface UnitCardProps {
  unit: Unit;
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

export default function UnitCard({
  unit,
  canEdit,
  canDelete,
  onView,
  onEdit,
  onDelete,
}: UnitCardProps) {
  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md">
      <div className="flex h-32 items-center justify-center bg-[#E9F4EF]">
        <Building2 size={42} className="text-[#1D6B55]" />
      </div>

      <div className="p-5">
        <div className="mb-3 flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-slate-400">
            {unit.id}
          </span>

          <span
            className={
              "rounded-full px-3 py-1 text-xs font-semibold " +
              statusStyles[unit.status]
            }
          >
            {unit.status}
          </span>
        </div>

        <h3 className="text-lg font-bold text-[#123B32]">
          Unit {unit.unitNumber}
        </h3>

        <p className="mt-1 flex items-center gap-2 text-sm text-slate-500">
          <Building2 size={15} className="shrink-0" />
          {unit.propertyName}
        </p>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <div className="rounded-lg bg-slate-50 p-3">
            <p className="text-xs text-slate-400">
              Unit Type
            </p>
            <p className="mt-1 text-sm font-semibold text-slate-700">
              {unit.type}
            </p>
          </div>

          <div className="rounded-lg bg-slate-50 p-3">
            <p className="flex items-center gap-1 text-xs text-slate-400">
              <Layers size={13} />
              Floor
            </p>
            <p className="mt-1 text-sm font-semibold text-slate-700">
              {unit.floor}
            </p>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-slate-500">
          <span className="flex items-center gap-1">
            <BedDouble size={16} />
            {unit.bedrooms} Beds
          </span>

          <span className="flex items-center gap-1">
            <Bath size={16} />
            {unit.bathrooms} Baths
          </span>

          <span className="flex items-center gap-1">
            <Maximize size={15} />
            {unit.area.toLocaleString()} sqft
          </span>
        </div>

        <div className="mt-4 flex items-center gap-2 text-xs text-slate-500">
          <UserRound size={15} />
          {unit.tenantName || "No tenant assigned"}
        </div>

        <div className="mt-5">
          <p className="text-xs text-slate-400">
            Monthly Rent
          </p>

          <p className="mt-1 text-xl font-bold text-[#123B32]">
            Rs. {unit.monthlyRent.toLocaleString("en-LK")}
          </p>
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={() => onView(unit)}
            className="flex items-center gap-2 text-sm font-semibold text-[#1D6B55] hover:underline"
          >
            <Eye size={17} />
            View Details
          </button>

          <div className="flex items-center gap-2">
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
        </div>
      </div>
    </article>
  );
}
