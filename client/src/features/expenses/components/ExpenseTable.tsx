import {
  Eye,
  Pencil,
  Trash2,
} from "lucide-react";

import {
  formatCurrency,
  paymentStatusStyles,
} from "../types/expense.types";

import type { ExpenseApiRecord } from "../types/expense.types";

interface ExpenseTableProps {
  expenses: ExpenseApiRecord[];
  canEdit: boolean;
  canDelete: boolean;
  onView: (expense: ExpenseApiRecord) => void;
  onEdit: (expense: ExpenseApiRecord) => void;
  onDelete: (expense: ExpenseApiRecord) => void;
}

export default function ExpenseTable({
  expenses,
  canEdit,
  canDelete,
  onView,
  onEdit,
  onDelete,
}: ExpenseTableProps) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

      <div className="overflow-x-auto">

        <table className="w-full min-w-275 text-left text-sm">

          <thead className="border-b border-slate-200 bg-[#F3F8F5] text-xs font-semibold text-slate-600">
            <tr>
              <th className="px-5 py-4">Expense</th>
              <th className="px-5 py-4">Property</th>
              <th className="px-5 py-4">Category</th>
              <th className="px-5 py-4">Date</th>
              <th className="px-5 py-4">Amount</th>
              <th className="px-5 py-4">Payment</th>
              <th className="px-5 py-4">Status</th>
              <th className="px-5 py-4 text-right">
                Actions
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">

            {expenses.map((expense) => (
              <tr
                key={expense.id}
                className="transition hover:bg-slate-50"
              >

                <td className="px-5 py-4">
                  <p className="font-semibold text-[#123B32]">
                    {expense.title}
                  </p>

                  <p className="mt-1 text-xs text-slate-400">
                    {expense.id}
                  </p>
                </td>

                <td className="px-5 py-4 text-slate-600">
                  {expense.property}
                </td>

                <td className="px-5 py-4 text-slate-600">
                  {expense.category}
                </td>

                <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                  {expense.expenseDate}
                </td>

                <td className="whitespace-nowrap px-5 py-4 font-bold text-[#123B32]">
                  {formatCurrency(expense.amount)}
                </td>

                <td className="px-5 py-4 text-slate-600">
                  {expense.paymentMethod}
                </td>

                <td className="px-5 py-4">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      paymentStatusStyles[expense.paymentStatus]
                    }`}
                  >
                    {expense.paymentStatus}
                  </span>
                </td>

                <td className="px-5 py-4">

                  <div className="flex items-center justify-end gap-2">

                    <button
                      type="button"
                      onClick={() => onView(expense)}
                      aria-label="View expense"
                      title="View expense"
                      className="rounded-lg p-2 text-[#1D6B55] hover:bg-[#E9F4EF]"
                    >
                      <Eye size={17} />
                    </button>

                    {canEdit && (
                    <button
                      type="button"
                      onClick={() => onEdit(expense)}
                      aria-label="Edit expense"
                      title="Edit expense"
                      className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"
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
                      className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                    >
                      <Trash2 size={17} />
                    </button>
                    )}

                  </div>

                </td>

              </tr>
            ))}

          </tbody>
        </table>

      </div>
    </div>
  );
}
