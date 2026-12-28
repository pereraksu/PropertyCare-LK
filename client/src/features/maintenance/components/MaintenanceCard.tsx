
import {
  Wrench,
  Building2,
  CalendarDays,
  UserRound,
  Eye,
  Pencil,
  Trash2,
  Layers,
} from "lucide-react";

import type {
  MaintenanceRequest,
} from "../types/maintenance.types";

import {
  statusColors,
  priorityColors,
} from "../constants/maintenance.constants";

interface MaintenanceCardProps {
  request: MaintenanceRequest;

  onView: (request: MaintenanceRequest) => void;

  onEdit: (request: MaintenanceRequest) => void;

  onDelete: (request: MaintenanceRequest) => void;

  canEdit: boolean;

  canDelete: boolean;
}

export default function MaintenanceCard({
  request,
  onView,
  onEdit,
  onDelete,
  canEdit,
  canDelete,
}: MaintenanceCardProps) {
  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md">
      {/* Card Header */}

      <div className="flex h-32 items-center justify-center bg-[#E9F4EF]">
        <Wrench
          size={42}
          strokeWidth={1.8}
          className="text-[#1D6B55]"
        />
      </div>

      <div className="space-y-4 p-5">
        {/* ID and Status */}

        <div className="flex flex-wrap items-center justify-between gap-2">
          <span
            title={request.id}
            className="text-xs font-medium text-slate-400"
          >
            #{request.id.slice(-8).toUpperCase()}
          </span>

          <span
            className={
              "rounded-full px-3 py-1 text-xs font-semibold " +
              statusColors[request.status]
            }
          >
            {request.status}
          </span>
        </div>

        {/* Request Information */}

        <div>
          <h3 className="wrap-break-word text-lg font-bold text-[#123B32]">
            {request.title}
          </h3>

          <div className="mt-2 flex items-center gap-2 text-sm text-slate-500">
            <Building2
              size={16}
              className="shrink-0"
            />

            {request.property}
          </div>

          <div className="mt-2 flex items-center gap-2 text-sm text-slate-500">
            <Layers
              size={16}
              className="shrink-0"
            />

            {request.unit}
          </div>
        </div>

        {/* Category and Priority */}

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-slate-50 p-3">
            <p className="text-xs text-slate-400">
              Category
            </p>

            <p className="mt-1 text-sm font-semibold text-slate-700">
              {request.category}
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 p-3">
            <p className="mb-1 text-xs text-slate-400">
              Priority
            </p>

            <span
              className={
                "inline-flex rounded-full px-2 py-1 text-xs font-semibold " +
                priorityColors[request.priority]
              }
            >
              {request.priority}
            </span>
          </div>
        </div>

        {/* Date */}

        <div className="flex items-center gap-2 text-sm text-slate-500">
          <CalendarDays size={16} />

          {request.reportedDate}
        </div>

        {/* Contractor */}

        <div className="flex items-center gap-2 text-sm text-slate-500">
          <UserRound
            size={16}
            className="shrink-0"
          />

          {request.assignedTo || "Not assigned"}
        </div>

        {/* Estimated Cost */}

        <div>
          <p className="text-xs text-slate-400">
            Estimated Cost
          </p>

          <p className="mt-1 text-xl font-bold text-[#123B32]">
            Rs.{" "}
            {request.estimatedCost.toLocaleString(
              "en-LK",
            )}
          </p>
        </div>

        {/* Actions */}

        <div className="flex items-center justify-between border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={() => onView(request)}
            className="flex items-center gap-2 text-sm font-semibold text-[#1D6B55] hover:underline"
          >
            <Eye size={17} />

            View Details
          </button>

          <div className="flex items-center gap-2">
            {canEdit && (
              <button
                type="button"
                onClick={() => onEdit(request)}
                aria-label="Edit maintenance request"
                title="Edit request"
                className="rounded-lg p-2 text-blue-600 transition hover:bg-blue-50"
              >
                <Pencil size={17} />
              </button>
            )}

            {canDelete && (
              <button
                type="button"
                onClick={() => onDelete(request)}
                aria-label="Delete maintenance request"
                title="Delete request"
                className="rounded-lg p-2 text-red-600 transition hover:bg-red-50"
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
