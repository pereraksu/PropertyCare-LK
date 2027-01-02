import { useState, useRef } from "react";
import type { FormEvent } from "react";

import { useQuery } from "@tanstack/react-query";

import { getPropertyById } from "../api/property.api";
import { getUnits } from "../../units/api/unit.api";

import {
  Building2,
  X,
  Save,
  LoaderCircle,
  AlertCircle,
  Info,
} from "lucide-react";

import type {
  Property,
  PropertyFormData,
  PropertyType,
  PropertyStatus,
} from "../types/property.types";

interface PropertyFormProps {
  property?: Property;
  onSave: (
    data: PropertyFormData,
    includeStatus: boolean,
  ) => void | Promise<void>;
  onClose: () => void;
  saving?: boolean;
  error?: string | null;
}

const inputClass =
  "mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-[#1D6B55] focus:ring-2 focus:ring-[#E9F4EF] disabled:cursor-not-allowed disabled:bg-slate-50";

const labelClass =
  "block text-sm font-semibold text-slate-700";

export default function PropertyForm({
  property,
  onSave,
  onClose,
  saving = false,
  error = null,
}: PropertyFormProps) {
  const [form, setForm] = useState<PropertyFormData>({
    name: property?.name ?? "",
    address: property?.address ?? "",
    city: property?.city ?? "",
    type: property?.type ?? "Apartment",
    status: property?.status ?? "Vacant",
    units: property?.units ?? 1,
    monthlyRent: property?.monthlyRent ?? 0,
    owner: property?.owner ?? "",
  });

  const [validationError, setValidationError] =
    useState("");

  const [submitting, setSubmitting] =
    useState(false);

  const submitLock = useRef(false);

  const busy = saving || submitting;

  const propertyId = property?.id;
  const [manualStatus, setManualStatus] =
    useState<PropertyStatus | null>(null);

  // The declared number of units is not the number of registered records.
  // Fetch the real total and current property status whenever editing.
  const statusQuery = useQuery({
    queryKey: ["property-status-context", propertyId],
    enabled: Boolean(propertyId),
    queryFn: async () => {
      if (!propertyId) throw new Error("Property ID is required.");

      const [registeredUnits, currentProperty] = await Promise.all([
        getUnits({ propertyId, page: 1, limit: 1 }),
        getPropertyById(propertyId),
      ]);

      const count = registeredUnits.pagination.total;
      if (!Number.isSafeInteger(count) || count < 0) {
        throw new Error("Unable to verify registered units.");
      }

      return { count, status: currentProperty.status };
    },
    staleTime: 0,
    refetchOnMount: "always",
    retry: 1,
  });

  const checkingStatus = Boolean(propertyId) && (
    statusQuery.isPending || statusQuery.isFetching
  );
  const statusVerified =
    !checkingStatus && statusQuery.isSuccess && !statusQuery.isError;
  const hasRegisteredUnits =
    statusVerified && (statusQuery.data?.count ?? 0) > 0;
  const statusEditable = !propertyId || (
    statusVerified && statusQuery.data?.count === 0
  );

  const displayedStatus = statusEditable
    ? manualStatus ?? statusQuery.data?.status ?? form.status
    : statusQuery.data?.status ?? form.status;

  function updateField<K extends keyof PropertyFormData>(
    field: K,
    value: PropertyFormData[K]
  ) {
    setValidationError("");

    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (busy || submitLock.current) return;

    setValidationError("");

    const data: PropertyFormData = {
      ...form,
      status: displayedStatus,
      name: form.name.trim(),
      address: form.address.trim(),
      city: form.city.trim(),
      owner: form.owner.trim(),
    };

    if (
      !data.name ||
      !data.address ||
      !data.city ||
      !data.owner
    ) {
      setValidationError(
        "Please complete all required fields."
      );
      return;
    }

    if (
      !Number.isInteger(data.units) ||
      data.units < 1
    ) {
      setValidationError(
        "Number of units must be a positive whole number."
      );
      return;
    }

    if (
      !Number.isFinite(data.monthlyRent) ||
      data.monthlyRent < 0
    ) {
      setValidationError(
        "Monthly rent must be zero or greater."
      );
      return;
    }

    submitLock.current = true;
    setSubmitting(true);

    try {
      // Omit status from edit payloads unless the user deliberately changed
      // the status of a property with no registered units.
      await onSave(
        data,
        !propertyId || (statusEditable && manualStatus !== null),
      );
    } catch (saveError) {
      setValidationError(
        saveError instanceof Error
          ? saveError.message
          : "Unable to save property. Please try again."
      );
    } finally {
      submitLock.current = false;
      setSubmitting(false);
    }
  }

  const displayError = validationError || error;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="property-form-title"
        aria-busy={busy}
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
      >

        {/* Modal Header */}

        <div className="flex items-center justify-between border-b border-slate-100 p-6">

          <div className="flex items-center gap-3">

            <div className="rounded-xl bg-[#E9F4EF] p-3 text-[#123B32]">
              <Building2 size={23} />
            </div>

            <div>
              <h2
                id="property-form-title"
                className="text-xl font-bold text-[#123B32]"
              >
                {property ? "Edit Property" : "Add Property"}
              </h2>

              <p className="mt-1 text-xs text-slate-400">
                Enter property information
              </p>
            </div>

          </div>

          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            aria-label="Close form"
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <X size={22} />
          </button>

        </div>

        {/* Property Form */}

        <form onSubmit={handleSubmit}>

          {/* Error Message */}

          {displayError && (
            <div
              role="alert"
              className="mx-6 mt-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            >
              <AlertCircle
                size={19}
                className="shrink-0"
              />

              <span>{displayError}</span>
            </div>
          )}

          <fieldset
            disabled={busy}
            className="grid grid-cols-1 gap-5 p-6 sm:grid-cols-2"
          >

            {/* Property Name */}

            <label className={labelClass + " sm:col-span-2"}>
              Property Name

              <input
                required
                value={form.name}
                placeholder="Enter property name"
                onChange={(event) =>
                  updateField("name", event.target.value)
                }
                className={inputClass}
              />
            </label>

            {/* Property Type */}

            <label className={labelClass}>
              Property Type

              <select
                value={form.type}
                onChange={(event) =>
                  updateField(
                    "type",
                    event.target.value as PropertyType
                  )
                }
                className={inputClass}
              >
                <option>Apartment</option>
                <option>House</option>
                <option>Commercial</option>
                <option>Villa</option>
                <option>Office</option>
              </select>
            </label>

            {/* Status */}

            <div>
              <label
                className={labelClass}
                htmlFor="property-form-status"
              >
                Status
              </label>

              <select
                id="property-form-status"
                value={displayedStatus}
                disabled={!statusEditable}
                aria-describedby={propertyId ? "property-status-help" : undefined}
                onChange={(event) => {
                  if (statusEditable) {
                    setManualStatus(event.target.value as PropertyStatus);
                    setValidationError("");
                  }
                }}
                className={inputClass}
              >
                <option>Occupied</option>
                <option>Vacant</option>
                <option>Maintenance</option>
              </select>

              {propertyId && (
                <div
                  id="property-status-help"
                  aria-live="polite"
                  className="mt-2 text-xs font-normal leading-relaxed text-slate-500"
                >
                  {checkingStatus ? (
                    <div className="flex items-center gap-2">
                      <LoaderCircle size={14} className="shrink-0 animate-spin" />
                      <span>Checking registered units...</span>
                    </div>
                  ) : statusQuery.isError || !statusVerified ? (
                    <div className="rounded-lg border border-amber-200 bg-amber-50 p-2.5 text-amber-800">
                      <p>Unable to verify registered units. Status is locked; other details can still be saved.</p>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void statusQuery.refetch()}
                        className="mt-1 font-semibold underline underline-offset-2 disabled:opacity-50"
                      >
                        Retry
                      </button>
                    </div>
                  ) : hasRegisteredUnits ? (
                    <div className="flex items-start gap-2 rounded-lg bg-[#E9F4EF] p-2.5 text-[#123B32]">
                      <Info size={15} className="mt-0.5 shrink-0" />
                      <div>
                        <p className="font-semibold">Automatically managed</p>
                        <p>
                          Status is based on registered units ({statusQuery.data?.count}).
                          Update a unit to change occupancy.
                        </p>
                      </div>
                    </div>
                  ) : (
                    <p>No registered units. You can set the property status manually.</p>
                  )}
                </div>
              )}
            </div>

            {/* Address */}

            <label className={labelClass + " sm:col-span-2"}>
              Address

              <input
                required
                value={form.address}
                placeholder="Enter property address"
                onChange={(event) =>
                  updateField("address", event.target.value)
                }
                className={inputClass}
              />
            </label>

            {/* City */}

            <label className={labelClass}>
              City

              <input
                required
                value={form.city}
                placeholder="Enter city"
                onChange={(event) =>
                  updateField("city", event.target.value)
                }
                className={inputClass}
              />
            </label>

            {/* Owner */}

            <label className={labelClass}>
              Owner Name

              <input
                required
                value={form.owner}
                placeholder="Enter owner name"
                onChange={(event) =>
                  updateField("owner", event.target.value)
                }
                className={inputClass}
              />
            </label>

            {/* Number of Units */}

            <label className={labelClass}>
              Number of Units

              <input
                required
                type="number"
                min={1}
                step={1}
                value={
                  Number.isNaN(form.units)
                    ? ""
                    : form.units
                }
                onChange={(event) =>
                  updateField(
                    "units",
                    event.target.valueAsNumber
                  )
                }
                className={inputClass}
              />
            </label>

            {/* Monthly Rent */}

            <label className={labelClass}>
              Monthly Rent (LKR)

              <input
                required
                type="number"
                min={0}
                step="0.01"
                value={
                  Number.isNaN(form.monthlyRent)
                    ? ""
                    : form.monthlyRent
                }
                onChange={(event) =>
                  updateField(
                    "monthlyRent",
                    event.target.valueAsNumber
                  )
                }
                className={inputClass}
              />
            </label>

          </fieldset>

          {/* Form Actions */}

          <div className="flex flex-wrap justify-end gap-3 border-t border-slate-100 p-6">

            <button
              type="button"
              disabled={busy}
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={busy}
              className="flex items-center gap-2 rounded-xl bg-[#123B32] px-5 py-3 text-sm font-semibold text-white hover:bg-[#1D6B55] disabled:cursor-not-allowed disabled:opacity-60"
            >

              {busy ? (
                <>
                  <LoaderCircle
                    size={17}
                    className="animate-spin"
                  />
                  Saving...
                </>
              ) : (
                <>
                  <Save size={17} />

                  {property
                    ? "Save Changes"
                    : "Add Property"}
                </>
              )}

            </button>

          </div>

        </form>

      </div>

    </div>
  );
}
