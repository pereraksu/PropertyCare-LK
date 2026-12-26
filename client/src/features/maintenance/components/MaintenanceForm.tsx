
import { useState } from "react";
import type { FormEvent } from "react";

import {
  X,
  Save,
  Wrench,
} from "lucide-react";

import type {
  MaintenanceRequest,
  MaintenanceFormData,
  MaintenanceCategory,
  MaintenancePriority,
  MaintenanceStatus,
} from "../types/maintenance.types";

import {
  propertyUnits,
  maintenanceCategories,
  maintenancePriorities,
  maintenanceStatuses,
} from "../data/mockMaintenance";

interface MaintenanceFormProps {
  request?: MaintenanceRequest | null;
  onSave: (data: MaintenanceFormData) => void;
  onClose: () => void;
}

const inputClass =
  "mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-[#1D6B55] focus:ring-2 focus:ring-[#1D6B55]/10";

export default function MaintenanceForm({
  request,
  onSave,
  onClose,
}: MaintenanceFormProps) {
  const [form, setForm] = useState<MaintenanceFormData>({
    title: request?.title ?? "",
    property: request?.property ?? "",
    unit: request?.unit ?? "",
    category: request?.category ?? "Other",
    description: request?.description ?? "",
    priority: request?.priority ?? "Medium",
    status: request?.status ?? "Pending",
    reportedDate:
      request?.reportedDate ??
      new Date().toLocaleDateString("en-CA", {
        timeZone: "Asia/Colombo",
      }),
    assignedTo: request?.assignedTo ?? "",
    estimatedCost: request?.estimatedCost ?? 0,
  });

  const [error, setError] = useState("");

  const availableUnits =
    propertyUnits[form.property] ?? [];

  function updateField<K extends keyof MaintenanceFormData>(
    field: K,
    value: MaintenanceFormData[K],
  ) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));

    setError("");
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (
      !form.title.trim() ||
      !form.property ||
      !form.unit ||
      !form.description.trim() ||
      !form.reportedDate
    ) {
      setError("Please complete all required fields.");
      return;
    }

    if (
      !Number.isFinite(form.estimatedCost) ||
      form.estimatedCost < 0
    ) {
      setError("Please enter a valid estimated cost.");
      return;
    }

    onSave({
      ...form,
      title: form.title.trim(),
      description: form.description.trim(),
      assignedTo: form.assignedTo.trim(),
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="maintenance-form-title"
        className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-[#E9F4EF] p-3 text-[#1D6B55]">
              <Wrench size={23} />
            </div>

            <div>
              <h2
                id="maintenance-form-title"
                className="text-lg font-bold text-[#123B32]"
              >
                {request
                  ? "Edit Maintenance Request"
                  : "Add Maintenance Request"}
              </h2>

              <p className="mt-1 text-xs text-slate-400">
                Enter maintenance request information
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close form"
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
          >
            <X size={22} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 sm:p-6">
          {error && (
            <div
              role="alert"
              className="mb-5 rounded-xl bg-red-50 p-3 text-sm text-red-600"
            >
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {/* Request Title */}
            <label className="text-sm font-semibold text-slate-700 sm:col-span-2">
              Request Title *

              <input
                required
                autoFocus
                type="text"
                value={form.title}
                onChange={(event) =>
                  updateField("title", event.target.value)
                }
                placeholder="e.g. Water leakage"
                className={inputClass}
              />
            </label>

            {/* Property */}
            <label className="text-sm font-semibold text-slate-700">
              Property *

              <select
                required
                value={form.property}
                onChange={(event) => {
                  setForm((previous) => ({
                    ...previous,
                    property: event.target.value,
                    unit: "",
                  }));

                  setError("");
                }}
                className={inputClass}
              >
                <option value="">Select property</option>

                {Object.keys(propertyUnits).map((property) => (
                  <option key={property} value={property}>
                    {property}
                  </option>
                ))}
              </select>
            </label>

            {/* Unit */}
            <label className="text-sm font-semibold text-slate-700">
              Unit *

              <select
                required
                disabled={!form.property}
                value={form.unit}
                onChange={(event) =>
                  updateField("unit", event.target.value)
                }
                className={inputClass + " disabled:bg-slate-50"}
              >
                <option value="">Select unit</option>

                {availableUnits.map((unit) => (
                  <option key={unit} value={unit}>
                    {unit}
                  </option>
                ))}
              </select>
            </label>

            {/* Category */}
            <label className="text-sm font-semibold text-slate-700">
              Category

              <select
                value={form.category}
                onChange={(event) =>
                  updateField(
                    "category",
                    event.target.value as MaintenanceCategory,
                  )
                }
                className={inputClass}
              >
                {maintenanceCategories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </label>

            {/* Priority */}
            <label className="text-sm font-semibold text-slate-700">
              Priority

              <select
                value={form.priority}
                onChange={(event) =>
                  updateField(
                    "priority",
                    event.target.value as MaintenancePriority,
                  )
                }
                className={inputClass}
              >
                {maintenancePriorities.map((priority) => (
                  <option key={priority} value={priority}>
                    {priority}
                  </option>
                ))}
              </select>
            </label>

            {/* Status */}
            <label className="text-sm font-semibold text-slate-700">
              Status

              <select
                value={form.status}
                onChange={(event) =>
                  updateField(
                    "status",
                    event.target.value as MaintenanceStatus,
                  )
                }
                className={inputClass}
              >
                {maintenanceStatuses.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </label>

            {/* Reported Date */}
            <label className="text-sm font-semibold text-slate-700">
              Reported Date *

              <input
                required
                type="date"
                value={form.reportedDate}
                onChange={(event) =>
                  updateField(
                    "reportedDate",
                    event.target.value,
                  )
                }
                className={inputClass}
              />
            </label>

            {/* Assigned Contractor */}
            <label className="text-sm font-semibold text-slate-700">
              Assigned Contractor

              <input
                type="text"
                value={form.assignedTo}
                onChange={(event) =>
                  updateField("assignedTo", event.target.value)
                }
                placeholder="Contractor name"
                className={inputClass}
              />
            </label>

            {/* Estimated Cost */}
            <label className="text-sm font-semibold text-slate-700">
              Estimated Cost (Rs.)

              <input
                type="number"
                min="0"
                step="0.01"
                required
                value={form.estimatedCost}
                onChange={(event) =>
                  updateField(
                    "estimatedCost",
                    Number(event.target.value),
                  )
                }
                className={inputClass}
              />
            </label>

            {/* Description */}
            <label className="text-sm font-semibold text-slate-700 sm:col-span-2">
              Description *

              <textarea
                required
                rows={4}
                value={form.description}
                onChange={(event) =>
                  updateField("description", event.target.value)
                }
                placeholder="Describe the maintenance issue..."
                className={inputClass + " resize-y"}
              />
            </label>
          </div>

          {/* Footer Actions */}
          <div className="mt-6 flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="flex items-center justify-center gap-2 rounded-xl bg-[#123B32] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#1D6B55]"
            >
              <Save size={17} />

              {request ? "Save Changes" : "Create Request"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
