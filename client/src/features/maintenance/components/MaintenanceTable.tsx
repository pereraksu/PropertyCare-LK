
import {
  Eye,
  Pencil,
  Trash2,
} from "lucide-react";

import type {
  MaintenanceRequest,
} from "../types/maintenance.types";

import {
  statusColors,
  priorityColors,
} from "../constants/maintenance.constants";

interface MaintenanceTableProps {
  requests: MaintenanceRequest[];

  onView: (request: MaintenanceRequest) => void;

  onEdit: (request: MaintenanceRequest) => void;

  onDelete: (request: MaintenanceRequest) => void;

  canEdit: boolean;

  canDelete: boolean;
}

export default function MaintenanceTable({
  requests,
  onView,
  onEdit,
  onDelete,
  canEdit,
  canDelete,
}: MaintenanceTableProps) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-275 text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-500">
            <tr>
              <th className="px-5 py-4">
                Request
              </th>

              <th className="px-5 py-4">
                Property / Unit
              </th>

              <th className="px-5 py-4">
                Category
              </th>

              <th className="px-5 py-4">
                Priority
              </th>

              <th className="px-5 py-4">
                Status
              </th>

              <th className="px-5 py-4">
                Reported Date
              </th>

              <th className="px-5 py-4">
                Estimated Cost
              </th>

              <th className="px-5 py-4">
                Actions
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {requests.map((request) => (
              <tr
                key={request.id}
                className="transition hover:bg-slate-50"
              >
                <td className="px-5 py-4">
                  <p className="font-semibold text-[#123B32]">
                    {request.title}
                  </p>

                  <p
                    title={request.id}
                    className="mt-1 text-xs text-slate-400"
                  >
                    #{request.id.slice(-8).toUpperCase()}
                  </p>
                </td>

                <td className="px-5 py-4">
                  <p className="font-medium text-slate-700">
                    {request.property}
                  </p>

                  <p className="mt-1 text-xs text-slate-400">
                    {request.unit}
                  </p>
                </td>

                <td className="px-5 py-4 text-slate-600">
                  {request.category}
                </td>

                <td className="px-5 py-4">
                  <span
                    className={
                      "whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold " +
                      priorityColors[request.priority]
                    }
                  >
                    {request.priority}
                  </span>
                </td>

                <td className="px-5 py-4">
                  <span
                    className={
                      "whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold " +
                      statusColors[request.status]
                    }
                  >
                    {request.status}
                  </span>
                </td>

                <td className="whitespace-nowrap px-5 py-4 text-slate-500">
                  {request.reportedDate}
                </td>

                <td className="whitespace-nowrap px-5 py-4 font-semibold text-[#123B32]">
                  Rs.{" "}
                  {request.estimatedCost.toLocaleString(
                    "en-LK",
                  )}
                </td>

                <td className="px-5 py-4">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onView(request)}
                      title="View details"
                      aria-label="View details"
                      className="rounded-lg p-2 text-[#1D6B55] hover:bg-emerald-50"
                    >
                      <Eye size={17} />
                    </button>

                    {canEdit && (
                      <button
                        type="button"
                        onClick={() => onEdit(request)}
                        title="Edit request"
                        aria-label="Edit request"
                        className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"
                      >
                        <Pencil size={17} />
                      </button>
                    )}

                    {canDelete && (
                      <button
                        type="button"
                        onClick={() => onDelete(request)}
                        title="Delete request"
                        aria-label="Delete request"
                        className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                      >
                        <Trash2 size={17} />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
