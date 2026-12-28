
import { useRef, useState } from "react";
import type { FormEvent } from "react";

import {
  X,
  Save,
  Wrench,
  LoaderCircle,
  AlertCircle,
  RefreshCw,
  Building2,
} from "lucide-react";

import type {
  MaintenanceRequest,
  MaintenanceFormData,
  MaintenanceCategory,
  MaintenancePriority,
  MaintenanceStatus,
} from "../types/maintenance.types";

import { useProperties } from "../../properties/hooks/useProperties";
import { useUnits } from "../../units/hooks/useUnits";

// Maintenance form options

const maintenanceCategories: MaintenanceCategory[] = [
  "Plumbing",
  "Electrical",
  "Structural",
  "Painting",
  "Cleaning",
  "HVAC",
  "Other",
];

const maintenancePriorities: MaintenancePriority[] = [
  "Low",
  "Medium",
  "High",
  "Urgent",
];

const maintenanceStatuses: MaintenanceStatus[] = [
  "Pending",
  "In Progress",
  "Completed",
];

// Component props

interface MaintenanceFormProps {
  request?: MaintenanceRequest | null;

  onSave: (
    data: MaintenanceFormData,
  ) => void | Promise<void>;

  onClose: () => void;

  saving?: boolean;

  error?: string | null;
}

// Shared input styles

const inputClass =
  "mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-[#1D6B55] focus:ring-2 focus:ring-[#1D6B55]/10 disabled:cursor-not-allowed disabled:bg-slate-50";

// Get current Sri Lankan date

