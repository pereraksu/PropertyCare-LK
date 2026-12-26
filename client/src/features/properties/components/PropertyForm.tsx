
import { useState } from "react";
import type { FormEvent } from "react";

import { Building2, X, Save } from "lucide-react";

import type {
  Property,
  PropertyFormData,
  PropertyType,
  PropertyStatus,
} from "../types/property.types";

interface PropertyFormProps {
  property?: Property;
  onSave: (data: PropertyFormData) => void;
  onClose: () => void;
}

const inputClass =
  "mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-[#1D6B55] focus:ring-2 focus:ring-[#E9F4EF]";

const labelClass =
  "block text-sm font-semibold text-slate-700";

export default function PropertyForm({
  property,
  onSave,
  onClose,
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

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (
      !form.name.trim() ||
      !form.address.trim() ||
      !form.city.trim() ||
      !form.owner.trim()
    ) {
      return;
    }

    onSave({
      ...form,
      name: form.name.trim(),
      address: form.address.trim(),
      city: form.city.trim(),
      owner: form.owner.trim(),
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="property-form-title"
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
      >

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
            onClick={onClose}
            aria-label="Close form"
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
          >
            <X size={22} />
          </button>

        </div>

        <form onSubmit={handleSubmit}>

          <div className="grid grid-cols-1 gap-5 p-6 sm:grid-cols-2">

            <label className={labelClass + " sm:col-span-2"}>
              Property Name

              <input
                required
                value={form.name}
                placeholder="Enter property name"
                onChange={(event) =>
                  setForm({
                    ...form,
                    name: event.target.value,
                  })
                }
                className={inputClass}
              />
            </label>

            <label className={labelClass}>
              Property Type

              <select
                value={form.type}
                onChange={(event) =>
                  setForm({
                    ...form,
                    type: event.target.value as PropertyType,
                  })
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

            <label className={labelClass}>
              Status

              <select
                value={form.status}
                onChange={(event) =>
                  setForm({
                    ...form,
                    status: event.target.value as PropertyStatus,
                  })
                }
                className={inputClass}
              >
                <option>Occupied</option>
                <option>Vacant</option>
                <option>Maintenance</option>
              </select>
            </label>

            <label className={labelClass + " sm:col-span-2"}>
              Address

              <input
                required
                value={form.address}
                placeholder="Enter property address"
                onChange={(event) =>
                  setForm({
                    ...form,
                    address: event.target.value,
                  })
                }
                className={inputClass}
              />
            </label>

            <label className={labelClass}>
              City

              <input
                required
                value={form.city}
                placeholder="Enter city"
                onChange={(event) =>
                  setForm({
                    ...form,
                    city: event.target.value,
                  })
                }
                className={inputClass}
              />
            </label>

            <label className={labelClass}>
              Owner Name

              <input
                required
                value={form.owner}
                placeholder="Enter owner name"
                onChange={(event) =>
                  setForm({
                    ...form,
                    owner: event.target.value,
                  })
                }
                className={inputClass}
              />
            </label>

            <label className={labelClass}>
              Number of Units

              <input
                required
                type="number"
                min={1}
                step={1}
                value={form.units}
                onChange={(event) =>
                  setForm({
                    ...form,
                    units: Number(event.target.value),
                  })
                }
                className={inputClass}
              />
            </label>

            <label className={labelClass}>
              Monthly Rent (LKR)

              <input
                required
                type="number"
                min={0}
                step="0.01"
                value={form.monthlyRent}
                onChange={(event) =>
                  setForm({
                    ...form,
                    monthlyRent: Number(event.target.value),
                  })
                }
                className={inputClass}
              />
            </label>

          </div>

          <div className="flex flex-wrap justify-end gap-3 border-t border-slate-100 p-6">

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
              {property ? "Save Changes" : "Add Property"}
            </button>

          </div>

        </form>

      </div>
    </div>
  );
}
