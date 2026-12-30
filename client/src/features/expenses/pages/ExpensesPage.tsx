import { useEffect, useState } from "react";

import {
  Wallet,
  Plus,
  Search,
  LayoutGrid,
  List,
  CheckCircle2,
  Clock,
  AlertCircle,
  CalendarDays,
  Receipt,
  X,
  Trash2,
  Pencil,
  CreditCard,
} from "lucide-react";

import ExpenseCard from "../components/ExpenseCard";
import ExpenseTable from "../components/ExpenseTable";
import ExpenseForm from "../components/ExpenseForm";

import { useExpenses } from "../hooks/useExpenses";
import { useProperties } from "../../properties/hooks/useProperties";
import { useContractors } from "../../contractors/hooks/useContractors";
import { useWorkOrders } from "../../work-orders/hooks/useWorkOrders";
import { useAuth } from "../../auth/hooks/useAuth";

import {
  expenseCategories,
  paymentStatuses,
  formatCurrency,
  paymentStatusStyles,
} from "../types/expense.types";

import type {
  ExpenseApiRecord,
  CreateExpenseInput,
} from "../types/expense.types";

const filterClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600 outline-none transition focus:border-[#1D6B55] focus:ring-2 focus:ring-[#1D6B55]/10";

export default function ExpensesPage() {
  const { user } = useAuth();
  const role = user?.role.toLowerCase();
  const canEdit = role === "admin" || role === "manager";
  const canDelete = role === "admin";

  const {
    expenses, loading, fetching, saving, queryError, mutationError,
    clearError, fetchExpenses, addExpense, editExpense, removeExpense,
  } = useExpenses();
  const propertyQuery = useProperties();
  const contractorQuery = useContractors();
  const workOrderQuery = useWorkOrders();
  const { properties } = propertyQuery;
  const { contractors } = contractorQuery;
  const { workOrders } = workOrderQuery;
  const optionsLoading = propertyQuery.loading || contractorQuery.loading || workOrderQuery.loading;
  const optionsError = propertyQuery.error || contractorQuery.error || workOrderQuery.error;

  const [search, setSearch] = useState("");
  const [propertyFilter, setPropertyFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [contractorFilter, setContractorFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const [viewMode, setViewMode] =
    useState<"grid" | "table">("grid");

  const [isFormOpen, setIsFormOpen] = useState(false);

  const [editingExpense, setEditingExpense] =
    useState<ExpenseApiRecord | null>(null);

  const [selectedExpense, setSelectedExpense] =
    useState<ExpenseApiRecord | null>(null);

  const [deletingExpense, setDeletingExpense] =
    useState<ExpenseApiRecord | null>(null);

  const [notification, setNotification] = useState("");

  /* Notification Timer */
  useEffect(() => {
    if (!notification) return;

    const timer = window.setTimeout(() => {
      setNotification("");
    }, 3500);

    return () => window.clearTimeout(timer);
  }, [notification]);

  /* Escape Key */
  useEffect(() => {
    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape" && !saving) {
        setIsFormOpen(false);
        setEditingExpense(null);
        setSelectedExpense(null);
        setDeletingExpense(null);
      }
    }

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, [saving]);

  function handleAdd() {
    if (!canEdit || saving) return;
    clearError();
    setEditingExpense(null);
    setSelectedExpense(null);
    setIsFormOpen(true);
  }

  function handleEdit(expense: ExpenseApiRecord) {
    if (!canEdit || saving) return;
    clearError();
    setSelectedExpense(null);
    setEditingExpense(expense);
    setIsFormOpen(true);
  }

  function handleCloseForm() {
    if (saving) return;
    clearError();
    setIsFormOpen(false);
    setEditingExpense(null);
  }

  async function handleSave(data: CreateExpenseInput) {
    if (!canEdit || saving) return;

    const success = editingExpense
      ? await editExpense(editingExpense.id, data)
      : await addExpense(data);

    if (!success) return;
    setNotification(editingExpense ? "Expense updated successfully." : "Expense added successfully.");
    setIsFormOpen(false);
    setEditingExpense(null);
  }

  function handleRequestDelete(expense: ExpenseApiRecord) {
    if (!canDelete || saving || expense.paymentStatus === "Paid") return;
    clearError();
    setDeletingExpense(expense);
  }

  async function handleDelete() {
    if (!canDelete || !deletingExpense || saving || deletingExpense.paymentStatus === "Paid") return;
    if (!(await removeExpense(deletingExpense.id))) return;
    setDeletingExpense(null);
    setSelectedExpense(null);
    setNotification("Expense deleted successfully.");
  }

  /* Reset Filters */
  function clearFilters() {
    setSearch("");
    setPropertyFilter("All");
    setCategoryFilter("All");
    setContractorFilter("All");
    setStatusFilter("All");
  }

  const hasFilters =
    search !== "" ||
    propertyFilter !== "All" ||
    categoryFilter !== "All" ||
    contractorFilter !== "All" ||
    statusFilter !== "All";

  /* Statistics */
  const totalExpenses = expenses.length;

  const paidExpenses = expenses.filter(
    (expense) => expense.paymentStatus === "Paid",
  );

  const pendingExpenses = expenses.filter(
    (expense) => expense.paymentStatus === "Pending",
  );

  const overdueExpenses = expenses.filter(
    (expense) => expense.paymentStatus === "Overdue",
  );

  const totalAmount = expenses.reduce(
    (total, expense) => total + expense.amount,
    0,
  );

  const paidAmount = paidExpenses.reduce(
    (total, expense) => total + expense.amount,
    0,
  );

  const outstandingAmount = expenses
    .filter((expense) => expense.paymentStatus !== "Paid")
    .reduce(
      (total, expense) => total + expense.amount,
      0,
    );

  const today = new Date();

  const currentMonth = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
  ].join("-");

  const monthlyAmount = expenses
    .filter((expense) =>
      expense.expenseDate.startsWith(currentMonth),
    )
    .reduce(
      (total, expense) => total + expense.amount,
      0,
    );

  const stats = [
    {
      title: "Total Expenses",
      value: totalExpenses,
      icon: Receipt,
      color: "bg-[#E9F4EF] text-[#123B32]",
    },
    {
      title: "Paid Expenses",
      value: paidExpenses.length,
      icon: CheckCircle2,
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      title: "Pending Payments",
      value: pendingExpenses.length,
      icon: Clock,
      color: "bg-amber-50 text-amber-600",
    },
    {
      title: "Overdue Payments",
      value: overdueExpenses.length,
      icon: AlertCircle,
      color: "bg-red-50 text-red-600",
    },
  ];

  const financialStats = [
    {
      title: "Total Expense Amount",
      value: totalAmount,
      description: "Combined value of all expenses",
      icon: Wallet,
      color: "bg-[#E9F4EF] text-[#123B32]",
      textColor: "text-[#123B32]",
    },
    {
      title: "Total Paid Amount",
      value: paidAmount,
      description: "Successfully completed payments",
      icon: CheckCircle2,
      color: "bg-emerald-50 text-emerald-600",
      textColor: "text-emerald-600",
    },
    {
      title: "Outstanding Amount",
      value: outstandingAmount,
      description: "Pending and overdue payments",
      icon: CreditCard,
      color: "bg-amber-50 text-amber-600",
      textColor: "text-amber-600",
    },
    {
      title: "Monthly Expenses",
      value: monthlyAmount,
      description: today.toLocaleDateString("en-US", {
        month: "long",
        year: "numeric",
      }),
      icon: CalendarDays,
      color: "bg-blue-50 text-blue-600",
      textColor: "text-[#123B32]",
    },
  ];

  /* Search and Filters */
  const filteredExpenses = expenses.filter((expense) => {
    const searchTerm = search.trim().toLowerCase();

    const matchesSearch = [
      expense.id,
      expense.title,
      expense.property,
      expense.contractor,
      expense.category,
      expense.invoiceNumber,
      expense.workOrder,
    ].some((value) =>
      value.toLowerCase().includes(searchTerm),
    );

    const matchesProperty =
      propertyFilter === "All" ||
      expense.propertyId === propertyFilter;

    const matchesCategory =
      categoryFilter === "All" ||
      expense.category === categoryFilter;

    const matchesContractor =
      contractorFilter === "All" ||
      expense.contractorId === contractorFilter;

    const matchesStatus =
      statusFilter === "All" ||
      expense.paymentStatus === statusFilter;

    return (
      matchesSearch &&
      matchesProperty &&
      matchesCategory &&
      matchesContractor &&
      matchesStatus
    );
  });

  return (
    <div className="space-y-8">

      {/* Notification */}
      {notification && (
        <div
          role="status"
          className="fixed top-20 right-4 left-4 z-70 flex items-center gap-3 rounded-xl border border-emerald-200 bg-white p-4 text-sm font-semibold text-emerald-700 shadow-lg sm:left-auto"
        >
          <CheckCircle2 size={20} className="shrink-0" />

          <span className="flex-1">
            {notification}
          </span>

          <button
            type="button"
            onClick={() => setNotification("")}
            aria-label="Dismiss notification"
          >
            <X size={18} />
          </button>
        </div>
      )}

      {/* API Error */}
      {mutationError && !isFormOpen && (
        <div
          role="alert"
          className="fixed top-20 right-4 left-4 z-70 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600 shadow-lg sm:left-auto"
        >
          <AlertCircle size={20} className="shrink-0" />

          <span className="flex-1">
            {mutationError}
          </span>

          <button
            type="button"
            onClick={clearError}
            aria-label="Dismiss error"
          >
            <X size={18} />
          </button>
        </div>
      )}

      {/* Page Header */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

        <div>
          <p className="mb-2 text-sm font-medium text-[#1D6B55]">
            Property Management
          </p>

          <h1 className="text-2xl font-bold tracking-tight text-[#123B32] md:text-3xl">
            Expenses
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Manage and monitor property expenses and payments.
          </p>
        </div>

        {canEdit && <button
          type="button"
          disabled={saving}
          onClick={handleAdd}
          className="flex items-center justify-center gap-2 rounded-xl bg-[#123B32] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1D6B55]"
        >
          <Plus size={18} />
          Add Expense
        </button>}

      </section>

      {loading && <p role="status" className="rounded-xl bg-white p-5 text-slate-500">Loading expenses...</p>}
      {queryError && (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {queryError} <button type="button" onClick={() => void fetchExpenses()} className="ml-2 font-semibold underline">Retry</button>
        </div>
      )}
      {optionsError && <p role="alert" className="rounded-xl bg-amber-50 p-4 text-sm text-amber-800">Unable to load related selections: {optionsError}</p>}
      {fetching && !loading && <p role="status" className="text-sm text-slate-500">Refreshing expenses...</p>}

      {/* Statistics Cards */}
      <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md"
            >

              <div className="flex items-center justify-between gap-3">

                <div>
                  <p className="text-sm font-medium text-slate-500">
                    {stat.title}
                  </p>

                  <h2 className="mt-3 text-3xl font-bold text-[#123B32]">
                    {loading || queryError ? "—" : stat.value}
                  </h2>
                </div>

                <div className={`rounded-xl p-3 ${stat.color}`}>
                  <Icon size={23} />
                </div>

              </div>

            </div>
          );
        })}

      </section>

      {/* Financial Statistics */}
      <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

        {financialStats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >

              <div className="flex items-start justify-between gap-3">

                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-500">
                    {stat.title}
                  </p>

                  <h2
                    className={`mt-3 text-xl font-bold ${stat.textColor}`}
                  >
                    {loading || queryError ? "—" : formatCurrency(stat.value)}
                  </h2>

                  <p className="mt-2 text-xs text-slate-400">
                    {stat.description}
                  </p>
                </div>

                <div className={`shrink-0 rounded-xl p-3 ${stat.color}`}>
                  <Icon size={22} />
                </div>

              </div>

            </div>
          );
        })}

      </section>

      {/* Search and Filters */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">

          {/* Search */}
          <div className="relative">

            <Search
              size={18}
              className="absolute top-1/2 left-4 -translate-y-1/2 text-slate-400"
            />

            <input
              type="search"
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder="Search expenses..."
              aria-label="Search expenses"
              className={`${filterClass} pl-11`}
            />

          </div>

          {/* Property Filter */}
          <select
            value={propertyFilter}
            onChange={(event) =>
              setPropertyFilter(event.target.value)
            }
            aria-label="Filter by property"
            className={filterClass}
          >
            <option value="All">All Properties</option>

            {properties.map((property) => (
              <option key={property.id} value={property.id}>
                {property.name}
              </option>
            ))}
          </select>

          {/* Contractor Filter */}
          <select
            value={contractorFilter}
            onChange={(event) =>
              setContractorFilter(event.target.value)
            }
            aria-label="Filter by contractor"
            className={filterClass}
          >
            <option value="All">All Contractors</option>

            {contractors.map((contractor) => (
              <option key={contractor.id} value={contractor.id}>
                {contractor.name}
              </option>
            ))}
          </select>

          {/* Category Filter */}
          <select
            value={categoryFilter}
            onChange={(event) =>
              setCategoryFilter(event.target.value)
            }
            aria-label="Filter by category"
            className={filterClass}
          >
            <option value="All">All Categories</option>

            {expenseCategories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(event.target.value)
            }
            aria-label="Filter by payment status"
            className={filterClass}
          >
            <option value="All">All Status</option>

            {paymentStatuses.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>

        </div>

        {hasFilters && (
          <button
            type="button"
            onClick={clearFilters}
            className="mt-4 text-sm font-semibold text-[#1D6B55] hover:underline"
          >
            Clear Filters
          </button>
        )}

      </section>

      {/* Expenses List */}
      <section className="space-y-5">

        <div className="flex items-center justify-between gap-3">

          <div>
            <h2 className="text-lg font-bold text-[#123B32]">
              All Expenses
            </h2>

            <p className="mt-1 text-sm text-slate-400">
              {filteredExpenses.length}{" "}
              {filteredExpenses.length === 1
                ? "expense"
                : "expenses"}{" "}
              found
            </p>
          </div>

          {/* View Toggle */}
          <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-1">

            <button
              type="button"
              onClick={() => setViewMode("grid")}
              aria-label="Grid view"
              aria-pressed={viewMode === "grid"}
              className={`rounded-lg p-2 transition ${
                viewMode === "grid"
                  ? "bg-[#E9F4EF] text-[#123B32]"
                  : "text-slate-400 hover:bg-slate-50"
              }`}
            >
              <LayoutGrid size={19} />
            </button>

            <button
              type="button"
              onClick={() => setViewMode("table")}
              aria-label="Table view"
              aria-pressed={viewMode === "table"}
              className={`rounded-lg p-2 transition ${
                viewMode === "table"
                  ? "bg-[#E9F4EF] text-[#123B32]"
                  : "text-slate-400 hover:bg-slate-50"
              }`}
            >
              <List size={20} />
            </button>

          </div>

        </div>

        {/* Empty State */}
        {loading || queryError ? null : filteredExpenses.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-16 text-center">

            <div className="rounded-2xl bg-[#E9F4EF] p-5 text-[#1D6B55]">
              <Wallet size={36} />
            </div>

            <h3 className="mt-5 text-lg font-bold text-[#123B32]">
              No Expenses Found
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              {hasFilters
                ? "Try changing your search or filters."
                : canEdit ? "Add your first expense to get started." : "No expense records are available."}
            </p>

            {(hasFilters || canEdit) && <button
              type="button"
              onClick={hasFilters ? clearFilters : handleAdd}
              className="mt-5 rounded-xl bg-[#123B32] px-5 py-3 text-sm font-semibold text-white hover:bg-[#1D6B55]"
            >
              {hasFilters ? "Clear Filters" : "Add Expense"}
            </button>}

          </div>
        ) : viewMode === "grid" ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">

            {filteredExpenses.map((expense) => (
              <ExpenseCard
                key={expense.id}
                expense={expense}
                canEdit={canEdit}
                canDelete={canDelete}
                onView={setSelectedExpense}
                onEdit={handleEdit}
                onDelete={handleRequestDelete}
              />
            ))}

          </div>
        ) : (
          <ExpenseTable
            expenses={filteredExpenses}
            canEdit={canEdit}
            canDelete={canDelete}
            onView={setSelectedExpense}
            onEdit={handleEdit}
            onDelete={handleRequestDelete}
          />
        )}

      </section>

      {/* Add / Edit Form */}
      {isFormOpen && canEdit && (
        <ExpenseForm
          key={editingExpense?.id ?? "new"}
          expense={editingExpense}
          properties={properties}
          contractors={contractors}
          workOrders={workOrders}
          optionsLoading={optionsLoading}
          optionsError={optionsError}
          saving={saving}
          serverError={mutationError}
          onSave={handleSave}
          onClose={handleCloseForm}
        />
      )}

      {/* View Expense Details */}
      {selectedExpense && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">

          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="expense-details-title"
            className="flex max-h-[90dvh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
          >

            {/* Details Header */}
            <div className="flex items-center justify-between border-b border-slate-200 p-6">

              <div className="flex items-center gap-3">

                <div className="rounded-xl bg-[#E9F4EF] p-3 text-[#1D6B55]">
                  <Wallet size={24} />
                </div>

                <div>
                  <h2
                    id="expense-details-title"
                    className="text-xl font-bold text-[#123B32]"
                  >
                    Expense Details
                  </h2>

                  <p className="mt-1 text-xs text-slate-400">
                    {selectedExpense.id}
                  </p>
                </div>

              </div>

              <button
                type="button"
                onClick={() => setSelectedExpense(null)}
                aria-label="Close expense details"
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={22} />
              </button>

            </div>

            {/* Details Content */}
            <div className="space-y-6 overflow-y-auto p-6">

              <div className="flex flex-wrap items-center justify-between gap-3">

                <h3 className="text-xl font-bold text-[#123B32]">
                  {selectedExpense.title}
                </h3>

                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    paymentStatusStyles[
                      selectedExpense.paymentStatus
                    ]
                  }`}
                >
                  {selectedExpense.paymentStatus}
                </span>

              </div>

              <div className="rounded-xl bg-[#F3F8F5] p-5">

                <p className="text-sm text-slate-500">
                  Expense Amount
                </p>

                <p className="mt-2 text-3xl font-bold text-[#123B32]">
                  {formatCurrency(selectedExpense.amount)}
                </p>

              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                {[
                  {
                    label: "Property",
                    value: selectedExpense.property,
                  },
                  {
                    label: "Contractor",
                    value:
                      selectedExpense.contractor ||
                      "Not assigned",
                  },
                  {
                    label: "Work Order",
                    value:
                      selectedExpense.workOrder ||
                      "Not linked",
                  },
                  {
                    label: "Category",
                    value: selectedExpense.category,
                  },
                  {
                    label: "Expense Date",
                    value: selectedExpense.expenseDate,
                  },
                  {
                    label: "Due Date",
                    value:
                      selectedExpense.dueDate ||
                      "Not specified",
                  },
                  {
                    label: "Payment Status",
                    value: selectedExpense.paymentStatus,
                  },
                  {
                    label: "Payment Method",
                    value: selectedExpense.paymentMethod,
                  },
                  {
                    label: "Invoice / Receipt",
                    value:
                      selectedExpense.invoiceNumber ||
                      "Not provided",
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="rounded-xl bg-slate-50 p-4"
                  >

                    <p className="text-xs text-slate-400">
                      {item.label}
                    </p>

                    <p className="mt-2 wrap-break-word text-sm font-semibold text-slate-700">
                      {item.value}
                    </p>

                  </div>
                ))}

              </div>

              <div>
                <h4 className="text-sm font-bold text-[#123B32]">
                  Description / Notes
                </h4>

                <p className="mt-3 whitespace-pre-wrap wrap-break-word rounded-xl bg-slate-50 p-4 text-sm leading-relaxed text-slate-600">
                  {selectedExpense.description ||
                    "No additional notes."}
                </p>
              </div>

            </div>

            {/* Details Footer */}
            <div className="flex flex-wrap justify-end gap-3 border-t border-slate-200 bg-slate-50 p-5">

              <button
                type="button"
                onClick={() => setSelectedExpense(null)}
                className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-600"
              >
                Close
              </button>

              {canEdit && <button
                type="button"
                onClick={() => handleEdit(selectedExpense)}
                className="flex items-center gap-2 rounded-xl bg-[#123B32] px-5 py-3 text-sm font-semibold text-white hover:bg-[#1D6B55]"
              >
                <Pencil size={16} />
                Edit Expense
              </button>}

            </div>

          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deletingExpense && canDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">

          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-expense-title"
            aria-describedby="delete-expense-description"
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
          >

            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-red-500">
              <Trash2 size={28} />
            </div>

            <h2
              id="delete-expense-title"
              className="mt-5 text-center text-xl font-bold text-slate-800"
            >
              Delete Expense?
            </h2>

            <p
              id="delete-expense-description"
              className="mt-3 text-center text-sm leading-relaxed text-slate-500"
            >
              Are you sure you want to delete{" "}
              <strong>{deletingExpense.title}</strong>?
              This action cannot be undone.
            </p>

            <div className="mt-6 grid grid-cols-2 gap-3">

              <button
                type="button"
                disabled={saving}
                onClick={() => { setDeletingExpense(null); clearError(); }}
                className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={saving}
                onClick={handleDelete}
                className="rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white hover:bg-red-700"
              >
                {saving ? "Deleting..." : "Delete Expense"}
              </button>

            </div>

          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="border-t border-slate-200 py-5 text-center">

        <p className="text-xs text-slate-400">
          © {new Date().getFullYear()} PropertyCare LK.
          All rights reserved.
        </p>

      </footer>

    </div>
  );
}
