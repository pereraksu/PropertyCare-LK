
import { useState } from "react";
import type { FormEvent } from "react";

import { ClipboardList, Save, X } from "lucide-react";

import type {
  WorkOrder,
  WorkOrderFormData,
  WorkOrderPriority,
  WorkOrderStatus,
} from "../types/workOrder.types";

import {
  workOrderPriorities,
  workOrderStatuses,
} from "../types/workOrder.types";

import {
  propertyOptions,
  contractorOptions,
} from "../data/mockWorkOrders";

interface WorkOrderFormProps {
  workOrder: WorkOrder | null;
  onSave: (data: WorkOrderFormData) => void;
  onClose: () => void;
}

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-[#1D6B55] focus:ring-2 focus:ring-[#1D6B55]/10";

const labelClass =
  "mb-2 block text-sm font-medium text-slate-700";

function getToday() {
  const date = new Date();

  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

function createInitialData(
  workOrder: WorkOrder | null,
): WorkOrderFormData {
  if (workOrder) {
    return {
      title: workOrder.title,
      property: workOrder.property,
      unit: workOrder.unit,
      contractor: workOrder.contractor,
      maintenanceId: workOrder.maintenanceId,
      quotationId: workOrder.quotationId,
      description: workOrder.description,
      priority: workOrder.priority,
      status: workOrder.status,
      startDate: workOrder.startDate,
      dueDate: workOrder.dueDate,
      estimatedCost: workOrder.estimatedCost,
      actualCost: workOrder.actualCost,
      progress: workOrder.progress,
      notes: workOrder.notes,
    };
  }

  return {
    title: "",
    property: "",
    unit: "",
    contractor: "",
    maintenanceId: "",
    quotationId: "",
    description: "",
    priority: "Medium",
    status: "Pending",
    startDate: getToday(),
    dueDate: "",
    estimatedCost: 0,
    actualCost: 0,
    progress: 0,
    notes: "",
  };
}

export default function WorkOrderForm({
  workOrder,
  onSave,
  onClose,
}: WorkOrderFormProps) {
  const [formData, setFormData] =
    useState<WorkOrderFormData>(() =>
      createInitialData(workOrder),
    );

  const [error, setError] = useState("");

  function updateField<K extends keyof WorkOrderFormData>(
    field: K,
    value: WorkOrderFormData[K],
  ) {
    setFormData((previous) => ({
      ...previous,
      [field]: value,
    }));

    setError("");
  }

  function handleStatusChange(status: WorkOrderStatus) {
    setFormData((previous) => ({
      ...previous,
      status,
      progress:
        status === "Completed"
          ? 100
          : status === "Pending"
            ? 0
            : status === "In Progress"
              ? Math.min(99, Math.max(1, previous.progress))
              : previous.progress,
    }));

    setError("");
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!formData.title.trim()) {
      setError("Please enter a work order title.");
      return;
    }

    if (!formData.property) {
      setError("Please select a property.");
      return;
    }

    if (!formData.startDate || !formData.dueDate) {
      setError("Please select start and due dates.");
      return;
    }

    if (formData.dueDate < formData.startDate) {
      setError("Due date cannot be before the start date.");
      return;
    }

    if (
      !Number.isFinite(formData.estimatedCost) ||
      !Number.isFinite(formData.actualCost) ||
      formData.estimatedCost < 0 ||
      formData.actualCost < 0
    ) {
      setError("Please enter valid non-negative costs.");
      return;
    }

    if (
      !Number.isFinite(formData.progress) ||
      formData.progress < 0 ||
      formData.progress > 100
    ) {
      setError("Progress must be between 0 and 100.");
      return;
    }

    if (
      formData.status === "In Progress" &&
      !formData.contractor
    ) {
      setError("Please assign a contractor.");
      return;
    }

    if (
      formData.status === "In Progress" &&
      (formData.progress < 1 || formData.progress > 99)
    ) {
      setError("In-progress work must have progress between 1 and 99.");
      return;
    }

    onSave({
      ...formData,
      title: formData.title.trim(),
      unit: formData.unit.trim(),
      description: formData.description.trim(),
      maintenanceId: formData.maintenanceId.trim(),
      quotationId: formData.quotationId.trim(),
      notes: formData.notes.trim(),
      progress:
        formData.status === "Completed"
          ? 100
          : formData.status === "Pending"
            ? 0
            : formData.progress,
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="work-order-form-title"
        className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-slate-200 p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-[#E9F4EF] p-3 text-[#1D6B55]">
              <ClipboardList size={23} />
            </div>

            <div>
              <h2
                id="work-order-form-title"
                className="text-lg font-bold text-[#123B32]"
              >
                {workOrder ? "Edit Work Order" : "Add Work Order"}
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Enter the work order information.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close form"
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
          >
            <X size={21} />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex min-h-0 flex-1 flex-col"
        >
          <div className="space-y-5 overflow-y-auto p-5 sm:p-6">
            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
              >
                {error}
              </div>
            )}

            <label className="block">
              <span className={labelClass}>
                Work Order Title *
              </span>

              <input
                required
                value={formData.title}
                onChange={(event) =>
                  updateField("title", event.target.value)
                }
                placeholder="Enter work order title"
                className={inputClass}
              />
            </label>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label>
                <span className={labelClass}>Property *</span>

                <select
                  required
                  value={formData.property}
                  onChange={(event) =>
                    updateField("property", event.target.value)
                  }
                  className={inputClass}
                >
                  <option value="">Select property</option>

                  {propertyOptions.map((property) => (
                    <option key={property} value={property}>
                      {property}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                <span className={labelClass}>Unit</span>

                <input
                  value={formData.unit}
                  onChange={(event) =>
                    updateField("unit", event.target.value)
                  }
                  placeholder="e.g. Unit A-102"
                  className={inputClass}
                />
              </label>
            </div>

            <label className="block">
              <span className={labelClass}>
                Assigned Contractor
              </span>

              <select
                value={formData.contractor}
                onChange={(event) =>
                  updateField("contractor", event.target.value)
                }
                className={inputClass}
              >
                <option value="">Not assigned</option>

                {contractorOptions.map((contractor) => (
                  <option key={contractor} value={contractor}>
                    {contractor}
                  </option>
                ))}
              </select>
            </label>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label>
                <span className={labelClass}>
                  Maintenance Reference
                </span>

                <input
                  value={formData.maintenanceId}
                  onChange={(event) =>
                    updateField("maintenanceId", event.target.value)
                  }
                  placeholder="e.g. MNT-001"
                  className={inputClass}
                />
              </label>

              <label>
                <span className={labelClass}>
                  Quotation Reference
                </span>

                <input
                  value={formData.quotationId}
                  onChange={(event) =>
                    updateField("quotationId", event.target.value)
                  }
                  placeholder="e.g. QUO-001"
                  className={inputClass}
                />
              </label>
            </div>

            <label className="block">
              <span className={labelClass}>Description</span>

              <textarea
                rows={3}
                value={formData.description}
                onChange={(event) =>
                  updateField("description", event.target.value)
                }
                placeholder="Describe the required work"
                className={inputClass}
              />
            </label>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label>
                <span className={labelClass}>Priority</span>

                <select
                  value={formData.priority}
                  onChange={(event) =>
                    updateField(
                      "priority",
                      event.target.value as WorkOrderPriority,
                    )
                  }
                  className={inputClass}
                >
                  {workOrderPriorities.map((priority) => (
                    <option key={priority} value={priority}>
                      {priority}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                <span className={labelClass}>Status</span>

                <select
                  value={formData.status}
                  onChange={(event) =>
                    handleStatusChange(
                      event.target.value as WorkOrderStatus,
                    )
                  }
                  className={inputClass}
                >
                  {workOrderStatuses.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label>
                <span className={labelClass}>Start Date *</span>

                <input
                  required
                  type="date"
                  value={formData.startDate}
                  onChange={(event) =>
                    updateField("startDate", event.target.value)
                  }
                  className={inputClass}
                />
              </label>

              <label>
                <span className={labelClass}>Due Date *</span>

                <input
                  required
                  type="date"
                  min={formData.startDate}
                  value={formData.dueDate}
                  onChange={(event) =>
                    updateField("dueDate", event.target.value)
                  }
                  className={inputClass}
                />
              </label>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label>
                <span className={labelClass}>
                  Estimated Cost (Rs.)
                </span>

                <input
                  required
                  type="number"
                  min={0}
                  step="0.01"
                  value={formData.estimatedCost}
                  onChange={(event) =>
                    updateField(
                      "estimatedCost",
                      Number(event.target.value),
                    )
                  }
                  className={inputClass}
                />
              </label>

              <label>
                <span className={labelClass}>
                  Actual Cost (Rs.)
                </span>

                <input
                  required
                  type="number"
                  min={0}
                  step="0.01"
                  value={formData.actualCost}
                  onChange={(event) =>
                    updateField(
                      "actualCost",
                      Number(event.target.value),
                    )
                  }
                  className={inputClass}
                />
              </label>
            </div>

            <div className="rounded-xl bg-[#F3F8F5] p-4">
              <label>
                <span className="mb-3 flex items-center justify-between text-sm font-semibold text-[#123B32]">
                  Work Progress
                  <span>{formData.progress}%</span>
                </span>

                <input
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  disabled={
                    formData.status === "Completed" ||
                    formData.status === "Pending"
                  }
                  value={formData.progress}
                  onChange={(event) =>
                    updateField(
                      "progress",
                      Number(event.target.value),
                    )
                  }
                  className="w-full accent-[#1D6B55]"
                />
              </label>

              <div className="mt-2 flex justify-between text-xs text-slate-400">
                <span>0%</span>
                <span>50%</span>
                <span>100%</span>
              </div>
            </div>

            <label className="block">
              <span className={labelClass}>Additional Notes</span>

              <textarea
                rows={3}
                value={formData.notes}
                onChange={(event) =>
                  updateField("notes", event.target.value)
                }
                placeholder="Enter additional notes"
                className={inputClass}
              />
            </label>
          </div>

          <div className="flex flex-wrap justify-end gap-3 border-t border-slate-200 bg-white p-5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="flex items-center gap-2 rounded-xl bg-[#123B32] px-5 py-3 text-sm font-semibold text-white hover:bg-[#1D6B55]"
            >
              <Save size={17} />
              {workOrder ? "Update Work Order" : "Save Work Order"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
