import { useRef, useState } from "react";
import type { FormEvent } from "react";

import {
  X,
  Save,
  FileText,
  AlertCircle,
} from "lucide-react";

import { useProperties } from "../../properties/hooks/useProperties";
import { useMaintenance } from "../../maintenance/hooks/useMaintenance";
import { useContractors } from "../../contractors/hooks/useContractors";

import type {
  Quotation,
  QuotationFormData,
  QuotationStatus,
} from "../types/quotation.types";

interface QuotationFormProps {
  quotation: Quotation | null;
  onSave: (data: QuotationFormData) => Promise<boolean>;
  saving?: boolean;
  error?: string | null;
  onClose: () => void;
}

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-[#1D6B55] focus:ring-2 focus:ring-[#1D6B55]/10";

const labelClass =
  "mb-2 block text-sm font-semibold text-slate-700";

function getToday() {
  const date = new Date();

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export default function QuotationForm({
  quotation,
  onSave,
  onClose,
  saving = false,
  error: apiError,
}: QuotationFormProps) {
  const { properties, loading: pl, error: pe, fetchProperties } = useProperties();
  const { requests, loading: ml, queryError: me, fetchMaintenance } = useMaintenance();
  const { contractors, loading: cl, queryError: ce, fetchContractors } = useContractors();
  const loading = pl || ml || cl;
  const referenceError = pe || me || ce;
  const lock = useRef(false);
  const [formData, setFormData] =
    useState<QuotationFormData>(() => ({
      title: quotation?.title ?? "",
      propertyId: quotation?.propertyId ?? "",
      maintenanceRequestId:
        quotation?.maintenanceRequestId ?? "",
      contractorId: quotation?.contractorId ?? "",
      amount: quotation?.amount ?? 0,
      quotationDate: quotation?.quotationDate ?? getToday(),
      validUntil: quotation?.validUntil ?? "",
      status: quotation?.status ?? "Pending",
      description: quotation?.description ?? "",
      notes: quotation?.notes ?? "",
    }));

  const [error, setError] = useState("");

  const availableRequests = requests.filter(
    (request) => request.propertyId === formData.propertyId,
  );

  function updateField<K extends keyof QuotationFormData>(
    field: K,
    value: QuotationFormData[K],
  ) {
    setFormData((previous) => ({
      ...previous,
      [field]: value,
    }));

    setError("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (lock.current || saving || loading || referenceError) return;

    if (
      !formData.title.trim() ||
      !formData.propertyId ||
      !formData.maintenanceRequestId ||
      !formData.contractorId ||
      !formData.quotationDate ||
      !formData.validUntil ||
      !formData.description.trim()
    ) {
      setError("Please complete all required fields.");
      return;
    }

    if (
      !Number.isFinite(formData.amount) ||
      formData.amount <= 0
    ) {
      setError("Please enter a valid quotation amount.");
      return;
    }

    if (formData.validUntil < formData.quotationDate) {
      setError(
        "Validity date cannot be before the quotation date.",
      );
      return;
    }

    if (!properties.some(p => p.id === formData.propertyId) || !availableRequests.some(r => r.id === formData.maintenanceRequestId) || !contractors.some(c => c.id === formData.contractorId)) {
      setError("Please select valid related records."); return;
    }
    lock.current = true;
    try { await onSave({
      ...formData,
      title: formData.title.trim(),
      description: formData.description.trim(),
      notes: formData.notes.trim(),
    }); } finally { lock.current = false; }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-3 backdrop-blur-sm sm:p-6">

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="quotation-form-title"
        className="max-h-[90dvh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
      >

        {/* Form Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-slate-100 bg-white p-5 sm:p-6">

          <div className="flex items-center gap-3">

            <div className="rounded-xl bg-[#E9F4EF] p-3 text-[#1D6B55]">
              <FileText size={23} />
            </div>

            <div>
              <h2
                id="quotation-form-title"
                className="text-lg font-bold text-[#123B32] sm:text-xl"
              >
                {quotation
                  ? "Edit Quotation"
                  : "Add Quotation"}
              </h2>

              <p className="mt-1 text-xs text-slate-400">
                {quotation
                  ? "Update quotation information"
                  : "Register a new contractor quotation"}
              </p>
            </div>

          </div>

          <button
            type="button"
            onClick={onClose}
                disabled={saving}
            aria-label="Close form"
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
          >
            <X size={22} />
          </button>

        </div>

        <form onSubmit={handleSubmit}>

          <div className="space-y-5 p-5 sm:p-6">

            {(error || apiError || referenceError) && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-600"
              >
                <AlertCircle size={18} className="shrink-0" />
                {error || apiError || referenceError}
              </div>
            )}

            {loading && <p role="status">Loading reference data...</p>}
            {referenceError && <button type="button" onClick={() => { void Promise.all([fetchProperties(), fetchMaintenance(), fetchContractors()]); }}>Retry loading data</button>}
            <fieldset disabled={saving || loading || Boolean(referenceError)} className="space-y-5">
            {/* Quotation Title */}
            <div>
              <label htmlFor="quotation-title" className={labelClass}>
                Quotation Title *
              </label>

              <input
                id="quotation-title"
                type="text"
                required
                maxLength={150}
                value={formData.title}
                onChange={(event) =>
                  updateField("title", event.target.value)
                }
                placeholder="Enter quotation title"
                className={inputClass}
              />
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

              {/* Property */}
              <div>
                <label htmlFor="quotation-property" className={labelClass}>
                  Property *
                </label>

                <select
                  id="quotation-property"
                  required
                  value={formData.propertyId}
                  onChange={(event) => {
                    setFormData((previous) => ({
                      ...previous,
                      propertyId: event.target.value,
                      maintenanceRequestId: "",
                    }));

                    setError("");
                  }}
                  className={inputClass}
                >
                  <option value="">Select property</option>

                  {properties.map((property) => (
                    <option key={property.id} value={property.id}>
                      {property.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Maintenance Request */}
              <div>
                <label htmlFor="quotation-request" className={labelClass}>
                  Maintenance Request *
                </label>

                <select
                  id="quotation-request"
                  required
                  disabled={!formData.propertyId}
                  value={formData.maintenanceRequestId}
                  onChange={(event) =>
                    updateField(
                      "maintenanceRequestId",
                      event.target.value,
                    )
                  }
                  className={`${inputClass} disabled:cursor-not-allowed disabled:bg-slate-50`}
                >
                  <option value="">
                    Select maintenance request
                  </option>

                  {availableRequests.map((request) => (
                    <option
                      key={request.id}
                      value={request.id}
                    >
                      {request.title}
                    </option>
                  ))}
                </select>
              </div>

              {/* Contractor */}
              <div>
                <label htmlFor="quotation-contractor" className={labelClass}>
                  Contractor *
                </label>

                <select
                  id="quotation-contractor"
                  required
                  value={formData.contractorId}
                  onChange={(event) =>
                    updateField("contractorId", event.target.value)
                  }
                  className={inputClass}
                >
                  <option value="">Select contractor</option>

                  {contractors.map((contractor) => (
                    <option key={contractor.id} value={contractor.id}>
                      {contractor.name} — {contractor.company}
                    </option>
                  ))}
                </select>
              </div>

              {/* Amount */}
              <div>
                <label htmlFor="quotation-amount" className={labelClass}>
                  Quotation Amount (LKR) *
                </label>

                <input
                  id="quotation-amount"
                  type="number"
                  required
                  min="0.01"
                  step="0.01"
                  value={formData.amount || ""}
                  onChange={(event) =>
                    updateField("amount", Number(event.target.value))
                  }
                  placeholder="0.00"
                  className={inputClass}
                />
              </div>

              {/* Quotation Date */}
              <div>
                <label htmlFor="quotation-date" className={labelClass}>
                  Quotation Date *
                </label>

                <input
                  id="quotation-date"
                  type="date"
                  required
                  value={formData.quotationDate}
                  onChange={(event) =>
                    updateField("quotationDate", event.target.value)
                  }
                  className={inputClass}
                />
              </div>

              {/* Valid Until */}
              <div>
                <label htmlFor="quotation-validity" className={labelClass}>
                  Valid Until *
                </label>

                <input
                  id="quotation-validity"
                  type="date"
                  required
                  min={formData.quotationDate}
                  value={formData.validUntil}
                  onChange={(event) =>
                    updateField("validUntil", event.target.value)
                  }
                  className={inputClass}
                />
              </div>

            </div>

            {/* Status */}
            <div>
              <label htmlFor="quotation-status" className={labelClass}>
                Status *
              </label>

              <select
                id="quotation-status"
                value={formData.status}
                onChange={(event) =>
                  updateField(
                    "status",
                    event.target.value as QuotationStatus,
                  )
                }
                className={inputClass}
              >
                <option value="Pending">Pending</option>
                <option value="Approved">Approved</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>

            {/* Description */}
            <div>
              <label htmlFor="quotation-description" className={labelClass}>
                Description *
              </label>

              <textarea
                id="quotation-description"
                required
                rows={4}
                  maxLength={3000}
                value={formData.description}
                onChange={(event) =>
                  updateField("description", event.target.value)
                }
                placeholder="Enter quotation description..."
                className={`${inputClass} resize-y`}
              />
            </div>

            {/* Notes */}
            <div>
              <label htmlFor="quotation-notes" className={labelClass}>
                Additional Notes
              </label>

              <textarea
                id="quotation-notes"
                rows={3}
                  maxLength={2000}
                value={formData.notes}
                onChange={(event) =>
                  updateField("notes", event.target.value)
                }
                placeholder="Enter additional notes..."
                className={`${inputClass} resize-y`}
              />
            </div>

            </fieldset>
          </div>

          {/* Form Footer */}
          <div className="sticky bottom-0 flex flex-col-reverse gap-3 border-t border-slate-100 bg-white p-5 sm:flex-row sm:justify-end sm:p-6">

            <button
              type="button"
              onClick={onClose}
                disabled={saving}
              className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving || loading || Boolean(referenceError) || !availableRequests.length || !contractors.length}
              className="flex items-center justify-center gap-2 rounded-xl bg-[#123B32] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#1D6B55]"
            >
              <Save size={18} />

              {quotation
                ? "Save Changes"
                : "Add Quotation"}
            </button>

          </div>

        </form>
      </div>
    </div>
  );
}
