import { useState } from "react";
import type { FormEvent } from "react";

import {
  X,
  Save,
  Users,
} from "lucide-react";

import type {
  Contractor,
  ContractorFormData,
  ContractorStatus,
  ContractorSpecialization,
} from "../types/contractor.types";

import {
  contractorStatuses,
  contractorSpecializations,
} from "../data/mockContractors";

interface ContractorFormProps {
  contractor?: Contractor | null;
  onSave: (data: ContractorFormData) => void;
  onClose: () => void;
}

const inputClass =
  "mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-[#1D6B55] focus:ring-2 focus:ring-[#1D6B55]/10";

function getToday() {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Colombo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const year = parts.find((part) => part.type === "year")?.value;
  const month = parts.find((part) => part.type === "month")?.value;
  const day = parts.find((part) => part.type === "day")?.value;

  return year + "-" + month + "-" + day;
}

export default function ContractorForm({
  contractor,
  onSave,
  onClose,
}: ContractorFormProps) {
  const [form, setForm] = useState<ContractorFormData>({
    name: contractor?.name ?? "",
    company: contractor?.company ?? "",
    specialization:
      contractor?.specialization ?? "General Maintenance",
    phone: contractor?.phone ?? "",
    email: contractor?.email ?? "",
    address: contractor?.address ?? "",
    status: contractor?.status ?? "Available",
    experience: contractor?.experience ?? 0,
    completedJobs: contractor?.completedJobs ?? 0,
    rating: contractor?.rating ?? 0,
    registeredDate: contractor?.registeredDate ?? getToday(),
    notes: contractor?.notes ?? "",
  });

  const [error, setError] = useState("");

  function updateField<K extends keyof ContractorFormData>(
    field: K,
    value: ContractorFormData[K],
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
      !form.name.trim() ||
      !form.company.trim() ||
      !form.phone.trim() ||
      !form.email.trim() ||
      !form.address.trim() ||
      !form.registeredDate
    ) {
      setError("Please complete all required fields.");
      return;
    }

    const phone = form.phone.replace(/[\s()-]/g, "");

    if (!/^(?:\+94|0)\d{9}$/.test(phone)) {
      setError("Please enter a valid Sri Lankan phone number.");
      return;
    }

    if (
      !Number.isInteger(form.experience) ||
      form.experience < 0 ||
      !Number.isInteger(form.completedJobs) ||
      form.completedJobs < 0
    ) {
      setError("Experience and completed jobs must be valid whole numbers.");
      return;
    }

    if (
      !Number.isFinite(form.rating) ||
      form.rating < 0 ||
      form.rating > 5
    ) {
      setError("Rating must be between 0 and 5.");
      return;
    }

    onSave({
      ...form,
      name: form.name.trim(),
      company: form.company.trim(),
      phone,
      email: form.email.trim(),
      address: form.address.trim(),
      notes: form.notes.trim(),
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="contractor-form-title"
        className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-[#E9F4EF] p-3 text-[#1D6B55]">
              <Users size={23} />
            </div>

            <div>
              <h2
                id="contractor-form-title"
                className="text-lg font-bold text-[#123B32]"
              >
                {contractor
                  ? "Edit Contractor"
                  : "Add Contractor"}
              </h2>

              <p className="mt-1 text-xs text-slate-400">
                Enter contractor information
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
            {/* Full Name */}
            <label className="text-sm font-semibold text-slate-700">
              Full Name *

              <input
                required
                autoFocus
                type="text"
                value={form.name}
                onChange={(event) =>
                  updateField("name", event.target.value)
                }
                placeholder="Enter contractor name"
                className={inputClass}
              />
            </label>

            {/* Company */}
            <label className="text-sm font-semibold text-slate-700">
              Company / Business Name *

              <input
                required
                type="text"
                value={form.company}
                onChange={(event) =>
                  updateField("company", event.target.value)
                }
                placeholder="Enter company name"
                className={inputClass}
              />
            </label>

            {/* Specialization */}
            <label className="text-sm font-semibold text-slate-700">
              Specialization

              <select
                value={form.specialization}
                onChange={(event) =>
                  updateField(
                    "specialization",
                    event.target.value as ContractorSpecialization,
                  )
                }
                className={inputClass}
              >
                {contractorSpecializations.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>

            {/* Status */}
            <label className="text-sm font-semibold text-slate-700">
              Availability Status

              <select
                value={form.status}
                onChange={(event) =>
                  updateField(
                    "status",
                    event.target.value as ContractorStatus,
                  )
                }
                className={inputClass}
              >
                {contractorStatuses.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </label>

            {/* Phone */}
            <label className="text-sm font-semibold text-slate-700">
              Phone Number *

              <input
                required
                type="tel"
                value={form.phone}
                onChange={(event) =>
                  updateField("phone", event.target.value)
                }
                placeholder="07X XXX XXXX"
                className={inputClass}
              />
            </label>

            {/* Email */}
            <label className="text-sm font-semibold text-slate-700">
              Email Address *

              <input
                required
                type="email"
                value={form.email}
                onChange={(event) =>
                  updateField("email", event.target.value)
                }
                placeholder="contractor@example.com"
                className={inputClass}
              />
            </label>

            {/* Address */}
            <label className="text-sm font-semibold text-slate-700 sm:col-span-2">
              Address *

              <input
                required
                type="text"
                value={form.address}
                onChange={(event) =>
                  updateField("address", event.target.value)
                }
                placeholder="Enter business address"
                className={inputClass}
              />
            </label>

            {/* Experience */}
            <label className="text-sm font-semibold text-slate-700">
              Experience (Years)

              <input
                required
                type="number"
                min="0"
                step="1"
                value={form.experience}
                onChange={(event) =>
                  updateField(
                    "experience",
                    Number(event.target.value),
                  )
                }
                className={inputClass}
              />
            </label>

            {/* Completed Jobs */}
            <label className="text-sm font-semibold text-slate-700">
              Completed Jobs

              <input
                required
                type="number"
                min="0"
                step="1"
                value={form.completedJobs}
                onChange={(event) =>
                  updateField(
                    "completedJobs",
                    Number(event.target.value),
                  )
                }
                className={inputClass}
              />
            </label>

            {/* Rating */}
            <label className="text-sm font-semibold text-slate-700">
              Rating (0 - 5)

              <input
                required
                type="number"
                min="0"
                max="5"
                step="0.1"
                value={form.rating}
                onChange={(event) =>
                  updateField(
                    "rating",
                    Number(event.target.value),
                  )
                }
                className={inputClass}
              />
            </label>

            {/* Registered Date */}
            <label className="text-sm font-semibold text-slate-700">
              Registered Date *

              <input
                required
                type="date"
                value={form.registeredDate}
                onChange={(event) =>
                  updateField(
                    "registeredDate",
                    event.target.value,
                  )
                }
                className={inputClass}
              />
            </label>

            {/* Notes */}
            <label className="text-sm font-semibold text-slate-700 sm:col-span-2">
              Additional Notes

              <textarea
                rows={4}
                value={form.notes}
                onChange={(event) =>
                  updateField("notes", event.target.value)
                }
                placeholder="Enter additional information..."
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

              {contractor
                ? "Save Changes"
                : "Register Contractor"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}