
import { useEffect, useState } from "react";

import {
  FileText,
  Plus,
  Clock,
  CheckCircle2,
  XCircle,
  Search,
  LayoutGrid,
  List,
  X,
  Trash2,
  Pencil,
  AlertCircle,
  Building2,
  Users,
  Wallet,
  CalendarDays,
  Inbox,
  Wrench,
} from "lucide-react";

import QuotationCard from "../components/QuotationCard";
import QuotationTable from "../components/QuotationTable";
import QuotationForm from "../components/QuotationForm";

import { mockQuotations } from "../data/mockQuotations";

import type {
  Quotation,
  QuotationFormData,
  QuotationStatus,
} from "../types/quotation.types";

const STORAGE_KEY = "propertycare-quotations-v1";

const statusStyles = {
  Pending: "bg-amber-50 text-amber-700",
  Approved: "bg-emerald-50 text-emerald-700",
  Rejected: "bg-red-50 text-red-600",
};

const filterClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600 outline-none focus:border-[#1D6B55]";

function loadQuotations(): Quotation[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);

    if (stored) {
      const parsed = JSON.parse(stored);

      if (Array.isArray(parsed)) {
        return parsed as Quotation[];
      }
    }
  } catch {
    return mockQuotations;
  }

  return mockQuotations;
}

