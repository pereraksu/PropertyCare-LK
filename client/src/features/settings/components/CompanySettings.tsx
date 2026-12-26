import { useState } from "react";
import type { FormEvent } from "react";

import {
  Building2,
  Save,
  RotateCcw,
  MapPin,
} from "lucide-react";

import type {
  CompanySettingsData,
  SettingsFormProps,
} from "../types/settings.types";

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-[#1D6B55] focus:ring-2 focus:ring-[#1D6B55]/10";

const fields = [
  {
    name: "companyName",
    label: "Company Name",
    type: "text",
    required: true,
  },
  {
    name: "registrationNumber",
    label: "Registration Number",
    type: "text",
    required: false,
  },
  {
    name: "email",
    label: "Company Email",
    type: "email",
    required: true,
  },
  {
    name: "phone",
    label: "Company Phone",
    type: "tel",
    required: false,
  },
  {
    name: "city",
    label: "City",
    type: "text",
    required: false,
  },
  {
    name: "country",
    label: "Country",
    type: "text",
    required: true,
  },
  {
    name: "website",
    label: "Website",
    type: "url",
    required: false,
  },
] as const;

export default function CompanySettings({
  data,
  onSave,
}: SettingsFormProps<CompanySettingsData>) {
  const [form, setForm] = useState(data);
  const [error, setError] = useState("");

  function updateField(
    field: keyof CompanySettingsData,
    value: string,
  ) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!form.companyName.trim()) {
      setError("Company name is required.");
      return;
    }

    if (!form.country.trim()) {
      setError("Country is required.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setError("Please enter a valid company email.");
      return;
    }

    setError("");
    onSave(form);
  }

  function handleReset() {
    setForm(data);
    setError("");
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
      <div className="flex items-center gap-3">
        <div className="rounded-xl bg-[#E9F4EF] p-3 text-[#1D6B55]">
          <Building2 size={23} />
        </div>

        <div>
          <h2 className="text-lg font-bold text-[#123B32]">
            Company Settings
          </h2>

          <p className="mt-1 text-sm text-slate-400">
            Manage your organization and contact details.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-7 space-y-6">
        <div className="flex items-center gap-4 rounded-2xl bg-[#F3F8F5] p-5">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#DCEDE5] text-[#123B32]">
            <Building2 size={32} />
          </div>

          <div>
            <h3 className="font-bold text-[#123B32]">
              {form.companyName || "Your Company"}
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Property Management Organization
            </p>

            <p className="mt-2 flex items-center gap-1 text-xs text-[#1D6B55]">
              <MapPin size={13} />
              {form.city}, {form.country}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {fields.map((field) => (
            <div
              key={field.name}
              className={
                field.name === "website"
                  ? "md:col-span-2"
                  : ""
              }
            >
              <label
                htmlFor={`company-${field.name}`}
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                {field.label}

                {field.required && (
                  <span className="ml-1 text-red-500">*</span>
                )}
              </label>

              <input
                id={`company-${field.name}`}
                type={field.type}
                required={field.required}
                value={form[field.name]}
                onChange={(event) =>
                  updateField(field.name, event.target.value)
                }
                placeholder={`Enter ${field.label.toLowerCase()}`}
                className={inputClass}
              />
            </div>
          ))}
        </div>

        <div>
          <label
            htmlFor="company-address"
            className="mb-2 block text-sm font-medium text-slate-700"
          >
            Company Address
          </label>

          <textarea
            id="company-address"
            rows={3}
            value={form.address}
            onChange={(event) =>
              updateField("address", event.target.value)
            }
            className={inputClass}
            placeholder="Enter company address"
          />
        </div>

        {error && (
          <p
            role="alert"
            className="rounded-xl bg-red-50 p-3 text-sm text-red-600"
          >
            {error}
          </p>
        )}

        <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={handleReset}
            className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
          >
            <RotateCcw size={16} />
            Reset
          </button>

          <button
            type="submit"
            className="flex items-center justify-center gap-2 rounded-xl bg-[#123B32] px-5 py-3 text-sm font-semibold text-white hover:bg-[#1D6B55]"
          >
            <Save size={17} />
            Save Changes
          </button>
        </div>
      </form>
    </section>
  );
}