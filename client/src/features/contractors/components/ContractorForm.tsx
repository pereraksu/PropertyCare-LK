
import { useRef, useState } from "react";
import type { FormEvent } from "react";

import {
  X,
  Save,
  Users,
  Loader2,
  AlertCircle,
} from "lucide-react";

import type {
  Contractor,
  ContractorFormData,
  ContractorStatus,
  ContractorSpecialization,
} from "../types/contractor.types";

import {
  CONTRACTOR_STATUSES,
  CONTRACTOR_SPECIALIZATIONS,
} from "../constants/contractor.constants";

interface ContractorFormProps {
  contractor?: Contractor | null;

  onSave: (
    data: ContractorFormData,
  ) => void | boolean | Promise<void | boolean>;

  onClose: () => void;

  saving?: boolean;

  error?: string | null;
}

const inputClass =
  "mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-[#1D6B55] focus:ring-2 focus:ring-[#1D6B55]/10 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:opacity-70";

function getToday(): string {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Colombo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const year = parts.find(
    (part) => part.type === "year",
  )?.value;

  const month = parts.find(
    (part) => part.type === "month",
  )?.value;

  const day = parts.find(
    (part) => part.type === "day",
  )?.value;

  return `${year}-${month}-${day}`;
}

function isValidDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(
    `${value}T00:00:00.000Z`,
  );

  return (
    Number.isFinite(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  );
}

