import {
  Wallet,
  Building2,
  Users,
  CalendarDays,
  CreditCard,
  Receipt,
  Eye,
  Pencil,
  Trash2,
} from "lucide-react";

import {
  formatCurrency,
  paymentStatusStyles,
} from "../types/expense.types";

import type { ExpenseApiRecord } from "../types/expense.types";

interface ExpenseCardProps {
  expense: ExpenseApiRecord;
  canEdit: boolean;
  canDelete: boolean;
  onView: (expense: ExpenseApiRecord) => void;
  onEdit: (expense: ExpenseApiRecord) => void;
  onDelete: (expense: ExpenseApiRecord) => void;
}

export default function ExpenseCard({
  expense,
  canEdit,
  canDelete,
  onView,
  onEdit,
  onDelete,
}: ExpenseCardProps) {
  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md">

      {/* Card Cover */}
      <div className="flex h-36 items-center justify-center bg-[#E9F4EF]">
        <Wallet size={42} className="text-[#1D6B55]" />
      </div>

      <div className="space-y-5 p-5">

        {/* Header */}
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-slate-400">
            {expense.id}
          </span>

          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${
              paymentStatusStyles[expense.paymentStatus]
            }`}
          >
            {expense.paymentStatus}
          </span>
        </div>

        {/* Expense Information */}
        <div>
          <h3 className="text-lg font-bold text-[#123B32]">
            {expense.title}
          </h3>

          <p className="mt-2 flex items-center gap-2 text-sm text-slate-500">
            <Building2 size={15} className="shrink-0" />
            {expense.property}
          </p>

          <p className="mt-2 flex items-center gap-2 text-sm text-slate-500">
            <Users size={15} className="shrink-0" />
            {expense.contractor || "Not assigned"}
          </p>
        </div>

        {/* Category and Payment */}
        <div className="grid grid-cols-2 gap-3">

          <div className="rounded-xl bg-slate-50 p-3">
            <p className="text-xs text-slate-400">
              Category
            </p>

            <p className="mt-1 text-sm font-semibold text-slate-700">
              {expense.category}
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 p-3">
            <p className="flex items-center gap-1 text-xs text-slate-400">
              <CreditCard size={13} />
              Payment
            </p>

            <p className="mt-1 text-sm font-semibold text-slate-700">
              {expense.paymentMethod}
            </p>
          </div>

        </div>

        {/* Dates */}
        <div className="grid grid-cols-2 gap-3">

          <div>
            <p className="flex items-center gap-1 text-xs text-slate-400">
              <CalendarDays size={13} />
              Expense Date
            </p>

            <p className="mt-1 text-sm text-slate-700">
              {expense.expenseDate}
            </p>
          </div>

          <div>
            <p className="flex items-center gap-1 text-xs text-slate-400">
              <CalendarDays size={13} />
              Due Date
            </p>

            <p className="mt-1 text-sm text-slate-700">
              {expense.dueDate || "Not specified"}
            </p>
          </div>

        </div>

        <p className="flex items-center gap-2 text-xs text-slate-500">
          <Receipt size={15} />
          {expense.invoiceNumber || "No invoice reference"}
        </p>

        {/* Amount */}
        <div className="rounded-xl bg-[#F3F8F5] p-4">
          <p className="text-xs text-slate-500">
            Expense Amount
          </p>

          <p className="mt-1 text-xl font-bold text-[#123B32]">
            {formatCurrency(expense.amount)}
          </p>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between border-t border-slate-100 pt-4">

          <button
            type="button"
            onClick={() => onView(expense)}
            className="flex items-center gap-2 text-sm font-semibold text-[#1D6B55] hover:underline"
          >
            <Eye size={16} />
            View Details
          </button>

          <div className="flex items-center gap-2">

            {canEdit && (
            <button
              type="button"
              onClick={() => onEdit(expense)}
              aria-label="Edit expense"
              title="Edit expense"
              className="rounded-lg p-2 text-blue-600 transition hover:bg-blue-50"
            >
              <Pencil size={17} />
            </button>
            )}

            {canDelete && expense.paymentStatus !== "Paid" && (
            <button
              type="button"
              onClick={() => onDelete(expense)}
              aria-label="Delete expense"
              title="Delete expense"
              className="rounded-lg p-2 text-red-500 transition hover:bg-red-50"
            >
              <Trash2 size={17} />
            </button>
            )}

          </div>
        </div>

      </div>
    </article>
  );
}
