import { useState } from "react";
import type { FormEvent } from "react";

import {
  X,
  Save,
  Wallet,
  AlertCircle,
} from "lucide-react";

import {
  expenseCategories,
  paymentMethods,
} from "../types/expense.types";

import type {
  ExpenseApiRecord,
  CreateExpenseInput,
  StoredPaymentStatus,
} from "../types/expense.types";

import type { Property } from "../../properties/types/property.types";
import type { Contractor } from "../../contractors/types/contractor.types";
import type { WorkOrder } from "../../work-orders/types/workOrder.types";

interface ExpenseFormProps {
  expense: ExpenseApiRecord | null;
  properties: Property[];
  contractors: Contractor[];
  workOrders: WorkOrder[];
  optionsLoading: boolean;
  optionsError: string | null;
  saving: boolean;
  serverError: string | null;
  onSave: (data: CreateExpenseInput) => Promise<void>;
  onClose: () => void;
}

function getToday() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Colombo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const part = (type: string) =>
    parts.find((item) => item.type === type)?.value ?? "";
  return [part("year"), part("month"), part("day")].join("-");
}

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-[#1D6B55] focus:ring-2 focus:ring-[#1D6B55]/10";

const labelClass =
  "mb-2 block text-sm font-semibold text-slate-700";

export default function ExpenseForm({
  expense,
  properties,
  contractors,
  workOrders,
  optionsLoading,
  optionsError,
  saving,
  serverError,
  onSave,
  onClose,
}: ExpenseFormProps) {
  const [formData, setFormData] =
    useState<CreateExpenseInput>(() => ({
      title: expense?.title ?? "",
      propertyId: expense?.propertyId ?? "",
      contractorId: expense?.contractorId ?? null,
      workOrderId: expense?.workOrderId ?? null,
      category: expense?.category ?? "Maintenance",
      amount: expense?.amount ?? 0,
      expenseDate: expense?.expenseDate ?? getToday(),
      dueDate: expense?.dueDate ?? null,
      paymentStatus: expense?.paymentStatus === "Paid" ? "Paid" : "Pending",
      paymentMethod: expense?.paymentMethod ?? "Not Paid",
      invoiceNumber: expense?.invoiceNumber ?? "",
      description: expense?.description ?? "",
    }));

  const [error, setError] = useState("");

  const availableWorkOrders = workOrders.filter(
    (order) => order.propertyId === formData.propertyId,
  );

  const selectedWorkOrder = availableWorkOrders.find(
    (order) => order.id === formData.workOrderId,
  );

  const availableContractors = contractors.filter(
    (contractor) =>
      !selectedWorkOrder?.contractorId ||
      contractor.id === selectedWorkOrder.contractorId,
  );

  const paymentOptions: StoredPaymentStatus[] =
    expense?.paymentStatus === "Paid"
      ? ["Paid"]
      : ["Pending", "Paid"];

  function updateField<K extends keyof CreateExpenseInput>(
    field: K,
    value: CreateExpenseInput[K],
  ) {
    setFormData((previous) => ({
      ...previous,
      [field]: value,
    }));

    setError("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (saving || optionsLoading || optionsError) return;

    if (!formData.title.trim()) {
      setError("Please enter an expense title.");
      return;
    }

    if (!properties.some((property) => property.id === formData.propertyId)) {
      setError("Please select a property.");
      return;
    }

    if (formData.workOrderId && !selectedWorkOrder) {
      setError("Please select a work order belonging to the selected property.");
      return;
    }

    if (formData.contractorId &&
        !availableContractors.some((item) => item.id === formData.contractorId)) {
      setError("Please select a valid contractor for the selected work order.");
      return;
    }

    if (
      !Number.isFinite(formData.amount) ||
      formData.amount < 0.01 ||
      !Number.isSafeInteger(Math.round(formData.amount * 100)) ||
      Number(formData.amount.toFixed(2)) !== formData.amount
    ) {
      setError("Please enter a valid expense amount.");
      return;
    }

    if (!formData.expenseDate) {
      setError("Please select an expense date.");
      return;
    }

    if (
      formData.dueDate &&
      formData.dueDate < formData.expenseDate
    ) {
      setError("Due date cannot be before the expense date.");
      return;
    }

    if (
      formData.paymentStatus === "Paid" &&
      formData.paymentMethod === "Not Paid"
    ) {
      setError("Please select a valid payment method.");
      return;
    }

    await onSave({
      ...formData,
      title: formData.title.trim(),
      invoiceNumber: formData.invoiceNumber.trim(),
      description: formData.description.trim(),
      paymentMethod:
        formData.paymentStatus === "Paid"
          ? formData.paymentMethod
          : "Not Paid",
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="expense-form-title"
        className="flex max-h-[90dvh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
      >

        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-slate-200 px-6 py-5">

          <div className="flex items-center gap-3">

            <div className="rounded-xl bg-[#E9F4EF] p-3 text-[#1D6B55]">
              <Wallet size={22} />
            </div>

            <div>
              <h2
                id="expense-form-title"
                className="text-xl font-bold text-[#123B32]"
              >
                {expense ? "Edit Expense" : "Add Expense"}
              </h2>

              <p className="mt-1 text-xs text-slate-400">
                Enter expense and payment information.
              </p>
            </div>

          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            aria-label="Close form"
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
          >
            <X size={22} />
          </button>

        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="flex min-h-0 flex-1 flex-col"
        >

          <div className="min-h-0 flex-1 overflow-y-auto">
          <fieldset disabled={saving || optionsLoading || !!optionsError} className="min-w-0 space-y-5 border-0 p-6">

            {optionsLoading && <p role="status" className="text-sm text-slate-500">Loading properties, contractors and work orders...</p>}
            {(error || serverError || optionsError) && (
              <div
                role="alert"
                className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600"
              >
                <AlertCircle size={18} className="shrink-0" />
                {error || serverError || optionsError}
              </div>
            )}

            {/* Expense Title */}
            <label className="block">
              <span className={labelClass}>
                Expense Title *
              </span>

              <input
                type="text"
                required
                maxLength={150}
                value={formData.title}
                onChange={(event) =>
                  updateField("title", event.target.value)
                }
                placeholder="Enter expense title"
                className={inputClass}
              />
            </label>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

              {/* Property */}
              <label className="block">
                <span className={labelClass}>
                  Property *
                </span>

                <select
                  required
                  value={formData.propertyId}
                  onChange={(event) => {
                    setFormData((previous) => ({
                      ...previous,
                      propertyId: event.target.value,
                      workOrderId: null,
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
              </label>

              {/* Contractor */}
              <label className="block">
                <span className={labelClass}>
                  Contractor
                </span>

                <select
                  value={formData.contractorId ?? ""}
                  onChange={(event) =>
                    updateField("contractorId", event.target.value || null)
                  }
                  className={inputClass}
                >
                  <option value="">Not assigned</option>

                  {availableContractors.map((contractor) => (
                    <option key={contractor.id} value={contractor.id}>
                      {contractor.name}
                    </option>
                  ))}
                </select>
              </label>

              {/* Work Order */}
              <label className="block">
                <span className={labelClass}>
                  Work Order Reference
                </span>

                <select
                  disabled={!formData.propertyId}
                  value={formData.workOrderId ?? ""}
                  onChange={(event) => {
                    const order = availableWorkOrders.find(
                      (item) => item.id === event.target.value,
                    );
                    setFormData((previous) => ({
                      ...previous,
                      workOrderId: order?.id ?? null,
                      contractorId: order?.contractorId ?? previous.contractorId,
                    }));
                    setError("");
                  }}
                  className={inputClass}
                >
                  <option value="">No work order</option>

                  {availableWorkOrders.map((workOrder) => (
                    <option key={workOrder.id} value={workOrder.id}>
                      {workOrder.title}
                    </option>
                  ))}
                </select>
              </label>

              {/* Category */}
              <label className="block">
                <span className={labelClass}>
                  Expense Category *
                </span>

                <select
                  value={formData.category}
                  onChange={(event) =>
                    updateField(
                      "category",
                      event.target.value as CreateExpenseInput["category"],
                    )
                  }
                  className={inputClass}
                >
                  {expenseCategories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </label>

              {/* Amount */}
              <label className="block">
                <span className={labelClass}>
                  Amount (Rs.) *
                </span>

                <input
                  type="number"
                  required
                  min="0.01"
                  step="0.01"
                  value={formData.amount || ""}
                  onChange={(event) =>
                    updateField(
                      "amount",
                      Number(event.target.value),
                    )
                  }
                  placeholder="0.00"
                  className={inputClass}
                />
              </label>

              {/* Invoice */}
              <label className="block">
                <span className={labelClass}>
                  Invoice / Receipt Number
                </span>

                <input
                  type="text"
                  maxLength={100}
                  value={formData.invoiceNumber}
                  onChange={(event) =>
                    updateField(
                      "invoiceNumber",
                      event.target.value,
                    )
                  }
                  placeholder="INV-001"
                  className={inputClass}
                />
              </label>

              {/* Expense Date */}
              <label className="block">
                <span className={labelClass}>
                  Expense Date *
                </span>

                <input
                  type="date"
                  required
                  value={formData.expenseDate}
                  onChange={(event) =>
                    updateField(
                      "expenseDate",
                      event.target.value,
                    )
                  }
                  className={inputClass}
                />
              </label>

              {/* Due Date */}
              <label className="block">
                <span className={labelClass}>
                  Payment Due Date
                </span>

                <input
                  type="date"
                  min={formData.expenseDate}
                  value={formData.dueDate ?? ""}
                  onChange={(event) =>
                    updateField("dueDate", event.target.value || null)
                  }
                  className={inputClass}
                />
              </label>

              {/* Payment Status */}
              <label className="block">
                <span className={labelClass}>
                  Payment Status
                </span>

                <select
                  disabled={expense?.paymentStatus === "Paid"}
                  value={formData.paymentStatus}
                  onChange={(event) => {
                    const status =
                      event.target.value as CreateExpenseInput["paymentStatus"];

                    setFormData((previous) => ({
                      ...previous,
                      paymentStatus: status,
                      paymentMethod:
                        status === "Paid"
                          ? previous.paymentMethod
                          : "Not Paid",
                    }));

                    setError("");
                  }}
                  className={inputClass}
                >
                  {paymentOptions.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </label>

              {/* Payment Method */}
              <label className="block">
                <span className={labelClass}>
                  Payment Method
                </span>

                <select
                  disabled={formData.paymentStatus !== "Paid"}
                  value={formData.paymentMethod}
                  onChange={(event) =>
                    updateField(
                      "paymentMethod",
                      event.target.value as CreateExpenseInput["paymentMethod"],
                    )
                  }
                  className={`${inputClass} disabled:bg-slate-100 disabled:text-slate-400`}
                >
                  {formData.paymentStatus === "Paid" && (
                    <option value="Not Paid" disabled>Select payment method</option>
                  )}
                  {paymentMethods
                    .filter(
                      (method) =>
                        formData.paymentStatus !== "Paid" ||
                        method !== "Not Paid",
                    )
                    .map((method) => (
                      <option key={method} value={method}>
                        {method}
                      </option>
                    ))}
                </select>
              </label>

            </div>

            {/* Description */}
            <label className="block">
              <span className={labelClass}>
                Description / Notes
              </span>

              <textarea
                rows={4}
                maxLength={3000}
                value={formData.description}
                onChange={(event) =>
                  updateField(
                    "description",
                    event.target.value,
                  )
                }
                placeholder="Enter additional expense details..."
                className={`${inputClass} resize-y`}
              />
            </label>

          </fieldset>
          </div>

          {/* Footer */}
          <div className="flex shrink-0 flex-wrap justify-end gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4">

            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving || optionsLoading || !!optionsError}
              className="flex items-center gap-2 rounded-xl bg-[#123B32] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#1D6B55]"
            >
              <Save size={17} />

              {saving ? "Saving..." : expense ? "Update Expense" : "Save Expense"}
            </button>

          </div>

        </form>

      </div>
    </div>
  );
}
