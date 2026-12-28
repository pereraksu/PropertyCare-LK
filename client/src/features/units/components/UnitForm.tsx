
import { useRef, useState } from "react";
import type { FormEvent } from "react";

import {
  Building2,
  X,
  Save,
  LoaderCircle,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

import type {
  Unit,
  UnitFormData,
  UnitStatus,
  UnitType,
} from "../types/unit.types";

import { useProperties } from "../../properties/hooks/useProperties";

interface UnitFormProps {
  unit?: Unit;
  existingUnits: Unit[];
  onSubmit: (data: UnitFormData) => void | Promise<void>;
  onClose: () => void;
  saving?: boolean;
  error?: string | null;
}

const unitTypes: UnitType[] = [
  "Apartment",
  "Room",
  "Office",
  "Shop",
  "Studio",
  "House",
  "Other",
];

const unitStatuses: UnitStatus[] = [
  "Occupied",
  "Vacant",
  "Maintenance",
];

const inputClass =
  "mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-[#1D6B55] focus:ring-2 focus:ring-[#E9F4EF] disabled:cursor-not-allowed disabled:bg-slate-100";

const labelClass =
  "block text-sm font-semibold text-slate-700";

export default function UnitForm({
  unit,
  existingUnits,
  onSubmit,
  onClose,
  saving = false,
  error = null,
}: UnitFormProps) {
  // Real properties from backend

  const {
    properties,
    loading: propertiesLoading,
    error: propertiesError,
    fetchProperties,
  } = useProperties();

  // Form state

  const [formData, setFormData] = useState<UnitFormData>({
    propertyId: unit?.propertyId ?? "",
    unitNumber: unit?.unitNumber ?? "",
    type: unit?.type ?? "Apartment",
    floor: unit?.floor ?? "",
    bedrooms: unit?.bedrooms ?? 0,
    bathrooms: unit?.bathrooms ?? 0,
    area: unit?.area ?? 0,
    monthlyRent: unit?.monthlyRent ?? 0,
    status: unit?.status ?? "Vacant",
    tenantName: unit?.tenantName ?? "",
    description: unit?.description ?? "",
  });

  const [validationError, setValidationError] =
    useState("");

  const [submitting, setSubmitting] =
    useState(false);

  const submitLock = useRef(false);

  const busy = saving || submitting;

  const selectedProperty = properties.find(
    (property) => property.id === formData.propertyId,
  );

  // Update form field

  function updateField<K extends keyof UnitFormData>(
    field: K,
    value: UnitFormData[K],
  ) {
    setFormData((previous) => ({
      ...previous,
      [field]: value,
    }));

    setValidationError("");
  }

  // Submit form

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (submitLock.current || busy) {
      return;
    }

    setValidationError("");

    if (propertiesLoading || propertiesError) {
      setValidationError(
        "Please wait until properties are loaded successfully.",
      );

      return;
    }

    const cleanedData: UnitFormData = {
      ...formData,
      propertyId: formData.propertyId.trim(),
      unitNumber: formData.unitNumber.trim().toUpperCase(),
      floor: formData.floor.trim(),
      tenantName:
        formData.status === "Vacant"
          ? ""
          : formData.tenantName.trim(),
      description: formData.description.trim(),
    };

    // Required fields

    if (
      !cleanedData.unitNumber ||
      !cleanedData.propertyId ||
      !cleanedData.floor
    ) {
      setValidationError(
        "Please complete all required fields.",
      );

      return;
    }

    // Property validation

    const propertyExists = properties.some(
      (property) =>
        property.id === cleanedData.propertyId,
    );

    if (!propertyExists) {
      setValidationError(
        "Please select a valid property.",
      );

      return;
    }

    // Text length validation

    if (
      cleanedData.unitNumber.length > 50 ||
      cleanedData.floor.length > 50 ||
      cleanedData.tenantName.length > 150 ||
      cleanedData.description.length > 2000
    ) {
      setValidationError(
        "One or more fields exceed the allowed length.",
      );

      return;
    }

    // Bedrooms validation

    if (
      !Number.isSafeInteger(cleanedData.bedrooms) ||
      cleanedData.bedrooms < 0
    ) {
      setValidationError(
        "Bedrooms must be a non-negative integer.",
      );

      return;
    }

    // Bathrooms validation

    if (
      !Number.isSafeInteger(cleanedData.bathrooms) ||
      cleanedData.bathrooms < 0
    ) {
      setValidationError(
        "Bathrooms must be a non-negative integer.",
      );

      return;
    }

    // Area validation

    if (
      !Number.isFinite(cleanedData.area) ||
      cleanedData.area <= 0
    ) {
      setValidationError(
        "Area must be greater than zero.",
      );

      return;
    }

    // Rent validation

    if (
      !Number.isFinite(cleanedData.monthlyRent) ||
      cleanedData.monthlyRent < 0
    ) {
      setValidationError(
        "Monthly rent must be a non-negative number.",
      );

      return;
    }

    // Duplicate unit validation

    const duplicate = existingUnits.some(
      (item) =>
        item.id !== unit?.id &&
        item.propertyId === cleanedData.propertyId &&
        item.unitNumber.trim().toUpperCase() ===
          cleanedData.unitNumber,
    );

    if (duplicate) {
      setValidationError(
        "This unit number already exists in the selected property.",
      );

      return;
    }

    // Tenant validation

    if (
      cleanedData.status === "Occupied" &&
      !cleanedData.tenantName
    ) {
      setValidationError(
        "Please enter the tenant name for an occupied unit.",
      );

      return;
    }

    // Prevent duplicate submissions

    submitLock.current = true;
    setSubmitting(true);

    try {
      await onSubmit(cleanedData);
    } catch (submitError) {
      setValidationError(
        submitError instanceof Error
          ? submitError.message
          : "Failed to save unit. Please try again.",
      );
    } finally {
      submitLock.current = false;
      setSubmitting(false);
    }
  }

  const displayedError = validationError || error;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="unit-form-title"
        aria-busy={busy}
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
      >
        {/* Header */}

        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-[#E9F4EF] p-3 text-[#123B32]">
              <Building2 size={23} />
            </div>

            <div>
              <h2
                id="unit-form-title"
                className="text-xl font-bold text-[#123B32]"
              >
                {unit ? "Edit Unit" : "Add New Unit"}
              </h2>

              <p className="mt-1 text-xs text-slate-400">
                Enter the unit information below.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            aria-label="Close form"
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <X size={22} />
          </button>
        </div>

        {/* Form */}

        <form
          onSubmit={handleSubmit}
          className="space-y-5 p-5 sm:p-6"
        >
          {/* Validation and API errors */}

          {displayedError && (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600"
            >
              <AlertCircle
                size={18}
                className="mt-0.5 shrink-0"
              />

              <span>{displayedError}</span>
            </div>
          )}

          {/* Properties loading */}

          {propertiesLoading && (
            <div
              role="status"
              className="flex items-center gap-3 rounded-xl bg-[#E9F4EF] p-4 text-sm text-[#1D6B55]"
            >
              <LoaderCircle
                size={20}
                className="animate-spin"
              />

              Loading properties...
            </div>
          )}

          {/* Properties API error */}

          {propertiesError && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 p-4"
            >
              <div className="flex items-center gap-2 text-sm font-semibold text-red-700">
                <AlertCircle size={18} />

                Failed to load properties.
              </div>

              <p className="mt-2 text-xs text-red-600">
                {propertiesError}
              </p>

              <button
                type="button"
                disabled={busy}
                onClick={() => void fetchProperties()}
                className="mt-3 flex items-center gap-2 rounded-lg border border-red-200 bg-white px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50"
              >
                <RefreshCw size={14} />

                Try Again
              </button>
            </div>
          )}

          {/* No properties available */}

          {!propertiesLoading &&
            !propertiesError &&
            properties.length === 0 && (
              <div
                role="status"
                className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-700"
              >
                No properties found. Please create a
                property before adding a unit.
              </div>
            )}

          <fieldset
            disabled={busy}
            className="space-y-5 disabled:opacity-70"
          >
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              {/* Unit Number */}

              <label className={labelClass}>
                Unit Number *

                <input
                  required
                  maxLength={50}
                  value={formData.unitNumber}
                  onChange={(event) =>
                    updateField(
                      "unitNumber",
                      event.target.value,
                    )
                  }
                  placeholder="e.g. A101"
                  className={inputClass}
                />
              </label>

              {/* Real Property Dropdown */}

              <label className={labelClass}>
                Property *

                <select
                  required
                  value={formData.propertyId}
                  disabled={
                    propertiesLoading ||
                    Boolean(propertiesError) ||
                    properties.length === 0
                  }
                  onChange={(event) =>
                    updateField(
                      "propertyId",
                      event.target.value,
                    )
                  }
                  className={inputClass}
                >
                  <option value="">
                    {propertiesLoading
                      ? "Loading properties..."
                      : "Select property"}
                  </option>

                  {properties.map((property) => (
                    <option
                      key={property.id}
                      value={property.id}
                    >
                      {property.name} - {property.city}
                    </option>
                  ))}
                </select>
              </label>

              {/* Selected Property Information */}

              {selectedProperty && (
                <div className="rounded-xl border border-[#D5E8DF] bg-[#E9F4EF] p-4 sm:col-span-2">
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#123B32]">
                    <Building2 size={18} />

                    {selectedProperty.name}
                  </div>

                  <p className="mt-2 text-xs text-slate-600">
                    {selectedProperty.address},{" "}
                    {selectedProperty.city}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-2">
                    <span className="rounded-lg bg-white px-3 py-1 text-xs font-medium text-[#1D6B55]">
                      {selectedProperty.type}
                    </span>

                    <span className="rounded-lg bg-white px-3 py-1 text-xs font-medium text-[#1D6B55]">
                      Declared Units:{" "}
                      {selectedProperty.units}
                    </span>
                  </div>
                </div>
              )}

              {/* Unit Type */}

              <label className={labelClass}>
                Unit Type *

                <select
                  value={formData.type}
                  onChange={(event) =>
                    updateField(
                      "type",
                      event.target.value as UnitType,
                    )
                  }
                  className={inputClass}
                >
                  {unitTypes.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </label>

              {/* Floor */}

              <label className={labelClass}>
                Floor *

                <input
                  required
                  maxLength={50}
                  value={formData.floor}
                  onChange={(event) =>
                    updateField(
                      "floor",
                      event.target.value,
                    )
                  }
                  placeholder="e.g. Ground or 1st Floor"
                  className={inputClass}
                />
              </label>

              {/* Bedrooms */}

              <label className={labelClass}>
                Bedrooms

                <input
                  type="number"
                  min={0}
                  step={1}
                  required
                  value={
                    Number.isNaN(formData.bedrooms)
                      ? ""
                      : formData.bedrooms
                  }
                  onChange={(event) =>
                    updateField(
                      "bedrooms",
                      event.target.valueAsNumber,
                    )
                  }
                  className={inputClass}
                />
              </label>

              {/* Bathrooms */}

              <label className={labelClass}>
                Bathrooms

                <input
                  type="number"
                  min={0}
                  step={1}
                  required
                  value={
                    Number.isNaN(formData.bathrooms)
                      ? ""
                      : formData.bathrooms
                  }
                  onChange={(event) =>
                    updateField(
                      "bathrooms",
                      event.target.valueAsNumber,
                    )
                  }
                  className={inputClass}
                />
              </label>

              {/* Area */}

              <label className={labelClass}>
                Area (sqft) *

                <input
                  type="number"
                  min={0}
                  step="any"
                  required
                  value={
                    Number.isNaN(formData.area)
                      ? ""
                      : formData.area
                  }
                  onChange={(event) =>
                    updateField(
                      "area",
                      event.target.valueAsNumber,
                    )
                  }
                  className={inputClass}
                />
              </label>

              {/* Monthly Rent */}

              <label className={labelClass}>
                Monthly Rent (LKR) *

                <input
                  type="number"
                  min={0}
                  step="any"
                  required
                  value={
                    Number.isNaN(formData.monthlyRent)
                      ? ""
                      : formData.monthlyRent
                  }
                  onChange={(event) =>
                    updateField(
                      "monthlyRent",
                      event.target.valueAsNumber,
                    )
                  }
                  className={inputClass}
                />
              </label>

              {/* Status */}

              <label className={labelClass}>
                Status

                <select
                  value={formData.status}
                  onChange={(event) =>
                    updateField(
                      "status",
                      event.target.value as UnitStatus,
                    )
                  }
                  className={inputClass}
                >
                  {unitStatuses.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </label>

              {/* Tenant Name */}

              <label className={labelClass}>
                Tenant Name
                {formData.status === "Occupied"
                  ? " *"
                  : ""}

                <input
                  maxLength={150}
                  value={
                    formData.status === "Vacant"
                      ? ""
                      : formData.tenantName
                  }
                  required={
                    formData.status === "Occupied"
                  }
                  disabled={
                    formData.status === "Vacant"
                  }
                  onChange={(event) =>
                    updateField(
                      "tenantName",
                      event.target.value,
                    )
                  }
                  placeholder="Enter tenant name"
                  className={inputClass}
                />
              </label>
            </div>

            {/* Description */}

            <label className={labelClass}>
              Description

              <textarea
                rows={4}
                maxLength={2000}
                value={formData.description}
                onChange={(event) =>
                  updateField(
                    "description",
                    event.target.value,
                  )
                }
                placeholder="Additional unit information..."
                className={inputClass + " resize-none"}
              />

              <span className="mt-1 block text-right text-xs font-normal text-slate-400">
                {formData.description.length}/2000
              </span>
            </label>
          </fieldset>

          {/* Footer Actions */}

          <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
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
                propertiesLoading ||
                Boolean(propertiesError) ||
                !selectedProperty
              }
              className="flex items-center justify-center gap-2 rounded-xl bg-[#123B32] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#1D6B55] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {busy ? (
                <LoaderCircle
                  size={18}
                  className="animate-spin"
                />
              ) : (
                <Save size={18} />
              )}

              {busy
                ? "Saving..."
                : unit
                  ? "Save Changes"
                  : "Add Unit"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
