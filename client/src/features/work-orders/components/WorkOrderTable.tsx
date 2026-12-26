
import { Eye, Pencil, Trash2 } from "lucide-react";

import type { WorkOrder } from "../types/workOrder.types";

import {
  formatCurrency,
  workOrderStatusColors,
  workOrderPriorityColors,
} from "../types/workOrder.types";

interface WorkOrderTableProps {
  workOrders: WorkOrder[];
  onView: (workOrder: WorkOrder) => void;
  onEdit: (workOrder: WorkOrder) => void;
  onDelete: (workOrder: WorkOrder) => void;
}

export default function WorkOrderTable({
  workOrders,
  onView,
  onEdit,
  onDelete,
}: WorkOrderTableProps) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
      <table className="w-full min-w-300 text-left text-sm">
        <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
          <tr>
            <th className="px-5 py-4">Work Order</th>
            <th className="px-5 py-4">Property</th>
            <th className="px-5 py-4">Contractor</th>
            <th className="px-5 py-4">Priority</th>
            <th className="px-5 py-4">Due Date</th>
            <th className="px-5 py-4">Estimated Cost</th>
            <th className="px-5 py-4">Progress</th>
            <th className="px-5 py-4">Status</th>
            <th className="px-5 py-4">Actions</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-100">
          {workOrders.map((workOrder) => (
            <tr
              key={workOrder.id}
              className="transition hover:bg-slate-50"
            >
              <td className="px-5 py-4">
                <p className="text-xs text-slate-400">
                  {workOrder.id}
                </p>

                <p className="mt-1 font-semibold text-[#123B32]">
                  {workOrder.title}
                </p>
              </td>

              <td className="px-5 py-4 text-slate-600">
                {workOrder.property}
              </td>

              <td className="px-5 py-4 text-slate-600">
                {workOrder.contractor || "Not assigned"}
              </td>

              <td className="px-5 py-4">
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${workOrderPriorityColors[workOrder.priority]}`}
                >
                  {workOrder.priority}
                </span>
              </td>

              <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                {workOrder.dueDate}
              </td>

              <td className="whitespace-nowrap px-5 py-4 font-semibold text-[#123B32]">
                {formatCurrency(workOrder.estimatedCost)}
              </td>

              <td className="px-5 py-4">
                <div className="w-24">
                  <p className="mb-1 text-xs font-semibold text-[#123B32]">
                    {workOrder.progress}%
                  </p>

                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-[#1D6B55]"
                      style={{
                        width: `${workOrder.progress}%`,
                      }}
                    />
                  </div>
                </div>
              </td>

              <td className="whitespace-nowrap px-5 py-4">
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${workOrderStatusColors[workOrder.status]}`}
                >
                  {workOrder.status}
                </span>
              </td>

              <td className="px-5 py-4">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onView(workOrder)}
                    aria-label="View work order"
                    className="rounded-lg p-2 text-[#1D6B55] hover:bg-emerald-50"
                  >
                    <Eye size={17} />
                  </button>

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
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