function getTodayDate(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Colombo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export default function MaintenanceForm({
  request,
  onSave,
  onClose,
  saving = false,
  error = null,
}: MaintenanceFormProps) {
  // Real properties from Backend

  const {
    properties,
    loading: propertiesLoading,
    error: propertiesError,
    fetchProperties,
  } = useProperties();

  // Real units from Backend

  const {
    units,
    loading: unitsLoading,
    queryError: unitsError,
    fetchUnits,
  } = useUnits();

  // Form state

  const [form, setForm] =
    useState<MaintenanceFormData>({
      title: request?.title ?? "",

      propertyId:
        request?.propertyId ?? "",

      unitId:
        request?.unitId ?? null,

      category:
        request?.category ?? "Other",

      description:
        request?.description ?? "",

      priority:
        request?.priority ?? "Medium",

      status:
        request?.status ?? "Pending",

      reportedDate:
        request?.reportedDate.slice(0, 10) ??
        getTodayDate(),

      assignedTo:
        request?.assignedTo ?? "",

      estimatedCost:
        request?.estimatedCost ?? 0,
    });

  const [
    validationError,
    setValidationError,
  ] = useState("");

  const [
    submitting,
    setSubmitting,
  ] = useState(false);

  const submitLock = useRef(false);

  const busy = saving || submitting;

  const referenceLoading =
    propertiesLoading || unitsLoading;

  const referenceError =
    propertiesError || unitsError;

  // Selected property

  const selectedProperty =
    properties.find(
      (property) =>
        property.id === form.propertyId,
    );

  // Only show units belonging to selected property

  const availableUnits = units.filter(
    (unit) =>
      unit.propertyId === form.propertyId,
  );

  const selectedUnit = availableUnits.find(
    (unit) => unit.id === form.unitId,
  );

  // Update individual fields

  function updateField<
    K extends keyof MaintenanceFormData,
  >(
    field: K,
    value: MaintenanceFormData[K],
  ) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));

    setValidationError("");
  }

  // Change property and reset unit

  function handlePropertyChange(
    propertyId: string,
  ) {
    setForm((previous) => ({
      ...previous,
      propertyId,
      unitId: null,
    }));

    setValidationError("");
  }

  // Retry reference data loading

  async function retryReferenceData() {
    await Promise.all([
      fetchProperties(),
      fetchUnits(),
    ]);
  }

  // Form submission

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (
      submitLock.current ||
      busy ||
      referenceLoading
    ) {
      return;
    }

    setValidationError("");

    if (referenceError) {
      setValidationError(
        "Please reload properties and units before saving.",
      );

      return;
    }

    const payload: MaintenanceFormData = {
      ...form,

      title: form.title.trim(),

      description:
        form.description.trim(),

      assignedTo:
        form.assignedTo.trim(),

      unitId: form.unitId || null,
    };

    // Required fields

    if (
      !payload.title ||
      !payload.propertyId ||
      !payload.description ||
      !payload.reportedDate
    ) {
      setValidationError(
        "Please complete all required fields.",
      );

      return;
    }

    // Property validation

    if (!selectedProperty) {
      setValidationError(
        "Please select a valid property.",
      );

      return;
    }

    // Unit relationship validation

    if (
      payload.unitId &&
      !selectedUnit
    ) {
      setValidationError(
        "The selected unit does not belong to the selected property.",
      );

      return;
    }

    // Cost validation

    if (
      !Number.isFinite(
        payload.estimatedCost,
      ) ||
      payload.estimatedCost < 0
    ) {
      setValidationError(
        "Please enter a valid non-negative estimated cost.",
      );

      return;
    }

    // Date validation

    const parsedDate = new Date(
      `${payload.reportedDate}T00:00:00.000Z`,
    );

    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(
        payload.reportedDate,
      ) ||
      Number.isNaN(
        parsedDate.getTime(),
      ) ||
      parsedDate
        .toISOString()
        .slice(0, 10) !==
        payload.reportedDate
    ) {
      setValidationError(
        "Please enter a valid reported date.",
      );

      return;
    }

    // Prevent duplicate submissions

    submitLock.current = true;

    setSubmitting(true);

    try {
      await onSave(payload);
    } catch (saveError) {
      setValidationError(
        saveError instanceof Error
          ? saveError.message
          : "Unable to save maintenance request.",
      );
    } finally {
      submitLock.current = false;

      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
      <div
        role="dialog"
        aria-modal="true"
        aria-busy={busy}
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
            disabled={busy}
            aria-label="Close form"
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 disabled:opacity-50"
          >
            <X size={22} />
          </button>
        </div>

        {/* Form */}

        <form
          onSubmit={handleSubmit}
          className="p-5 sm:p-6"
        >
          {/* Validation and API errors */}

          {(validationError || error) && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-3 rounded-xl border border-red-100 bg-red-50 p-3 text-sm text-red-600"
            >
              <AlertCircle
                size={19}
                className="shrink-0"
              />

              <span>
                {validationError || error}
              </span>
            </div>
          )}

          {/* Loading properties and units */}

          {referenceLoading && (
            <div
              role="status"
              className="mb-5 flex items-center gap-3 rounded-xl bg-[#E9F4EF] p-4 text-sm text-[#1D6B55]"
            >
              <LoaderCircle
                size={20}
                className="animate-spin"
              />

              Loading properties and units...
            </div>
          )}

          {/* Reference data errors */}

          {referenceError && (
            <div
              role="alert"
              className="mb-5 rounded-xl border border-red-100 bg-red-50 p-4"
            >
              <div className="flex items-center gap-2 text-sm text-red-600">
                <AlertCircle size={18} />

                {referenceError}
              </div>

              <button
                type="button"
                disabled={busy || referenceLoading}
                onClick={() =>
                  void retryReferenceData()
                }
                className="mt-3 flex items-center gap-2 rounded-lg bg-white px-3 py-2 text-sm font-semibold text-red-600 disabled:opacity-50"
              >
                <RefreshCw size={15} />

                Retry
              </button>
            </div>
          )}

          {/* No properties */}

          {!referenceLoading &&
            !referenceError &&
            properties.length === 0 && (
              <div className="mb-5 rounded-xl bg-amber-50 p-4 text-sm text-amber-700">
                No properties available. Please create
                a property before adding a maintenance
                request.
              </div>
            )}

          <fieldset
            disabled={busy}
            className="grid min-w-0 grid-cols-1 gap-5 sm:grid-cols-2"
          >
            {/* Request Title */}

            <label className="text-sm font-semibold text-slate-700 sm:col-span-2">
              Request Title *

              <input
                required
                autoFocus
                type="text"
                value={form.title}
                onChange={(event) =>
                  updateField(
                    "title",
                    event.target.value,
                  )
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
                disabled={
                  referenceLoading ||
                  Boolean(referenceError)
                }
                value={form.propertyId}
                onChange={(event) =>
                  handlePropertyChange(
                    event.target.value,
                  )
                }
                className={inputClass}
              >
                <option value="">
                  Select property
                </option>

                {properties.map((property) => (
                  <option
                    key={property.id}
                    value={property.id}
                  >
                    {property.name} — {property.city}
                  </option>
                ))}
              </select>
            </label>

            {/* Optional Unit */}

            <label className="text-sm font-semibold text-slate-700">
              Unit (Optional)

              <select
                disabled={
                  !form.propertyId ||
                  referenceLoading ||
                  Boolean(referenceError)
                }
                value={form.unitId ?? ""}
                onChange={(event) =>
                  updateField(
                    "unitId",
                    event.target.value || null,
                  )
                }
                className={inputClass}
              >
                <option value="">
                  {form.propertyId
                    ? "Common Area / No Unit"
                    : "Select property first"}
                </option>

                {availableUnits.map((unit) => (
                  <option
                    key={unit.id}
                    value={unit.id}
                  >
                    {unit.unitNumber} — {unit.type}
                  </option>
                ))}
              </select>

              <span className="mt-1 block text-xs font-normal text-slate-400">
                Leave as Common Area for property-level
                maintenance.
              </span>
            </label>

            {/* Selected property information */}

            {selectedProperty && (
              <div className="rounded-xl border border-emerald-100 bg-[#E9F4EF] p-4 sm:col-span-2">
                <div className="flex items-start gap-3">
                  <Building2
                    size={21}
                    className="shrink-0 text-[#1D6B55]"
                  />

                  <div>
                    <p className="text-sm font-semibold text-[#123B32]">
                      {selectedProperty.name}
                    </p>

                    <p className="mt-1 text-xs text-slate-600">
                      {selectedProperty.address},{" "}
                      {selectedProperty.city}
                    </p>

                    <p className="mt-2 text-xs text-[#1D6B55]">
                      {availableUnits.length} registered
                      unit(s)
                    </p>

                    {selectedUnit && (
                      <p className="mt-1 text-xs font-medium text-[#123B32]">
                        Selected unit:{" "}
                        {selectedUnit.unitNumber}
                        {" · "}
                        {selectedUnit.floor}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Category */}

            <label className="text-sm font-semibold text-slate-700">
              Category

              <select
                value={form.category}
                onChange={(event) =>
                  updateField(
                    "category",
                    event.target
                      .value as MaintenanceCategory,
                  )
                }
                className={inputClass}
              >
                {maintenanceCategories.map(
                  (category) => (
                    <option
                      key={category}
                      value={category}
                    >
                      {category}
                    </option>
                  ),
                )}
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
                    event.target
                      .value as MaintenancePriority,
                  )
                }
                className={inputClass}
              >
                {maintenancePriorities.map(
                  (priority) => (
                    <option
                      key={priority}
                      value={priority}
                    >
                      {priority}
                    </option>
                  ),
                )}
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
                    event.target
                      .value as MaintenanceStatus,
                  )
                }
                className={inputClass}
              >
                {maintenanceStatuses.map(
                  (status) => (
                    <option
                      key={status}
                      value={status}
                    >
                      {status}
                    </option>
                  ),
                )}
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
                  updateField(
                    "assignedTo",
                    event.target.value,
                  )
                }
                placeholder="Contractor name"
                className={inputClass}
              />
            </label>

            {/* Estimated Cost */}

            <label className="text-sm font-semibold text-slate-700">
              Estimated Cost (Rs.)

              <input
                required
                type="number"
                min="0"
                step="0.01"
                value={
                  Number.isNaN(
                    form.estimatedCost,
                  )
                    ? ""
                    : form.estimatedCost
                }
                onChange={(event) =>
                  updateField(
                    "estimatedCost",
                    event.target.valueAsNumber,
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
                  updateField(
                    "description",
                    event.target.value,
                  )
                }
                placeholder="Describe the maintenance issue..."
                className={
                  inputClass + " resize-y"
                }
              />
            </label>
          </fieldset>

          {/* Footer Actions */}

          <div className="mt-6 flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={busy}
              className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={
                busy ||
                referenceLoading ||
                Boolean(referenceError) ||
                !selectedProperty ||
                Boolean(
                  form.unitId && !selectedUnit,
                )
              }
              className="flex items-center justify-center gap-2 rounded-xl bg-[#123B32] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#1D6B55] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {busy ? (
                <LoaderCircle
                  size={17}
                  className="animate-spin"
                />
              ) : (
                <Save size={17} />
              )}

              {busy
                ? "Saving..."
                : request
                  ? "Save Changes"
                  : "Create Request"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
