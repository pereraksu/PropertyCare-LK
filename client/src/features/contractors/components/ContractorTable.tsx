import {
  Users,
  Star,
  Eye,
  Pencil,
  Trash2,
} from "lucide-react";

import type {
  Contractor,
  ContractorStatus,
} from "../types/contractor.types";

interface ContractorTableProps {
  contractors: Contractor[];
  canEdit: boolean;
  canDelete: boolean;
  onView: (contractor: Contractor) => void;
  onEdit: (contractor: Contractor) => void;
  onDelete: (contractor: Contractor) => void;
}

const statusColors: Record<ContractorStatus, string> = {
  Available: "bg-emerald-50 text-emerald-600",
  Busy: "bg-amber-50 text-amber-600",
  Inactive: "bg-slate-100 text-slate-500",
};

export default function ContractorTable({
  contractors,
  canEdit,
  canDelete,
  onView,
  onEdit,
  onDelete,
}: ContractorTableProps) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-275 text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-5 py-4">Contractor</th>
              <th className="px-5 py-4">Specialization</th>
              <th className="px-5 py-4">Contact</th>
              <th className="px-5 py-4">Experience</th>
              <th className="px-5 py-4">Jobs</th>
              <th className="px-5 py-4">Rating</th>
              <th className="px-5 py-4">Status</th>
              <th className="px-5 py-4 text-right">
                Actions
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {contractors.map((contractor) => (
              <tr
                key={contractor.id}
                className="transition hover:bg-slate-50"
              >
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E9F4EF] text-[#1D6B55]">
                      <Users size={20} />
                    </div>

                    <div>
                      <p className="font-semibold text-[#123B32]">
                        {contractor.name}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        {contractor.company}
                      </p>

                      <p className="mt-1 text-xs text-slate-400">
                        #{contractor.id.slice(-8).toUpperCase()}
                      </p>
                    </div>
                  </div>
                </td>

                <td className="px-5 py-4 text-slate-600">
                  {contractor.specialization}
                </td>

                <td className="px-5 py-4">
                  <p className="text-slate-700">
                    {contractor.phone}
                  </p>

                  <p className="mt-1 text-xs text-slate-400">
                    {contractor.email}
                  </p>
                </td>

                <td className="px-5 py-4 text-slate-600">
                  {contractor.experience} Years
                </td>

                <td className="px-5 py-4 font-semibold text-slate-700">
                  {contractor.completedJobs}
                </td>

                <td className="px-5 py-4">
                  <div className="flex items-center gap-1 font-semibold text-amber-600">
                    <Star size={15} />
                    {contractor.rating.toFixed(1)}
                  </div>
                </td>

                <td className="px-5 py-4">
                  <span
                    className={
                      "rounded-full px-3 py-1 text-xs font-semibold " +
                      statusColors[contractor.status]
                    }
                  >
                    {contractor.status}
                  </span>
                </td>

                <td className="px-5 py-4">
                  <div className="flex items-center justify-end gap-1">
                    <button
                      type="button"
                      aria-label="View contractor"
                      title="View contractor"
                      onClick={() => onView(contractor)}
                      className="rounded-lg p-2 text-[#1D6B55] hover:bg-emerald-50"
                    >
                      <Eye size={17} />
                    </button>

                    {canEdit && (
                    <button
                      type="button"
                      aria-label="Edit contractor"
                      title="Edit contractor"
                      onClick={() => onEdit(contractor)}
                      className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"
                    >
                      <Pencil size={17} />
                    </button>
                    )}

                    {canDelete && (
                    <button
                      type="button"
                      aria-label="Delete contractor"
                      title="Delete contractor"
                      onClick={() => onDelete(contractor)}
                      className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                    >
                      <Trash2 size={17} />
                    </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}

            {contractors.length === 0 && (
              <tr>
                <td
                  colSpan={8}
                  className="px-5 py-12 text-center text-slate-400"
                >
                  No contractors found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
