import { useState } from "react";
import type { FormEvent } from "react";

import {
  Building2,
  X,
  Save,
} from "lucide-react";

import type {
  Unit,
  UnitFormData,
  UnitStatus,
  UnitType,
} from "../types/unit.types";

import { propertyOptions } from "../data/mockUnits";

interface UnitFormProps {
  unit?: Unit;
  existingUnits: Unit[];
  onSubmit: (data: UnitFormData) => void;
  onClose: () => void;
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
  "mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-[#1D6B55] focus:ring-2 focus:ring-[#E9F4EF]";

const labelClass =
  "block text-sm font-semibold text-slate-700";

export default function UnitForm({
  unit,
  existingUnits,
  onSubmit,
  onClose,
}: UnitFormProps) {
  const [formData, setFormData] = useState<UnitFormData>({
    unitNumber: unit?.unitNumber ?? "",
    propertyName: unit?.propertyName ?? "",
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

  const [error, setError] = useState("");

  function updateField<K extends keyof UnitFormData>(
    field: K,
    value: UnitFormData[K],
  ) {
    setFormData((previous) => ({
      ...previous,
      [field]: value,
    }));

    setError("");
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const cleanedData: UnitFormData = {
      ...formData,
      unitNumber: formData.unitNumber.trim(),
      floor: formData.floor.trim(),
      tenantName: formData.tenantName.trim(),
      description: formData.description.trim(),
    };

    if (
      !cleanedData.unitNumber ||
      !cleanedData.propertyName ||
      !cleanedData.floor
    ) {
      setError("Please complete all required fields.");
      return;
    }

    if (
      cleanedData.monthlyRent < 0 ||
      cleanedData.area <= 0 ||
      cleanedData.bedrooms < 0 ||
      cleanedData.bathrooms < 0
    ) {
      setError("Please enter valid unit measurements and rent.");
      return;
    }

    const duplicate = existingUnits.some(
      (item) =>
        item.id !== unit?.id &&
        item.propertyName === cleanedData.propertyName &&
        item.unitNumber.toLowerCase() ===
          cleanedData.unitNumber.toLowerCase(),
    );

    if (duplicate) {
      setError("This unit number already exists in the selected property.");
      return;
    }

    if (
      cleanedData.status === "Occupied" &&
      !cleanedData.tenantName
    ) {
      setError("Please enter the tenant name for an occupied unit.");
      return;
    }

    onSubmit({
      ...cleanedData,
      tenantName:
        cleanedData.status === "Vacant"
          ? ""
          : cleanedData.tenantName,
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="unit-form-title"
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
      >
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
            aria-label="Close form"
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
          >
            <X size={22} />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-5 p-5 sm:p-6"
        >
          {error && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600"
            >
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <label className={labelClass}>
              Unit Number *
              <input
                required
                value={formData.unitNumber}
                onChange={(event) =>
                  updateField("unitNumber", event.target.value)
                }
                placeholder="e.g. A-101"
                className={inputClass}
              />
            </label>

            <label className={labelClass}>
              Property *
              <select
                required
                value={formData.propertyName}
                onChange={(event) =>
                  updateField("propertyName", event.target.value)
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

            <label className={labelClass}>
              Floor *
              <input
                required
                value={formData.floor}
                onChange={(event) =>
                  updateField("floor", event.target.value)
                }
                placeholder="e.g. Ground or 1"
                className={inputClass}
              />
            </label>

            <label className={labelClass}>
              Bedrooms
              <input
                type="number"
                min={0}
                step={1}
                required
                value={formData.bedrooms}
                onChange={(event) =>
                  updateField(
                    "bedrooms",
                    Number(event.target.value),
                  )
                }
                className={inputClass}
              />
            </label>

            <label className={labelClass}>
              Bathrooms
              <input
                type="number"
                min={0}
                step={1}
                required
                value={formData.bathrooms}
                onChange={(event) =>
                  updateField(
                    "bathrooms",
                    Number(event.target.value),
                  )
                }
                className={inputClass}
              />
            </label>

            <label className={labelClass}>
              Area (sqft) *
              <input
                type="number"
                min={1}
                required
                value={formData.area}
                onChange={(event) =>
                  updateField("area", Number(event.target.value))
                }
                className={inputClass}
              />
            </label>

            <label className={labelClass}>
              Monthly Rent (LKR) *
              <input
                type="number"
                min={0}
                required
                value={formData.monthlyRent}
                onChange={(event) =>
                  updateField(
                    "monthlyRent",
                    Number(event.target.value),
                  )
                }
                className={inputClass}
              />
            </label>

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

            <label className={labelClass}>
              Tenant Name
              <input
                value={formData.tenantName}
                required={formData.status === "Occupied"}
                disabled={formData.status === "Vacant"}
                onChange={(event) =>
                  updateField("tenantName", event.target.value)
                }
                placeholder="Enter tenant name"
                className={inputClass + " disabled:bg-slate-100"}
              />
            </label>
          </div>

          <label className={labelClass}>
            Description
            <textarea
              rows={4}
              value={formData.description}
              onChange={(event) =>
                updateField("description", event.target.value)
              }
              placeholder="Additional unit information..."
              className={inputClass + " resize-none"}
            />
          </label>

          <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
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
              <Save size={18} />
              {unit ? "Save Changes" : "Add Unit"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}