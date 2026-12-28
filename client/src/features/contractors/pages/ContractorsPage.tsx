import { useEffect, useState } from "react";

import {
  Users,
  Plus,
  Search,
  CheckCircle2,
  Clock,
  UserX,
  LayoutGrid,
  List,
  X,
  Trash2,
  AlertTriangle,
  Pencil,
  RefreshCw,
  Loader2,
} from "lucide-react";

import ContractorCard from "../components/ContractorCard";
import ContractorTable from "../components/ContractorTable";
import ContractorForm from "../components/ContractorForm";

import { CONTRACTOR_STATUSES, CONTRACTOR_SPECIALIZATIONS } from "../constants/contractor.constants";
import { useContractors } from "../hooks/useContractors";
import { useAuth } from "../../auth/hooks/useAuth";

import type {
  Contractor,
  ContractorFormData,
} from "../types/contractor.types";

export default function ContractorsPage() {
  const { user } = useAuth();
  const canEdit = user?.role === "admin" || user?.role === "manager";
  const canDelete = user?.role === "admin";
  const { contractors, loading, fetching, saving, queryError, mutationError,
    clearError, fetchContractors, addContractor, editContractor, removeContractor } = useContractors();

  const [search, setSearch] = useState("");
  const [specializationFilter, setSpecializationFilter] =
    useState("All");

  const [statusFilter, setStatusFilter] =
    useState("All");

  const [viewMode, setViewMode] =
    useState<"grid" | "table">("grid");

  const [isFormOpen, setIsFormOpen] = useState(false);

  const [editingContractor, setEditingContractor] =
    useState<Contractor | null>(null);

  const [selectedContractor, setSelectedContractor] =
    useState<Contractor | null>(null);

  const [deletingContractor, setDeletingContractor] =
    useState<Contractor | null>(null);

  const [notification, setNotification] = useState("");


  /* Notification Timer */
  useEffect(() => {
    if (!notification) return;

    const timer = window.setTimeout(() => {
      setNotification("");
    }, 3500);

    return () => window.clearTimeout(timer);
  }, [notification]);

  function handleAdd() {
    if (!canEdit || saving) return;
    clearError();
    setEditingContractor(null);
    setIsFormOpen(true);
  }

  function handleEdit(contractor: Contractor) {
    if (!canEdit || saving) return;
    clearError();
    setSelectedContractor(null);
    setEditingContractor(contractor);
    setIsFormOpen(true);
  }

  function handleCloseForm() {
    if (saving) return;
    clearError();
    setIsFormOpen(false);
    setEditingContractor(null);
  }

  async function handleSave(data: ContractorFormData): Promise<boolean> {
    if (!canEdit || saving) return false;
    const success = editingContractor
      ? await editContractor(editingContractor.id, data)
      : await addContractor(data);
    if (!success) return false;
    setNotification(editingContractor ? "Contractor updated successfully." : "Contractor registered successfully.");
    setIsFormOpen(false);
    setEditingContractor(null);
    handleClearFilters();
    return true;
  }

  function handleRequestDelete(contractor: Contractor) {
    if (!canDelete || saving) return;
    clearError();
    setDeletingContractor(contractor);
  }

  async function handleDelete() {
    if (!canDelete || !deletingContractor || saving) return;
    if (!(await removeContractor(deletingContractor.id))) return;
    setDeletingContractor(null);
    setSelectedContractor(null);
    setNotification("Contractor deleted successfully.");
  }

  /* Clear Filters */
  function handleClearFilters() {
    setSearch("");
    setSpecializationFilter("All");
    setStatusFilter("All");
  }

  /* Statistics */
  const stats = [
    {
      title: "Total Contractors",
      value: contractors.length,
      icon: Users,
      color: "bg-[#E9F4EF] text-[#123B32]",
    },
    {
      title: "Available",
      value: contractors.filter(
        (contractor) =>
          contractor.status === "Available",
      ).length,
      icon: CheckCircle2,
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      title: "Busy",
      value: contractors.filter(
        (contractor) =>
          contractor.status === "Busy",
      ).length,
      icon: Clock,
      color: "bg-amber-50 text-amber-600",
    },
    {
      title: "Inactive",
      value: contractors.filter(
        (contractor) =>
          contractor.status === "Inactive",
      ).length,
      icon: UserX,
      color: "bg-slate-100 text-slate-500",
    },
  ];

  /* Search and Filtering */
  const filteredContractors = contractors.filter(
    (contractor) => {
      const query = search.trim().toLowerCase();

      const matchesSearch = [
        contractor.id,
        contractor.name,
        contractor.company,
        contractor.specialization,
        contractor.phone,
        contractor.email,
        contractor.address,
      ].some((value) =>
        value.toLowerCase().includes(query),
      );

      const matchesSpecialization =
        specializationFilter === "All" ||
        contractor.specialization === specializationFilter;

      const matchesStatus =
        statusFilter === "All" ||
        contractor.status === statusFilter;

      return (
        matchesSearch &&
        matchesSpecialization &&
        matchesStatus
      );
    },
  );

  const hasFilters =
    search !== "" ||
    specializationFilter !== "All" ||
    statusFilter !== "All";

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-2 text-sm font-medium text-[#1D6B55]">
            Property Management
          </p>

          <h1 className="text-2xl font-bold tracking-tight text-[#123B32] md:text-3xl">
            Contractors
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Manage and monitor your service contractors.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button type="button" disabled={fetching || saving} onClick={() => void fetchContractors()} className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-[#1D6B55] disabled:opacity-50">
            <RefreshCw size={17} className={fetching ? "animate-spin" : ""} /> Refresh
          </button>
          {canEdit && (
            <button type="button" disabled={saving} onClick={handleAdd} className="flex items-center gap-2 rounded-xl bg-[#123B32] px-5 py-3 text-sm font-semibold text-white disabled:opacity-50">
              <Plus size={18} /> Add Contractor
            </button>
          )}
        </div>
      </section>

      {queryError && (
        <div role="alert" className="flex flex-wrap items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertTriangle size={20} /> <p>{queryError}</p>
          <button type="button" disabled={fetching} onClick={() => void fetchContractors()} className="font-semibold underline">Retry</button>
        </div>
      )}

      {/* Statistics */}
      <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">
                    {stat.title}
                  </p>

                  <p className="mt-3 text-3xl font-bold text-[#123B32]">
                    {loading || queryError ? "—" : stat.value}
                  </p>
                </div>

                <div
                  className={
                    "rounded-xl p-3 " + stat.color
                  }
                >
                  <Icon size={23} />
                </div>
              </div>
            </div>
          );
        })}
      </section>

      {/* Search and Filters */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-4">
          {/* Search */}
          <div className="relative lg:col-span-2">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="search"
              aria-label="Search contractors"
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder="Search contractors..."
              className="w-full rounded-xl border border-slate-200 py-3 pl-11 pr-4 text-sm text-slate-700 outline-none transition focus:border-[#1D6B55] focus:ring-2 focus:ring-[#1D6B55]/10"
            />
          </div>

          {/* Specialization Filter */}
          <select
            aria-label="Filter by specialization"
            value={specializationFilter}
            onChange={(event) =>
              setSpecializationFilter(event.target.value)
            }
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600 outline-none focus:border-[#1D6B55]"
          >
            <option value="All">
              All Specializations
            </option>

            {CONTRACTOR_SPECIALIZATIONS.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          {/* Status Filter */}
          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(event.target.value)
            }
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600 outline-none focus:border-[#1D6B55]"
          >
            <option value="All">All Status</option>

            {CONTRACTOR_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>

        {hasFilters && (
          <button
            type="button"
            onClick={handleClearFilters}
            className="mt-4 text-sm font-semibold text-[#1D6B55] hover:underline"
          >
            Clear Filters
          </button>
        )}
      </section>

      {/* Contractors List */}
      <section>
        <div className="mb-5 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-[#123B32]">
              All Contractors
            </h2>

            <p className="mt-1 text-sm text-slate-400">
              {filteredContractors.length}{" "}
              {filteredContractors.length === 1
                ? "contractor"
                : "contractors"}{" "}
              found
            </p>
          </div>

          {/* View Mode */}
          <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-1">
            <button
              type="button"
              aria-label="Grid view"
              aria-pressed={viewMode === "grid"}
              title="Grid view"
              onClick={() => setViewMode("grid")}
              className={
                "rounded-lg p-2 transition " +
                (viewMode === "grid"
                  ? "bg-[#E9F4EF] text-[#123B32]"
                  : "text-slate-400 hover:bg-slate-50")
              }
            >
              <LayoutGrid size={19} />
            </button>

            <button
              type="button"
              aria-label="Table view"
              aria-pressed={viewMode === "table"}
              title="Table view"
              onClick={() => setViewMode("table")}
              className={
                "rounded-lg p-2 transition " +
                (viewMode === "table"
                  ? "bg-[#E9F4EF] text-[#123B32]"
                  : "text-slate-400 hover:bg-slate-50")
              }
            >
              <List size={19} />
            </button>
          </div>
        </div>

        {/* Empty State */}
        {loading ? (
          <div role="status" className="flex justify-center gap-3 rounded-2xl bg-white p-12 text-[#1D6B55]"><Loader2 className="animate-spin" /> Loading contractors...</div>
        ) : queryError ? null : filteredContractors.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#E9F4EF] text-[#1D6B55]">
              <Users size={30} />
            </div>

            <h3 className="mt-5 text-lg font-bold text-[#123B32]">
              No Contractors Found
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              {hasFilters
                ? "Try changing your search or filters."
                : canEdit ? "Register your first contractor to get started." : "No contractors have been registered."}
            </p>

            {(hasFilters || canEdit) && (
            <button
              type="button"
              onClick={
                hasFilters
                  ? handleClearFilters
                  : handleAdd
              }
              className="mt-5 rounded-xl bg-[#123B32] px-5 py-3 text-sm font-semibold text-white hover:bg-[#1D6B55]"
            >
              {hasFilters
                ? "Clear Filters"
                : "Add Contractor"}
            </button>
            )}
          </div>
        ) : viewMode === "grid" ? (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 2xl:grid-cols-3">
            {filteredContractors.map((contractor) => (
              <ContractorCard
                key={contractor.id}
                contractor={contractor}
                onView={setSelectedContractor}
                onEdit={handleEdit}
                onDelete={handleRequestDelete}
                canEdit={canEdit && !saving}
                canDelete={canDelete && !saving}
              />
            ))}
          </div>
        ) : (
          <ContractorTable
            contractors={filteredContractors}
            onView={setSelectedContractor}
            onEdit={handleEdit}
            onDelete={handleRequestDelete}
                canEdit={canEdit && !saving}
                canDelete={canDelete && !saving}
          />
        )}
      </section>

      {/* Add / Edit Form */}
      {isFormOpen && canEdit && (
        <ContractorForm
          key={editingContractor?.id ?? "new"}
          contractor={editingContractor}
          onSave={handleSave}
          onClose={handleCloseForm}
          saving={saving}
          error={mutationError}
        />
      )}

      {/* Contractor Details Modal */}
      {selectedContractor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="contractor-details-title"
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-xl"
          >
            {/* Details Header */}
            <div className="flex items-center justify-between border-b border-slate-100 p-5 sm:p-6">
              <div>
                <h2
                  id="contractor-details-title"
                  className="text-lg font-bold text-[#123B32]"
                >
                  Contractor Details
                </h2>

                <p className="mt-1 text-xs text-slate-400">
                  {selectedContractor.id}
                </p>
              </div>

              <button
                type="button"
                aria-label="Close details"
                onClick={() =>
                  setSelectedContractor(null)
                }
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
              >
                <X size={22} />
              </button>
            </div>

            <div className="p-5 sm:p-6">
              {/* Profile */}
              <div className="flex flex-col items-center gap-4 rounded-2xl bg-[#F3F8F5] p-6 text-center sm:flex-row sm:text-left">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#E9F4EF] text-[#1D6B55]">
                  <Users size={32} />
                </div>

                <div>
                  <h3 className="text-xl font-bold text-[#123B32]">
                    {selectedContractor.name}
                  </h3>

                  <p className="mt-1 text-sm text-slate-500">
                    {selectedContractor.company}
                  </p>

                  <p className="mt-2 text-xs font-semibold text-[#1D6B55]">
                    {selectedContractor.specialization}
                  </p>
                </div>
              </div>

              {/* Details Grid */}
              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {[
                  {
                    label: "Contractor ID",
                    value: selectedContractor.id,
                  },
                  {
                    label: "Status",
                    value: selectedContractor.status,
                  },
                  {
                    label: "Phone Number",
                    value: selectedContractor.phone,
                  },
                  {
                    label: "Email Address",
                    value: selectedContractor.email,
                  },
                  {
                    label: "Specialization",
                    value: selectedContractor.specialization,
                  },
                  {
                    label: "Experience",
                    value:
                      selectedContractor.experience +
                      " Years",
                  },
                  {
                    label: "Completed Jobs",
                    value: selectedContractor.completedJobs,
                  },
                  {
                    label: "Rating",
                    value:
                      selectedContractor.rating.toFixed(1) +
                      " / 5",
                  },
                  {
                    label: "Registered Date",
                    value: selectedContractor.registeredDate,
                  },
                  {
                    label: "Address",
                    value: selectedContractor.address,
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

              {/* Notes */}
              <div className="mt-5 rounded-xl bg-slate-50 p-4">
                <p className="text-xs font-medium text-slate-400">
                  Additional Notes
                </p>

                <p className="mt-2 whitespace-pre-wrap wrap-break-word text-sm leading-relaxed text-slate-600">
                  {selectedContractor.notes ||
                    "No additional notes."}
                </p>
              </div>

              {/* Actions */}
              <div className="mt-6 flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() =>
                    setSelectedContractor(null)
                  }
                  className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Close
                </button>

                {canEdit && (
                <button
                  type="button"
                  onClick={() =>
                    handleEdit(selectedContractor)
                  }
                  className="flex items-center justify-center gap-2 rounded-xl bg-[#123B32] px-5 py-3 text-sm font-semibold text-white hover:bg-[#1D6B55]"
                >
                  <Pencil size={17} />
                  Edit Contractor
                </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deletingContractor && canDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-contractor-title"
            aria-describedby="delete-contractor-description"
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600">
              <Trash2 size={26} />
            </div>

            <h2
              id="delete-contractor-title"
              className="mt-5 text-lg font-bold text-slate-800"
            >
              Delete Contractor?
            </h2>

            <p
              id="delete-contractor-description"
              className="mt-3 text-sm leading-relaxed text-slate-500"
            >
              Are you sure you want to delete{" "}
              <strong className="text-slate-700">
                {deletingContractor.name}
              </strong>
              ? This action cannot be undone.
            </p>

            {mutationError && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{mutationError}</p>}
            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                autoFocus
                disabled={saving}
                onClick={() => { clearError(); setDeletingContractor(null); }}
                className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={saving}
                onClick={handleDelete}
                className="flex items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white hover:bg-red-700"
              >
                {saving ? <Loader2 size={17} className="animate-spin" /> : <Trash2 size={17} />}
                {saving ? "Deleting..." : "Delete Contractor"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Notification */}
      {notification && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-60 flex max-w-[calc(100%-2.5rem)] items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-lg"
        >
          <CheckCircle2
              size={22}
              className="shrink-0 text-emerald-600"
            />

          <p className="text-sm font-semibold text-slate-700">
            {notification}
          </p>

          <button
            type="button"
            aria-label="Dismiss notification"
            onClick={() => setNotification("")}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
          >
            <X size={17} />
          </button>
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