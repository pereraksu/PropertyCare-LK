
import {
  Eye,
  Pencil,
  Trash2,
  FileCheck,
  ClipboardList,
} from "lucide-react";

import type { WorkOrder } from "../types/workOrder.types";

import {
  formatCurrency,
  workOrderStatusColors,
  workOrderPriorityColors,
} from "../types/workOrder.types";

// COMPONENT PROPS

interface WorkOrderTableProps {
  workOrders: WorkOrder[];

  onView: (workOrder: WorkOrder) => void;
  onEdit: (workOrder: WorkOrder) => void;
  onDelete: (workOrder: WorkOrder) => void;

  canEdit: boolean;
  canDelete: boolean;
}

// COMPONENT

export default function WorkOrderTable({
  workOrders,
  onView,
  onEdit,
  onDelete,
  canEdit,
  canDelete,
}: WorkOrderTableProps) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">

      <table className="w-full min-w-300 text-left text-sm">

        {/* TABLE HEADER */}

        <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
          <tr>
            <th className="px-5 py-4">
              Work Order
            </th>

            <th className="px-5 py-4">
              Property / Unit
            </th>

            <th className="px-5 py-4">
              Contractor
            </th>

            <th className="px-5 py-4">
              Priority
            </th>

            <th className="px-5 py-4">
              Due Date
            </th>

            <th className="px-5 py-4">
              Estimated Cost
            </th>

            <th className="px-5 py-4">
              Actual Cost
            </th>

            <th className="px-5 py-4">
              Progress
            </th>

            <th className="px-5 py-4">
              Status
            </th>

            <th className="px-5 py-4">
              Actions
            </th>
          </tr>
        </thead>

        {/* TABLE BODY */}

        <tbody className="divide-y divide-slate-100">

          {workOrders.length === 0 && (
            <tr>
              <td
                colSpan={10}
                className="px-5 py-12 text-center text-slate-500"
              >
                No work orders found.
              </td>
            </tr>
          )}

          {workOrders.map((workOrder) => {
            const shortId =
              "#" +
              workOrder.id
                .slice(-8)
                .toUpperCase();

            const isQuotationBased =
              Boolean(workOrder.quotationId);

            const progress = Math.min(
              100,
              Math.max(0, workOrder.progress),
            );

            return (
              <tr
                key={workOrder.id}
                className="transition hover:bg-slate-50"
              >

                {/* WORK ORDER */}

                <td className="min-w-60 px-5 py-4">
                  <p
                    title={workOrder.id}
                    className="text-xs text-slate-400"
                  >
                    {shortId}
                  </p>

                  <p className="mt-1 font-semibold text-[#123B32]">
                    {workOrder.title}
                  </p>

                  <div className="mt-2 flex items-center gap-1 text-xs text-[#1D6B55]">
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
                  </div>
                </td>

                {/* PROPERTY AND UNIT */}

                <td className="min-w-44 px-5 py-4">
                  <p className="font-medium text-slate-700">
                    {workOrder.property}
                  </p>

                  <p className="mt-1 text-xs text-slate-400">
                    {workOrder.unit ||
                      "Common Area"}
                  </p>
                </td>

                {/* CONTRACTOR */}

                <td className="min-w-36 px-5 py-4 text-slate-600">
                  {workOrder.contractor ||
                    "Not assigned"}
                </td>

                {/* PRIORITY */}

                <td className="whitespace-nowrap px-5 py-4">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${workOrderPriorityColors[workOrder.priority]}`}
                  >
                    {workOrder.priority}
                  </span>
                </td>

                {/* DUE DATE */}

                <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                  {workOrder.dueDate}
                </td>

                {/* ESTIMATED COST */}

                <td className="whitespace-nowrap px-5 py-4 font-semibold text-[#123B32]">
                  {formatCurrency(
                    workOrder.estimatedCost,
                  )}
                </td>

                {/* ACTUAL COST */}

                <td className="whitespace-nowrap px-5 py-4 font-semibold text-blue-700">
                  {formatCurrency(
                    workOrder.actualCost,
                  )}
                </td>

                {/* PROGRESS */}

                <td className="px-5 py-4">
                  <div className="w-24">
                    <p className="mb-1 text-xs font-semibold text-[#123B32]">
                      {progress}%
                    </p>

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
                </td>

                {/* STATUS */}

                <td className="whitespace-nowrap px-5 py-4">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${workOrderStatusColors[workOrder.status]}`}
                  >
                    {workOrder.status}
                  </span>
                </td>

                {/* ACTION BUTTONS */}

                <td className="px-5 py-4">
                  <div className="flex items-center gap-1">

                    {/* VIEW */}

                    <button
                      type="button"
                      onClick={() =>
                        onView(workOrder)
                      }
                      aria-label="View work order"
                      title="View work order"
                      className="rounded-lg p-2 text-[#1D6B55] transition hover:bg-emerald-50"
                    >
                      <Eye size={17} />
                    </button>

                    {/* EDIT */}

                    {canEdit && (
                      <button
                        type="button"
                        onClick={() =>
                          onEdit(workOrder)
                        }
                        aria-label="Edit work order"
                        title="Edit work order"
                        className="rounded-lg p-2 text-blue-600 transition hover:bg-blue-50"
                      >
                        <Pencil size={17} />
                      </button>
                    )}

                    {/* DELETE */}

                    {canDelete && (
                      <button
                        type="button"
                        onClick={() =>
                          onDelete(workOrder)
                        }
                        aria-label="Delete work order"
                        title="Delete work order"
                        className="rounded-lg p-2 text-red-600 transition hover:bg-red-50"
                      >
                        <Trash2 size={17} />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