export default function ContractorForm({
  contractor,
  onSave,
  onClose,
  saving = false,
  error: apiError = null,
}: ContractorFormProps) {
  const submitLock = useRef(false);

  const [submitting, setSubmitting] =
    useState(false);

  const [validationError, setValidationError] =
    useState("");

  const [form, setForm] =
    useState<ContractorFormData>({
      name: contractor?.name ?? "",

      company: contractor?.company ?? "",

      specialization:
        contractor?.specialization ??
        "General Maintenance",

      phone: contractor?.phone ?? "",

      email: contractor?.email ?? "",

      address: contractor?.address ?? "",

      status:
        contractor?.status ?? "Available",

      experience:
        contractor?.experience ?? 0,

      completedJobs:
        contractor?.completedJobs ?? 0,

      rating: contractor?.rating ?? 0,

      registeredDate:
        contractor?.registeredDate ?? getToday(),

      notes: contractor?.notes ?? "",
    });

  const busy = saving || submitting;

  const errorMessage =
    validationError || apiError;

  function updateField<
    K extends keyof ContractorFormData,
  >(
    field: K,
    value: ContractorFormData[K],
  ): void {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));

    setValidationError("");
  }

  function validateForm(
    data: ContractorFormData,
  ): string | null {
    if (
      !data.name ||
      !data.company ||
      !data.phone ||
      !data.email ||
      !data.address ||
      !data.registeredDate
    ) {
      return "Please complete all required fields.";
    }

    if (data.name.length > 150) {
      return "Contractor name cannot exceed 150 characters.";
    }

    if (data.company.length > 150) {
      return "Company name cannot exceed 150 characters.";
    }

    if (
      !CONTRACTOR_SPECIALIZATIONS.includes(
        data.specialization,
      )
    ) {
      return "Please select a valid specialization.";
    }

    if (
      !CONTRACTOR_STATUSES.includes(
        data.status,
      )
    ) {
      return "Please select a valid status.";
    }

    if (
      data.phone.length > 30 ||
      !/^\+?[0-9][0-9 ()-]{5,28}$/.test(
        data.phone,
      )
    ) {
      return "Please enter a valid phone number.";
    }

    if (
      data.email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        data.email,
      )
    ) {
      return "Please enter a valid email address.";
    }

    if (data.address.length > 500) {
      return "Address cannot exceed 500 characters.";
    }

    if (
      !Number.isSafeInteger(data.experience) ||
      data.experience < 0
    ) {
      return "Experience must be a non-negative whole number.";
    }

    if (
      !Number.isSafeInteger(
        data.completedJobs,
      ) ||
      data.completedJobs < 0
    ) {
      return "Completed jobs must be a non-negative whole number.";
    }

    if (
      !Number.isFinite(data.rating) ||
      data.rating < 0 ||
      data.rating > 5
    ) {
      return "Rating must be between 0 and 5.";
    }

    if (!isValidDate(data.registeredDate)) {
      return "Please enter a valid registered date.";
    }

    if (data.notes.length > 2000) {
      return "Notes cannot exceed 2000 characters.";
    }

    return null;
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ): Promise<void> {
    event.preventDefault();

    if (submitLock.current || busy) {
      return;
    }

    setValidationError("");

    const payload: ContractorFormData = {
      ...form,

      name: form.name.trim(),

      company: form.company.trim(),

      phone: form.phone.trim(),

      email: form.email
        .trim()
        .toLowerCase(),

      address: form.address.trim(),

      notes: form.notes.trim(),
    };

    const validationMessage =
      validateForm(payload);

    if (validationMessage) {
      setValidationError(
        validationMessage,
      );

      return;
    }

    submitLock.current = true;

    setSubmitting(true);

    try {
      const success = await onSave(payload);

      if (success === false) {
        return;
      }

      // Parent page closes the form
      // after a successful save.
    } catch (error) {
      setValidationError(
        error instanceof Error
          ? error.message
          : "Unable to save contractor. Please try again.",
      );
    } finally {
      submitLock.current = false;

      setSubmitting(false);
    }
  }

  function handleClose(): void {
    if (submitLock.current || busy) {
      return;
    }

    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="contractor-form-title"
        aria-busy={busy}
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
                {contractor
                  ? "Update contractor information"
                  : "Enter contractor information"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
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
          className="p-5 sm:p-6"
        >
          {/* Error Message */}

          {errorMessage && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-3 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-600"
            >
              <AlertCircle
                size={19}
                className="mt-0.5 shrink-0"
              />

              <span>{errorMessage}</span>
            </div>
          )}

          <fieldset
            disabled={busy}
            className="min-w-0"
          >
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              {/* Full Name */}

              <label className="text-sm font-semibold text-slate-700">
                Full Name *

                <input
                  required
                  autoFocus
                  type="text"
                  maxLength={150}
                  value={form.name}
                  onChange={(event) =>
                    updateField(
                      "name",
                      event.target.value,
                    )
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
                  maxLength={150}
                  value={form.company}
                  onChange={(event) =>
                    updateField(
                      "company",
                      event.target.value,
                    )
                  }
                  placeholder="Enter company name"
                  className={inputClass}
                />
              </label>

              {/* Specialization */}

              <label className="text-sm font-semibold text-slate-700">
                Specialization *

                <select
                  required
                  value={form.specialization}
                  onChange={(event) =>
                    updateField(
                      "specialization",
                      event.target
                        .value as ContractorSpecialization,
                    )
                  }
                  className={inputClass}
                >
                  {CONTRACTOR_SPECIALIZATIONS.map(
                    (item) => (
                      <option
                        key={item}
                        value={item}
                      >
                        {item}
                      </option>
                    ),
                  )}
                </select>
              </label>

              {/* Status */}

              <label className="text-sm font-semibold text-slate-700">
                Availability Status *

                <select
                  required
                  value={form.status}
                  onChange={(event) =>
                    updateField(
                      "status",
                      event.target
                        .value as ContractorStatus,
                    )
                  }
                  className={inputClass}
                >
                  {CONTRACTOR_STATUSES.map(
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

              {/* Phone */}

              <label className="text-sm font-semibold text-slate-700">
                Phone Number *

                <input
                  required
                  type="tel"
                  maxLength={30}
                  value={form.phone}
                  onChange={(event) =>
                    updateField(
                      "phone",
                      event.target.value,
                    )
                  }
                  placeholder="0771234567"
                  className={inputClass}
                />
              </label>

              {/* Email */}

              <label className="text-sm font-semibold text-slate-700">
                Email Address *

                <input
                  required
                  type="email"
                  maxLength={254}
                  value={form.email}
                  onChange={(event) =>
                    updateField(
                      "email",
                      event.target.value,
                    )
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
                  maxLength={500}
                  value={form.address}
                  onChange={(event) =>
                    updateField(
                      "address",
                      event.target.value,
                    )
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
                  min={0}
                  step={1}
                  max={Number.MAX_SAFE_INTEGER}
                  value={
                    Number.isNaN(form.experience)
                      ? ""
                      : form.experience
                  }
                  onChange={(event) =>
                    updateField(
                      "experience",
                      event.target.valueAsNumber,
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
                  min={0}
                  step={1}
                  max={Number.MAX_SAFE_INTEGER}
                  value={
                    Number.isNaN(form.completedJobs)
                      ? ""
                      : form.completedJobs
                  }
                  onChange={(event) =>
                    updateField(
                      "completedJobs",
                      event.target.valueAsNumber,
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
                  min={0}
                  max={5}
                  step="any"
                  value={
                    Number.isNaN(form.rating)
                      ? ""
                      : form.rating
                  }
                  onChange={(event) =>
                    updateField(
                      "rating",
                      event.target.valueAsNumber,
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
                  maxLength={2000}
                  value={form.notes}
                  onChange={(event) =>
                    updateField(
                      "notes",
                      event.target.value,
                    )
                  }
                  placeholder="Enter additional information..."
                  className={
                    inputClass + " resize-y"
                  }
                />

                <span className="mt-1 block text-right text-xs font-normal text-slate-400">
                  {form.notes.length} / 2000
                </span>
              </label>
            </div>
          </fieldset>

          {/* Footer Actions */}

          <div className="mt-6 flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={handleClose}
              disabled={busy}
              className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={busy}
              className="flex items-center justify-center gap-2 rounded-xl bg-[#123B32] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#1D6B55] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {busy ? (
                <Loader2
                  size={17}
                  className="animate-spin"
                />
              ) : (
                <Save size={17} />
              )}

              {busy
                ? "Saving..."
                : contractor
                  ? "Save Changes"
                  : "Register Contractor"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
