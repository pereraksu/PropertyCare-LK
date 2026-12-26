
import {
  Building2,
  Eye,
  Pencil,
  Trash2,
} from "lucide-react";

import type { Property } from "../types/property.types";
import { statusStyles } from "../constants/property.constants";


interface PropertyTableProps {
  properties: Property[];
  onView: (property: Property) => void;
  onEdit: (property: Property) => void;
  onDelete: (id: string) => void;
}

export default function PropertyTable({
  properties,
  onView,
  onEdit,
  onDelete,
}: PropertyTableProps) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

      <div className="overflow-x-auto">

        
       <table className="w-full min-w-225 text-left text-sm">


          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-5 py-4">Property</th>
              <th className="px-5 py-4">Type</th>
              <th className="px-5 py-4">Location</th>
              <th className="px-5 py-4">Units</th>
              <th className="px-5 py-4">Monthly Rent</th>
              <th className="px-5 py-4">Status</th>
              <th className="px-5 py-4 text-right">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">

            {properties.map((property) => (
              <tr
                key={property.id}
                className="transition hover:bg-[#F7F9F8]"
              >

                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">

                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E9F4EF] text-[#123B32]">
                      <Building2 size={21} />
                    </div>

                    <div>
                      <p className="font-semibold text-slate-800">
                        {property.name}
                      </p>

                      <p className="mt-1 text-xs text-slate-400">
                        {property.id}
                      </p>
                    </div>

                  </div>
                </td>

                <td className="px-5 py-4 text-slate-600">
                  {property.type}
                </td>

                <td className="px-5 py-4 text-slate-600">
                  {property.city}
                </td>

                <td className="px-5 py-4 text-slate-600">
                  {property.units}
                </td>

                <td className="whitespace-nowrap px-5 py-4 font-semibold text-slate-700">
                  Rs. {property.monthlyRent.toLocaleString("en-LK")}
                </td>

                <td className="px-5 py-4">
                  <span
                    className={
                      "rounded-full px-3 py-1 text-xs font-semibold " +
                      statusStyles[property.status]
                    }
                  >
                    {property.status}
                  </span>
                </td>

                <td className="px-5 py-4">
                  <div className="flex items-center justify-end gap-1">

                    <button
                      type="button"
                      title="View property"
                      aria-label="View property"
                      onClick={() => onView(property)}
                      className="rounded-lg p-2 text-[#1D6B55] hover:bg-[#E9F4EF]"
                    >
                      <Eye size={18} />
                    </button>

                    <button
                      type="button"
                      title="Edit property"
                      aria-label="Edit property"
                      onClick={() => onEdit(property)}
                      className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"
                    >
                      <Pencil size={18} />
                    </button>

                    <button
                      type="button"
                      title="Delete property"
                      aria-label="Delete property"
                      onClick={() => onDelete(property.id)}
                      className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                    >
                      <Trash2 size={18} />
                    </button>

                  </div>
                </td>

              </tr>
            ))}

          </tbody>

        </table>

      </div>

      <div className="border-t border-slate-100 px-5 py-4 text-xs text-slate-500">
        Showing {properties.length} properties
      </div>

    </div>
  );
}