export default function QuotationsPage() {
  const [quotations, setQuotations] =
    useState<Quotation[]>(loadQuotations);

  const [search, setSearch] = useState("");
  const [propertyFilter, setPropertyFilter] = useState("All");
  const [contractorFilter, setContractorFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const [viewMode, setViewMode] =
    useState<"grid" | "table">("grid");

  const [isFormOpen, setIsFormOpen] = useState(false);

  const [editingQuotation, setEditingQuotation] =
    useState<Quotation | null>(null);

  const [selectedQuotation, setSelectedQuotation] =
    useState<Quotation | null>(null);

  const [deletingQuotation, setDeletingQuotation] =
    useState<Quotation | null>(null);

  const [notification, setNotification] = useState("");
  const [storageError, setStorageError] = useState("");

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
      if (event.key !== "Escape") return;

      setIsFormOpen(false);
      setEditingQuotation(null);
      setSelectedQuotation(null);
      setDeletingQuotation(null);
    }

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, []);

  /* Save Data */
  function saveQuotations(updatedQuotations: Quotation[]) {
    setQuotations(updatedQuotations);

    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(updatedQuotations),
      );

      setStorageError("");
    } catch {
      setStorageError(
        "Changes could not be saved to browser storage.",
      );
    }
  }

  /* Statistics */
  const stats = [
    {
      title: "Total Quotations",
      value: quotations.length,
      icon: FileText,
      color: "bg-[#E9F4EF] text-[#123B32]",
    },
    {
      title: "Pending",
      value: quotations.filter(
        (quotation) => quotation.status === "Pending",
      ).length,
      icon: Clock,
      color: "bg-amber-50 text-amber-600",
    },
    {
      title: "Approved",
      value: quotations.filter(
        (quotation) => quotation.status === "Approved",
      ).length,
      icon: CheckCircle2,
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      title: "Rejected",
      value: quotations.filter(
        (quotation) => quotation.status === "Rejected",
      ).length,
      icon: XCircle,
      color: "bg-red-50 text-red-600",
    },
  ];

  const totalAmount = quotations.reduce(
    (total, quotation) => total + quotation.amount,
    0,
  );

  const approvedAmount = quotations
    .filter((quotation) => quotation.status === "Approved")
    .reduce(
      (total, quotation) => total + quotation.amount,
      0,
    );

  const propertyOptions = [
    ...new Set(
      quotations.map((quotation) => quotation.property),
    ),
  ].sort();

  const contractorOptions = [
    ...new Set(
      quotations.map((quotation) => quotation.contractor),
    ),
  ].sort();

  /* Search and Filters */
  const filteredQuotations = quotations.filter((quotation) => {
    const query = search.trim().toLowerCase();

    const matchesSearch = [
      quotation.id,
      quotation.title,
      quotation.property,
      quotation.contractor,
      quotation.maintenanceRequest,
    ].some((value) => value.toLowerCase().includes(query));

    const matchesProperty =
      propertyFilter === "All" ||
      quotation.property === propertyFilter;

    const matchesContractor =
      contractorFilter === "All" ||
      quotation.contractor === contractorFilter;

    const matchesStatus =
      statusFilter === "All" ||
      quotation.status === statusFilter;

    return (
      matchesSearch &&
      matchesProperty &&
      matchesContractor &&
      matchesStatus
    );
  });

  const hasFilters =
    search !== "" ||
    propertyFilter !== "All" ||
    contractorFilter !== "All" ||
    statusFilter !== "All";

  function clearFilters() {
    setSearch("");
    setPropertyFilter("All");
    setContractorFilter("All");
    setStatusFilter("All");
  }

  /* Open Add Form */
  function handleAdd() {
    setSelectedQuotation(null);
    setEditingQuotation(null);
    setIsFormOpen(true);
  }

  /* Open Edit Form */
  function handleEdit(quotation: Quotation) {
    setSelectedQuotation(null);
    setEditingQuotation(quotation);
    setIsFormOpen(true);
  }

  /* Close Form */
  function handleCloseForm() {
    setIsFormOpen(false);
    setEditingQuotation(null);
  }

  /* Add and Update */
  function handleSave(data: QuotationFormData) {
    if (editingQuotation) {
      const updatedQuotations = quotations.map(
        (quotation) =>
          quotation.id === editingQuotation.id
            ? {
                ...data,
                id: editingQuotation.id,
              }
            : quotation,
      );

      saveQuotations(updatedQuotations);

      setNotification("Quotation updated successfully.");
    } else {
      const newQuotation: Quotation = {
        ...data,
        id:
          "QUO-" +
          crypto.randomUUID().slice(0, 8).toUpperCase(),
      };

      saveQuotations([newQuotation, ...quotations]);

      setNotification("Quotation added successfully.");
    }

    handleCloseForm();
  }

  /* Delete */
  function handleDelete() {
    if (!deletingQuotation) return;

    const updatedQuotations = quotations.filter(
      (quotation) => quotation.id !== deletingQuotation.id,
    );

    saveQuotations(updatedQuotations);

    setDeletingQuotation(null);
    setSelectedQuotation(null);

    setNotification("Quotation deleted successfully.");
  }

  /* Approve or Reject */
  function handleStatusChange(
    quotation: Quotation,
    status: QuotationStatus,
  ) {
    const updatedQuotation: Quotation = {
      ...quotation,
      status,
    };

    const updatedQuotations = quotations.map((item) =>
      item.id === quotation.id
        ? updatedQuotation
        : item,
    );

    saveQuotations(updatedQuotations);

    setSelectedQuotation(updatedQuotation);

    setNotification(
      `Quotation ${status.toLowerCase()} successfully.`,
    );
  }

  return (
    <div className="space-y-8">

      {/* Notification */}
      {notification && (
        <div
          role="status"
          className="fixed right-4 bottom-4 left-4 z-60 flex items-center gap-3 rounded-xl bg-[#123B32] p-4 text-sm text-white shadow-xl sm:right-6 sm:bottom-6 sm:left-auto sm:max-w-sm"
        >
          <CheckCircle2 size={21} className="shrink-0" />

          <span className="flex-1">
            {notification}
          </span>

          <button
            type="button"
            onClick={() => setNotification("")}
            aria-label="Dismiss notification"
            className="rounded-lg p-1 hover:bg-white/10"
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
            Quotations
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Manage and review contractor quotations.
          </p>
        </div>

        <button
          type="button"
          onClick={handleAdd}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#123B32] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1D6B55] sm:w-auto"
        >
          <Plus size={19} />
          Add Quotation
        </button>

      </section>

      {/* Storage Error */}
      {storageError && (
        <div
          role="alert"
          className="flex items-center gap-3 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-600"
        >
          <AlertCircle size={20} className="shrink-0" />

          <span className="flex-1">
            {storageError}
          </span>

          <button
            type="button"
            onClick={() => setStorageError("")}
            aria-label="Dismiss storage error"
          >
            <X size={18} />
          </button>
        </div>
      )}

      {/* Statistics Cards */}
      <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >

              <div>
                <p className="text-sm font-medium text-slate-500">
                  {stat.title}
                </p>

                <h2 className="mt-3 text-3xl font-bold text-[#123B32]">
                  {stat.value}
                </h2>
              </div>

              <div className={`rounded-xl p-3 ${stat.color}`}>
                <Icon size={24} />
              </div>

            </div>
          );
        })}

      </section>

      {/* Financial Summary */}
      <section className="grid grid-cols-1 gap-5 md:grid-cols-2">

        <div className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

          <div>
            <p className="text-sm font-medium text-slate-500">
              Total Quotation Value
            </p>

            <p className="mt-3 text-2xl font-bold text-[#123B32]">
              Rs. {totalAmount.toLocaleString("en-LK")}
            </p>

            <p className="mt-2 text-xs text-slate-400">
              Combined value of all quotations
            </p>
          </div>

          <div className="rounded-xl bg-[#E9F4EF] p-3 text-[#1D6B55]">
            <Wallet size={25} />
          </div>

        </div>

        <div className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

          <div>
            <p className="text-sm font-medium text-slate-500">
              Approved Quotation Value
            </p>

            <p className="mt-3 text-2xl font-bold text-emerald-600">
              Rs. {approvedAmount.toLocaleString("en-LK")}
            </p>

            <p className="mt-2 text-xs text-slate-400">
              Total value of approved quotations
            </p>
          </div>

          <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
            <CheckCircle2 size={25} />
          </div>

        </div>

      </section>

      {/* Search and Filters */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

          <div className="relative">
            <Search
              size={19}
              className="absolute top-1/2 left-4 -translate-y-1/2 text-slate-400"
            />

            <input
              type="search"
              aria-label="Search quotations"
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder="Search quotations..."
              className={`${filterClass} pl-11`}
            />
          </div>

          <select
            aria-label="Filter by property"
            value={propertyFilter}
            onChange={(event) =>
              setPropertyFilter(event.target.value)
            }
            className={filterClass}
          >
            <option value="All">All Properties</option>

            {propertyOptions.map((property) => (
              <option key={property} value={property}>
                {property}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by contractor"
            value={contractorFilter}
            onChange={(event) =>
              setContractorFilter(event.target.value)
            }
            className={filterClass}
          >
            <option value="All">All Contractors</option>

            {contractorOptions.map((contractor) => (
              <option key={contractor} value={contractor}>
                {contractor}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(event.target.value)
            }
            className={filterClass}
          >
            <option value="All">All Status</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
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

      {/* Quotations List */}
      <section className="space-y-5">

        <div className="flex flex-wrap items-center justify-between gap-3">

          <div>
            <h2 className="text-lg font-bold text-[#123B32]">
              All Quotations
            </h2>

            <p className="mt-1 text-sm text-slate-400">
              {filteredQuotations.length}{" "}
              {filteredQuotations.length === 1
                ? "quotation"
                : "quotations"}{" "}
              found
            </p>
          </div>

          {/* View Mode */}
          <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-1">

            <button
              type="button"
              onClick={() => setViewMode("grid")}
              aria-label="Grid view"
              aria-pressed={viewMode === "grid"}
              title="Grid view"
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
              title="Table view"
              className={`rounded-lg p-2 transition ${
                viewMode === "table"
                  ? "bg-[#E9F4EF] text-[#123B32]"
                  : "text-slate-400 hover:bg-slate-50"
              }`}
            >
              <List size={19} />
            </button>

          </div>

        </div>

        {/* Empty State */}
        {filteredQuotations.length === 0 ? (

          <div className="flex flex-col items-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">

            <div className="rounded-2xl bg-[#E9F4EF] p-5 text-[#1D6B55]">
              <Inbox size={38} />
            </div>

            <h3 className="mt-5 text-lg font-bold text-[#123B32]">
              No quotations found
            </h3>

            <p className="mt-2 max-w-sm text-sm text-slate-500">
              {hasFilters
                ? "Try adjusting your search or filters."
                : "Add your first quotation to get started."}
            </p>

            <button
              type="button"
              onClick={hasFilters ? clearFilters : handleAdd}
              className="mt-5 rounded-xl bg-[#123B32] px-5 py-3 text-sm font-semibold text-white hover:bg-[#1D6B55]"
            >
              {hasFilters
                ? "Clear Filters"
                : "Add Quotation"}
            </button>

          </div>

        ) : viewMode === "grid" ? (

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 2xl:grid-cols-3">

            {filteredQuotations.map((quotation) => (
              <QuotationCard
                key={quotation.id}
                quotation={quotation}
                onView={setSelectedQuotation}
                onEdit={handleEdit}
                onDelete={setDeletingQuotation}
              />
            ))}

          </div>

        ) : (

          <QuotationTable
            quotations={filteredQuotations}
            onView={setSelectedQuotation}
            onEdit={handleEdit}
            onDelete={setDeletingQuotation}
          />

        )}

      </section>

      {/* Add / Edit Form */}
      {isFormOpen && (
        <QuotationForm
          key={editingQuotation?.id ?? "new"}
          quotation={editingQuotation}
          onSave={handleSave}
          onClose={handleCloseForm}
        />
      )}

      {/* View Quotation Modal */}
      {selectedQuotation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-3 backdrop-blur-sm sm:p-6">

          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="quotation-details-title"
            className="max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
          >

            {/* Modal Header */}
            <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-slate-100 bg-white p-5 sm:p-6">

              <div className="flex items-center gap-3">

                <div className="rounded-xl bg-[#E9F4EF] p-3 text-[#1D6B55]">
                  <FileText size={24} />
                </div>

                <div>
                  <h2
                    id="quotation-details-title"
                    className="text-xl font-bold text-[#123B32]"
                  >
                    Quotation Details
                  </h2>

                  <p className="mt-1 text-xs text-slate-400">
                    {selectedQuotation.id}
                  </p>
                </div>

              </div>

              <button
                type="button"
                onClick={() => setSelectedQuotation(null)}
                aria-label="Close details"
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
              >
                <X size={22} />
              </button>

            </div>

            {/* Modal Content */}
            <div className="space-y-6 p-5 sm:p-6">

              <div className="flex flex-wrap items-center justify-between gap-3">

                <h3 className="wrap-break-word text-xl font-bold text-[#123B32]">
                  {selectedQuotation.title}
                </h3>

                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[selectedQuotation.status]}`}
                >
                  {selectedQuotation.status}
                </span>

              </div>

              <div className="rounded-2xl bg-[#E9F4EF] p-5">

                <p className="flex items-center gap-2 text-sm text-[#1D6B55]">
                  <Wallet size={18} />
                  Quotation Amount
                </p>

                <p className="mt-3 text-3xl font-bold text-[#123B32]">
                  Rs.{" "}
                  {selectedQuotation.amount.toLocaleString("en-LK")}
                </p>

              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                <div className="rounded-xl bg-slate-50 p-4">
                  <p className="flex items-center gap-2 text-xs text-slate-400">
                    <Building2 size={15} />
                    Property
                  </p>

                  <p className="mt-2 text-sm font-semibold text-slate-700">
                    {selectedQuotation.property}
                  </p>
                </div>

                <div className="rounded-xl bg-slate-50 p-4">
                  <p className="flex items-center gap-2 text-xs text-slate-400">
                    <Users size={15} />
                    Contractor
                  </p>

                  <p className="mt-2 text-sm font-semibold text-slate-700">
                    {selectedQuotation.contractor}
                  </p>
                </div>

                <div className="rounded-xl bg-slate-50 p-4 sm:col-span-2">
                  <p className="flex items-center gap-2 text-xs text-slate-400">
                    <Wrench size={15} />
                    Maintenance Request
                  </p>

                  <p className="mt-2 text-sm font-semibold text-slate-700">
                    {selectedQuotation.maintenanceRequest}
                  </p>
                </div>

                <div className="rounded-xl bg-slate-50 p-4">
                  <p className="flex items-center gap-2 text-xs text-slate-400">
                    <CalendarDays size={15} />
                    Quotation Date
                  </p>

                  <p className="mt-2 text-sm font-semibold text-slate-700">
                    {selectedQuotation.quotationDate}
                  </p>
                </div>

                <div className="rounded-xl bg-slate-50 p-4">
                  <p className="flex items-center gap-2 text-xs text-slate-400">
                    <CalendarDays size={15} />
                    Valid Until
                  </p>

                  <p className="mt-2 text-sm font-semibold text-slate-700">
                    {selectedQuotation.validUntil}
                  </p>
                </div>

              </div>

              <div>
                <h4 className="text-sm font-bold text-[#123B32]">
                  Description
                </h4>

                <p className="mt-2 wrap-break-word whitespace-pre-wrap text-sm leading-relaxed text-slate-600">
                  {selectedQuotation.description}
                </p>
              </div>

              <div>
                <h4 className="text-sm font-bold text-[#123B32]">
                  Additional Notes
                </h4>

                <p className="mt-2 wrap-break-word whitespace-pre-wrap text-sm leading-relaxed text-slate-600">
                  {selectedQuotation.notes || "No additional notes."}
                </p>
              </div>

              {/* Approval Actions */}
              {selectedQuotation.status === "Pending" && (
                <div className="grid grid-cols-1 gap-3 border-t border-slate-100 pt-5 sm:grid-cols-2">

                  <button
                    type="button"
                    onClick={() =>
                      handleStatusChange(
                        selectedQuotation,
                        "Approved",
                      )
                    }
                    className="flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-700"
                  >
                    <CheckCircle2 size={18} />
                    Approve Quotation
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      handleStatusChange(
                        selectedQuotation,
                        "Rejected",
                      )
                    }
                    className="flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-600 hover:bg-red-100"
                  >
                    <XCircle size={18} />
                    Reject Quotation
                  </button>

                </div>
              )}

            </div>

            {/* Modal Footer */}
            <div className="flex flex-col-reverse gap-3 border-t border-slate-100 p-5 sm:flex-row sm:justify-end sm:p-6">

              <button
                type="button"
                onClick={() => setSelectedQuotation(null)}
                className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                Close
              </button>

              <button
                type="button"
                onClick={() => handleEdit(selectedQuotation)}
                className="flex items-center justify-center gap-2 rounded-xl bg-[#123B32] px-5 py-3 text-sm font-semibold text-white hover:bg-[#1D6B55]"
              >
                <Pencil size={17} />
                Edit Quotation
              </button>

            </div>

          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deletingQuotation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">

          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-quotation-title"
            aria-describedby="delete-quotation-description"
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
          >

            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-red-500">
              <Trash2 size={29} />
            </div>

            <h2
              id="delete-quotation-title"
              className="mt-5 text-center text-xl font-bold text-slate-800"
            >
              Delete Quotation?
            </h2>

            <p
              id="delete-quotation-description"
              className="mt-3 text-center text-sm leading-relaxed text-slate-500"
            >
              Are you sure you want to delete{" "}
              <span className="font-semibold text-slate-700">
                {deletingQuotation.title}
              </span>
              ? This action cannot be undone.
            </p>

            <div className="mt-6 grid grid-cols-2 gap-3">

              <button
                type="button"
                onClick={() => setDeletingQuotation(null)}
                className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleDelete}
                className="rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white hover:bg-red-700"
              >
                Delete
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
