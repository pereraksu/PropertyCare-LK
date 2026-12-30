
import {
  ClipboardList,
  Building2,
  Users,
  CalendarDays,
  Eye,
  Pencil,
  Trash2,
  Layers,
  FileCheck,
} from "lucide-react";

import type { WorkOrder } from "../types/workOrder.types";

import {
  formatCurrency,
  workOrderStatusColors,
  workOrderPriorityColors,
} from "../types/workOrder.types";

// COMPONENT PROPS

interface WorkOrderCardProps {
  workOrder: WorkOrder;

  onView: (workOrder: WorkOrder) => void;
  onEdit: (workOrder: WorkOrder) => void;
  onDelete: (workOrder: WorkOrder) => void;

  canEdit: boolean;
  canDelete: boolean;
}

// COMPONENT

export default function WorkOrderCard({
  workOrder,
  onView,
  onEdit,
  onDelete,
  canEdit,
  canDelete,
}: WorkOrderCardProps) {
  const shortId =
    "#" + workOrder.id.slice(-8).toUpperCase();

  const isQuotationBased =
    Boolean(workOrder.quotationId);

  const progress = Math.min(
    100,
    Math.max(0, workOrder.progress),
  );

  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md">

      {/* CARD HEADER */}

      <div className="relative flex h-32 items-center justify-center bg-[#E9F4EF]">
        <ClipboardList
          size={42}
          className="text-[#1D6B55]"
        />

        <span className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-medium text-[#1D6B55] shadow-sm">
          {isQuotationBased ? (
            <>
              <FileCheck size={13} />
              Quotation-based
            </>
          ) : (
            <>
              <ClipboardList size={13} />
              Direct
            </>
          )}
        </span>
      </div>

      <div className="space-y-4 p-5">

        {/* ID AND STATUS */}

        <div className="flex items-center justify-between gap-2">
          <span
            title={workOrder.id}
            className="text-xs font-medium text-slate-400"
          >
            {shortId}
          </span>

          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${workOrderStatusColors[workOrder.status]}`}
          >
            {workOrder.status}
          </span>
        </div>

        {/* WORK ORDER DETAILS */}

        <div>
          <h3 className="wrap-break-word text-lg font-bold text-[#123B32]">
            {workOrder.title}
          </h3>

          <div className="mt-2 flex items-center gap-2 text-sm text-slate-500">
            <Building2
              size={15}
              className="shrink-0"
            />

            <span className="wrap-break-word">
              {workOrder.property}
            </span>
          </div>

          <div className="mt-2 flex items-center gap-2 text-sm text-slate-500">
            <Layers
              size={15}
              className="shrink-0"
            />

            <span>
              {workOrder.unit || "Common Area"}
            </span>
          </div>

          <div className="mt-2 flex items-center gap-2 text-sm text-slate-500">
            <Users
              size={15}
              className="shrink-0"
            />

            <span className="wrap-break-word">
              {workOrder.contractor ||
                "Not assigned"}
            </span>
          </div>
        </div>

        {/* PRIORITY AND DUE DATE */}

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-slate-50 p-3">
            <p className="text-xs text-slate-400">
              Priority
            </p>

            <span
              className={`mt-2 inline-block rounded-md px-2 py-1 text-xs font-semibold ${workOrderPriorityColors[workOrder.priority]}`}
            >
              {workOrder.priority}
            </span>
          </div>

          <div className="rounded-xl bg-slate-50 p-3">
            <p className="flex items-center gap-1 text-xs text-slate-400">
              <CalendarDays size={13} />
              Due Date
            </p>

            <p className="mt-2 text-sm font-semibold text-slate-700">
              {workOrder.dueDate}
            </p>
          </div>
        </div>

        {/* WORK PROGRESS */}

        <div>
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">
              Work Progress
            </span>

            <span className="text-sm font-bold text-[#123B32]">
              {progress}%
            </span>
          </div>

          <div
            role="progressbar"
            aria-label="Work progress"
            aria-valuenow={progress}
            aria-valuemin={0}
            aria-valuemax={100}
            className="h-2 overflow-hidden rounded-full bg-slate-100"
          >
            <div
              className="h-full rounded-full bg-[#1D6B55] transition-all"
              style={{
                width: `${progress}%`,
              }}
            />
          </div>
        </div>

        {/* COST OVERVIEW */}

        <div className="grid grid-cols-2 gap-3">
          <div className="min-w-0 rounded-xl bg-[#F3F8F5] p-3">
            <p className="text-xs text-slate-500">
              Estimated Cost
            </p>

            <p className="mt-2 wrap-break-word text-sm font-bold text-[#123B32]">
              {formatCurrency(
                workOrder.estimatedCost,
              )}
            </p>
          </div>

          <div className="min-w-0 rounded-xl bg-blue-50 p-3">
            <p className="text-xs text-blue-600">
              Actual Cost
            </p>

            <p className="mt-2 wrap-break-word text-sm font-bold text-blue-700">
              {formatCurrency(
                workOrder.actualCost,
              )}
            </p>
          </div>
        </div>

        {/* ACTION BUTTONS */}

        <div className="flex items-center justify-between border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={() => onView(workOrder)}
            className="flex items-center gap-2 text-sm font-semibold text-[#1D6B55] hover:underline"
          >
            <Eye size={17} />

            View Details
          </button>

          <div className="flex items-center gap-2">

            {/* EDIT: ADMIN AND MANAGER */}

            {canEdit && (
              <button
                type="button"
                onClick={() => onEdit(workOrder)}
                aria-label="Edit work order"
                title="Edit work order"
                className="rounded-lg p-2 text-blue-600 transition hover:bg-blue-50"
              >
                <Pencil size={17} />
              </button>
            )}

            {/* DELETE: ADMIN ONLY */}

            {canDelete && (
              <button
                type="button"
                onClick={() => onDelete(workOrder)}
                aria-label="Delete work order"
                title="Delete work order"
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
