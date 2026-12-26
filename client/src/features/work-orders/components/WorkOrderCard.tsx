
import {
  ClipboardList,
  Building2,
  Users,
  CalendarDays,
  Eye,
  Pencil,
  Trash2,
  Layers,
} from "lucide-react";

import type { WorkOrder } from "../types/workOrder.types";

import {
  formatCurrency,
  workOrderStatusColors,
  workOrderPriorityColors,
} from "../types/workOrder.types";

interface WorkOrderCardProps {
  workOrder: WorkOrder;
  onView: (workOrder: WorkOrder) => void;
  onEdit: (workOrder: WorkOrder) => void;
  onDelete: (workOrder: WorkOrder) => void;
}

export default function WorkOrderCard({
  workOrder,
  onView,
  onEdit,
  onDelete,
}: WorkOrderCardProps) {
  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md">
      <div className="flex h-32 items-center justify-center bg-[#E9F4EF]">
        <ClipboardList size={42} className="text-[#1D6B55]" />
      </div>

      <div className="space-y-4 p-5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-slate-400">
            {workOrder.id}
          </span>

          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${workOrderStatusColors[workOrder.status]}`}
          >
            {workOrder.status}
          </span>
        </div>

        <div>
          <h3 className="text-lg font-bold text-[#123B32]">
            {workOrder.title}
          </h3>

          <div className="mt-2 flex items-center gap-2 text-sm text-slate-500">
            <Building2 size={15} />
            {workOrder.property}
          </div>

          <div className="mt-2 flex items-center gap-2 text-sm text-slate-500">
            <Layers size={15} />
            {workOrder.unit || "Not specified"}
          </div>

          <div className="mt-2 flex items-center gap-2 text-sm text-slate-500">
            <Users size={15} />
            {workOrder.contractor || "Not assigned"}
          </div>
        </div>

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

        <div>
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">
              Work Progress
            </span>

            <span className="text-sm font-bold text-[#123B32]">
              {workOrder.progress}%
            </span>
          </div>

          <div
            className="h-2 overflow-hidden rounded-full bg-slate-100"
            role="progressbar"
            aria-label="Work progress"
            aria-valuenow={workOrder.progress}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className="h-full rounded-full bg-[#1D6B55] transition-all"
              style={{ width: `${workOrder.progress}%` }}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-[#F3F8F5] p-3">
            <p className="text-xs text-slate-500">
              Estimated Cost
            </p>

            <p className="mt-2 font-bold text-[#123B32]">
              {formatCurrency(workOrder.estimatedCost)}
            </p>
          </div>

          <div className="rounded-xl bg-blue-50 p-3">
            <p className="text-xs text-blue-600">
              Actual Cost
            </p>

            <p className="mt-2 font-bold text-blue-700">
              {formatCurrency(workOrder.actualCost)}
            </p>
          </div>
        </div>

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
            <button
              type="button"
              onClick={() => onEdit(workOrder)}
              aria-label="Edit work order"
              className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"
            >
              <Pencil size={17} />
            </button>

            <button
              type="button"
              onClick={() => onDelete(workOrder)}
              aria-label="Delete work order"
              className="rounded-lg p-2 text-red-600 hover:bg-red-50"
            >
              <Trash2 size={17} />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
