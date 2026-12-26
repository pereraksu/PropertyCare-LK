
import {
  Building2,
  MapPin,
  Layers,
  Eye,
  Pencil,
  Trash2,
} from "lucide-react";

import type { Property } from "../types/property.types";
import { statusStyles } from "../constants/property.constants";
  

interface PropertyCardProps {
  property: Property;
  onView: (property: Property) => void;
  onEdit: (property: Property) => void;
  onDelete: (id: string) => void;
}

export default function PropertyCard({
  property,
  onView,
  onEdit,
  onDelete,
}: PropertyCardProps) {
  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md">

      <div className="flex h-36 items-center justify-center bg-[#E9F4EF]">
        <Building2 size={52} className="text-[#1D6B55]" />
      </div>

      <div className="p-5">

        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-medium text-slate-400">
            {property.id}
          </span>

          <span
            className={
              "rounded-full px-3 py-1 text-xs font-semibold " +
              statusStyles[property.status]
            }
          >
            {property.status}
          </span>
        </div>

        <h3 className="mt-3 text-lg font-bold text-[#123B32]">
          {property.name}
        </h3>

        <div className="mt-2 flex items-center gap-2 text-sm text-slate-500">
          <MapPin size={15} className="shrink-0" />
          {property.address}, {property.city}
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3">

          <div className="rounded-xl bg-slate-50 p-3">
            <p className="text-xs text-slate-400">
              Property Type
            </p>
            <p className="mt-1 text-sm font-semibold text-slate-700">
              {property.type}
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 p-3">
            <p className="flex items-center gap-1 text-xs text-slate-400">
              <Layers size={13} />
              Units
            </p>
            <p className="mt-1 text-sm font-semibold text-slate-700">
              {property.units}
            </p>
          </div>

        </div>

        <div className="mt-5">
          <p className="text-xs text-slate-400">
            Monthly Rent
          </p>

          <p className="mt-1 text-xl font-bold text-[#123B32]">
            Rs. {property.monthlyRent.toLocaleString("en-LK")}
          </p>
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">

          <button
            type="button"
            onClick={() => onView(property)}
            className="flex items-center gap-2 text-sm font-semibold text-[#1D6B55] hover:underline"
          >
            <Eye size={17} />
            View Details
          </button>

          <div className="flex items-center gap-2">

            <button
              type="button"
              aria-label="Edit property"
              onClick={() => onEdit(property)}
              className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"
            >
              <Pencil size={17} />
            </button>

            <button
              type="button"
              aria-label="Delete property"
              onClick={() => onDelete(property.id)}
              className="rounded-lg p-2 text-red-500 hover:bg-red-50"
            >
              <Trash2 size={17} />
            </button>

          </div>
        </div>

      </div>
    </article>
  );
}
