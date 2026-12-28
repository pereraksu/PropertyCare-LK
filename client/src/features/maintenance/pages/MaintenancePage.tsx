
import { useEffect, useState } from "react";

import {
  Wrench,
  Plus,
  Clock,
  CheckCircle2,
  Search,
  LayoutGrid,
  List,
  X,
  Trash2,
  Pencil,
  AlertCircle,
  LoaderCircle,
  RefreshCw,
} from "lucide-react";

import MaintenanceCard from "../components/MaintenanceCard";
import MaintenanceTable from "../components/MaintenanceTable";
import MaintenanceForm from "../components/MaintenanceForm";

import { useMaintenance } from "../hooks/useMaintenance";
import { useProperties } from "../../properties/hooks/useProperties";
import { useAuth } from "../../auth/hooks/useAuth";

import {
  maintenanceCategories,
  maintenancePriorities,
  maintenanceStatuses,
  statusColors,
  priorityColors,
} from "../constants/maintenance.constants";

import type {
  MaintenanceRequest,
  MaintenanceFormData,
} from "../types/maintenance.types";

const filterClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600 outline-none focus:border-[#1D6B55] disabled:opacity-50";

export default function MaintenancePage() {
  // Authentication and permissions

  const { user } = useAuth();

  const canEdit =
    user?.role === "admin" ||
    user?.role === "manager";

  const canDelete =
    user?.role === "admin";

  // Real Maintenance API

  const {
    requests,
    loading,
    fetching,
    saving,
    queryError,
    mutationError,
    clearError,
    fetchMaintenance,
    addMaintenance,
    editMaintenance,
    removeMaintenance,
  } = useMaintenance();

  // Real Property API

  const {
    properties,
    loading: propertiesLoading,
    error: propertiesError,
    fetchProperties,
  } = useProperties();

  // Search and filters

  const [search, setSearch] = useState("");

  const [propertyFilter, setPropertyFilter] =
    useState("All");

  const [categoryFilter, setCategoryFilter] =
    useState("All");

  const [priorityFilter, setPriorityFilter] =
    useState("All");

  const [statusFilter, setStatusFilter] =
    useState("All");

  // View mode

  const [viewMode, setViewMode] =
    useState<"grid" | "table">("grid");

  // Dialog states

  const [isFormOpen, setIsFormOpen] =
    useState(false);

  const [editingRequest, setEditingRequest] =
    useState<MaintenanceRequest | null>(null);

  const [selectedRequest, setSelectedRequest] =
    useState<MaintenanceRequest | null>(null);

  const [deletingRequest, setDeletingRequest] =
    useState<MaintenanceRequest | null>(null);

  const [notification, setNotification] =
    useState("");

  // Automatically hide notifications

  useEffect(() => {
    if (!notification) return;

    const timer = window.setTimeout(() => {
      setNotification("");
    }, 3500);

    return () => window.clearTimeout(timer);
  }, [notification]);

  // Statistics

  const totalRequests = requests.length;

  const pendingRequests = requests.filter(
    (request) => request.status === "Pending",
  ).length;

  const inProgressRequests = requests.filter(
    (request) => request.status === "In Progress",
  ).length;

  const completedRequests = requests.filter(
    (request) => request.status === "Completed",
  ).length;

  const stats = [
    {
      title: "Total Requests",
      value: totalRequests,
      icon: Wrench,
      color: "bg-[#E9F4EF] text-[#123B32]",
    },
    {
      title: "Pending",
      value: pendingRequests,
      icon: Clock,
      color: "bg-amber-50 text-amber-600",
    },
    {
      title: "In Progress",
      value: inProgressRequests,
      icon: Wrench,
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "Completed",
      value: completedRequests,
      icon: CheckCircle2,
      color: "bg-emerald-50 text-emerald-600",
    },
  ];

  // Search and filtering

  const searchTerm =
    search.trim().toLowerCase();

  const filteredRequests = requests.filter(
    (request) => {
      const matchesSearch = [
        request.id,
        request.title,
        request.property,
        request.unit,
        request.description,
        request.assignedTo,
        request.category,
      ].some((value) =>
        value.toLowerCase().includes(searchTerm),
      );

      const matchesProperty =
        propertyFilter === "All" ||
        request.propertyId === propertyFilter;

      const matchesCategory =
        categoryFilter === "All" ||
        request.category === categoryFilter;

      const matchesPriority =
        priorityFilter === "All" ||
        request.priority === priorityFilter;

      const matchesStatus =
        statusFilter === "All" ||
        request.status === statusFilter;

      return (
        matchesSearch &&
        matchesProperty &&
        matchesCategory &&
        matchesPriority &&
        matchesStatus
      );
    },
  );

  const hasFilters =
    search !== "" ||
    propertyFilter !== "All" ||
    categoryFilter !== "All" ||
    priorityFilter !== "All" ||
    statusFilter !== "All";

  function clearFilters() {
    setSearch("");
    setPropertyFilter("All");
    setCategoryFilter("All");
    setPriorityFilter("All");
    setStatusFilter("All");
  }

  // Refresh data

  async function handleRefresh() {
    if (saving || fetching) return;

    await Promise.all([
      fetchMaintenance(),
      fetchProperties(),
    ]);
  }

  // Open Add form

  function handleAdd() {
    if (!canEdit || saving) return;

    clearError();
    setNotification("");
    setEditingRequest(null);
    setSelectedRequest(null);
    setIsFormOpen(true);
  }

  // Open Edit form

  function handleEdit(
    request: MaintenanceRequest,
  ) {
    if (!canEdit || saving) return;

    clearError();
    setNotification("");
    setSelectedRequest(null);
    setEditingRequest(request);
    setIsFormOpen(true);
  }

  // Close form

  function handleCloseForm() {
    if (saving) return;

    setIsFormOpen(false);
    setEditingRequest(null);
    clearError();
  }

  // Create or update using Backend API

  async function handleSave(
    data: MaintenanceFormData,
  ): Promise<void> {
    if (!canEdit || saving) return;

    const isEditing = Boolean(editingRequest);

    const success = editingRequest
      ? await editMaintenance(
          editingRequest.id,
          data,
        )
      : await addMaintenance(data);

    if (!success) return;

    setNotification(
      isEditing
        ? "Maintenance request updated successfully."
        : "Maintenance request created successfully.",
    );

    clearFilters();

    setIsFormOpen(false);
    setEditingRequest(null);

    clearError();
  }

  // Open delete confirmation

  function handleDeleteRequest(
    request: MaintenanceRequest,
  ) {
    if (!canDelete || saving) return;

    clearError();
    setNotification("");
    setSelectedRequest(null);
    setDeletingRequest(request);
  }

  // Cancel deletion

  function handleCancelDelete() {
    if (saving) return;

    setDeletingRequest(null);
    clearError();
  }

  // Delete using Backend API

  async function handleDelete() {
    if (
      !canDelete ||
      !deletingRequest ||
      saving
    ) {
      return;
    }

    const success =
      await removeMaintenance(
        deletingRequest.id,
      );

    if (!success) return;

    setDeletingRequest(null);
    setSelectedRequest(null);

    setNotification(
      "Maintenance request deleted successfully.",
    );

    clearError();
  }

  return (
    <div className="space-y-7">
      {/* Page Header */}

      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-2 text-sm font-medium text-[#1D6B55]">
            Property Management
          </p>

          <h1 className="text-2xl font-bold tracking-tight text-[#123B32] md:text-3xl">
            Maintenance
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Manage and track property maintenance requests.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={fetching || saving}
            onClick={() => void handleRefresh()}
            className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              size={17}
              className={
                fetching ? "animate-spin" : ""
              }
            />

            Refresh
          </button>

          {canEdit && (
            <button
              type="button"
              disabled={saving}
              onClick={handleAdd}
              className="flex items-center justify-center gap-2 rounded-xl bg-[#123B32] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1D6B55] disabled:opacity-50"
            >
              <Plus size={19} />

              Add Request
            </button>
          )}
        </div>
      </section>

      {/* Success Notification */}

      {notification && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700"
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 size={19} />

            {notification}
          </div>

          <button
            type="button"
            onClick={() => setNotification("")}
            aria-label="Dismiss notification"
          >
            <X size={18} />
          </button>
        </div>
      )}

      {/* API Query Error */}

      {queryError && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600"
        >
          <div className="flex items-center gap-3">
            <AlertCircle
              size={20}
              className="shrink-0"
            />

            {queryError}
          </div>

          <button
            type="button"
            disabled={fetching}
            onClick={() => void fetchMaintenance()}
            className="mt-3 flex items-center gap-2 rounded-lg bg-white px-3 py-2 font-semibold disabled:opacity-50"
          >
            <RefreshCw size={16} />

            Retry
          </button>
        </div>
      )}

      {/* General Mutation Error */}

      {mutationError &&
        !isFormOpen &&
        !deletingRequest && (
          <div
            role="alert"
            className="flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600"
          >
            <span>{mutationError}</span>

            <button
              type="button"
              onClick={clearError}
              aria-label="Dismiss error"
            >
              <X size={18} />
            </button>
          </div>
        )}

      {/* Statistics */}

      <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div>
                <p className="text-sm font-medium text-slate-500">
                  {stat.title}
                </p>

                <p className="mt-3 text-3xl font-bold text-[#123B32]">
                  {loading ||
                  (queryError && requests.length === 0)
                    ? "—"
                    : stat.value}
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
          );
        })}
      </section>

      {/* Search and Filters */}

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
          {/* Search */}

          <div className="relative">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="search"
              aria-label="Search maintenance requests"
              placeholder="Search requests..."
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              className="w-full rounded-xl border border-slate-200 py-3 pl-11 pr-4 text-sm outline-none focus:border-[#1D6B55]"
            />
          </div>

          {/* Real Property Filter */}

          <select
            aria-label="Filter by property"
            value={propertyFilter}
            disabled={
              propertiesLoading ||
              Boolean(propertiesError)
            }
            onChange={(event) =>
              setPropertyFilter(event.target.value)
            }
            className={filterClass}
          >
            <option value="All">
              {propertiesLoading
                ? "Loading properties..."
                : "All Properties"}
            </option>

            {properties.map((property) => (
              <option
                key={property.id}
                value={property.id}
              >
                {property.name}
              </option>
            ))}
          </select>

          {/* Category Filter */}

          <select
            aria-label="Filter by category"
            value={categoryFilter}
            onChange={(event) =>
              setCategoryFilter(event.target.value)
            }
            className={filterClass}
          >
            <option value="All">
              All Categories
            </option>

            {maintenanceCategories.map(
              (category) => (
                <option
                  key={category}
                  value={category}
                >
                  {category}
                </option>
              ),
            )}
          </select>

          {/* Priority Filter */}

          <select
            aria-label="Filter by priority"
            value={priorityFilter}
            onChange={(event) =>
              setPriorityFilter(event.target.value)
            }
            className={filterClass}
          >
            <option value="All">
              All Priorities
            </option>

            {maintenancePriorities.map(
              (priority) => (
                <option
                  key={priority}
                  value={priority}
                >
                  {priority}
                </option>
              ),
            )}
          </select>

          {/* Status Filter */}

          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(event.target.value)
            }
            className={filterClass}
          >
            <option value="All">
              All Status
            </option>

            {maintenanceStatuses.map((status) => (
              <option
                key={status}
                value={status}
              >
                {status}
              </option>
            ))}
          </select>
        </div>

        {propertiesError && (
          <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-red-600">
            <span>{propertiesError}</span>

            <button
              type="button"
              onClick={() => void fetchProperties()}
              className="font-semibold underline"
            >
              Retry properties
            </button>
          </div>
        )}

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

      {/* Results */}

      <section className="space-y-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-[#123B32]">
              All Maintenance Requests
            </h2>

            <p className="mt-1 text-sm text-slate-400">
              {loading
                ? "Loading requests..."
                : queryError && requests.length === 0
                  ? "Unable to load requests"
                  : `${filteredRequests.length} ${
                      filteredRequests.length === 1
                        ? "request"
                        : "requests"
                    } found`}
            </p>
          </div>

          {/* Grid / Table Switch */}

          <div className="flex shrink-0 items-center gap-1 rounded-xl border border-slate-200 bg-white p-1">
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

        {/* Loading State */}

        {loading ? (
          <div
            role="status"
            className="flex flex-col items-center rounded-2xl border border-slate-200 bg-white py-16"
          >
            <LoaderCircle
              size={36}
              className="animate-spin text-[#1D6B55]"
            />

            <p className="mt-4 text-sm text-slate-500">
              Loading maintenance requests...
            </p>
          </div>
        ) : queryError && requests.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
            Unable to load maintenance requests.
            Please try again.
          </div>
        ) : filteredRequests.length === 0 ? (
          /* Empty State */

          <div className="flex flex-col items-center rounded-2xl border border-dashed border-slate-200 bg-white px-5 py-16 text-center">
            <div className="rounded-2xl bg-[#E9F4EF] p-5 text-[#1D6B55]">
              <Wrench size={36} />
            </div>

            <h3 className="mt-5 text-lg font-bold text-[#123B32]">
              No maintenance requests found
            </h3>

            <p className="mt-2 text-sm text-slate-400">
              {hasFilters
                ? "Try changing your search or filters."
                : canEdit
                  ? "Create your first maintenance request."
                  : "No maintenance requests are available."}
            </p>

            {(hasFilters || canEdit) && (
              <button
                type="button"
                onClick={
                  hasFilters
                    ? clearFilters
                    : handleAdd
                }
                className="mt-5 rounded-xl bg-[#123B32] px-5 py-3 text-sm font-semibold text-white hover:bg-[#1D6B55]"
              >
                {hasFilters
                  ? "Clear Filters"
                  : "Add Request"}
              </button>
            )}
          </div>
        ) : viewMode === "grid" ? (
          /* Grid View */

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {filteredRequests.map((request) => (
              <MaintenanceCard
                key={request.id}
                request={request}
                onView={setSelectedRequest}
                onEdit={handleEdit}
                onDelete={handleDeleteRequest}
                canEdit={canEdit}
                canDelete={canDelete}
              />
            ))}
          </div>
        ) : (
          /* Table View */

          <MaintenanceTable
            requests={filteredRequests}
            onView={setSelectedRequest}
            onEdit={handleEdit}
            onDelete={handleDeleteRequest}
            canEdit={canEdit}
            canDelete={canDelete}
          />
        )}
      </section>

      {/* Add / Edit Form */}

      {isFormOpen && canEdit && (
        <MaintenanceForm
          key={editingRequest?.id ?? "new"}
          request={editingRequest}
          onSave={handleSave}
          onClose={handleCloseForm}
          saving={saving}
          error={mutationError}
        />
      )}

      {/* View Details Modal */}

      {selectedRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="maintenance-details-title"
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 p-5">
              <div>
                <h2
                  id="maintenance-details-title"
                  className="text-xl font-bold text-[#123B32]"
                >
                  Maintenance Details
                </h2>

                <p className="mt-1 break-all text-xs text-slate-400">
                  {selectedRequest.id}
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  setSelectedRequest(null)
                }
                aria-label="Close details"
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
              >
                <X size={22} />
              </button>
            </div>

            <div className="space-y-5 p-5 sm:p-6">
              <div className="flex h-28 items-center justify-center rounded-xl bg-[#E9F4EF] text-[#1D6B55]">
                <Wrench size={40} />
              </div>

              <div>
                <h3 className="text-xl font-bold text-[#123B32]">
                  {selectedRequest.title}
                </h3>

                <div className="mt-3 flex flex-wrap gap-2">
                  <span
                    className={
                      "rounded-full px-3 py-1 text-xs font-semibold " +
                      statusColors[
                        selectedRequest.status
                      ]
                    }
                  >
                    {selectedRequest.status}
                  </span>

                  <span
                    className={
                      "rounded-full px-3 py-1 text-xs font-semibold " +
                      priorityColors[
                        selectedRequest.priority
                      ]
                    }
                  >
                    {selectedRequest.priority} Priority
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {[
                  {
                    label: "Property",
                    value: selectedRequest.property,
                  },
                  {
                    label: "Unit",
                    value: selectedRequest.unit,
                  },
                  {
                    label: "Category",
                    value: selectedRequest.category,
                  },
                  {
                    label: "Reported Date",
                    value: selectedRequest.reportedDate,
                  },
                  {
                    label: "Assigned Contractor",
                    value:
                      selectedRequest.assignedTo ||
                      "Not assigned",
                  },
                  {
                    label: "Estimated Cost",
                    value:
                      "Rs. " +
                      selectedRequest.estimatedCost.toLocaleString(
                        "en-LK",
                      ),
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
                <h4 className="text-sm font-semibold text-slate-700">
                  Description
                </h4>

                <p className="mt-2 whitespace-pre-wrap wrap-break-word text-sm leading-relaxed text-slate-500">
                  {selectedRequest.description}
                </p>
              </div>

              <div className="flex flex-wrap justify-end gap-3 border-t border-slate-100 pt-5">
                <button
                  type="button"
                  onClick={() =>
                    setSelectedRequest(null)
                  }
                  className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600"
                >
                  Close
                </button>

                {canEdit && (
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() =>
                      handleEdit(selectedRequest)
                    }
                    className="flex items-center gap-2 rounded-xl bg-[#123B32] px-5 py-3 text-sm font-semibold text-white hover:bg-[#1D6B55] disabled:opacity-50"
                  >
                    <Pencil size={16} />

                    Edit Request
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}

      {deletingRequest && canDelete && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
          <div
            role="alertdialog"
            aria-modal="true"
            aria-busy={saving}
            aria-labelledby="delete-request-title"
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-red-600">
              <Trash2 size={28} />
            </div>

            <h2
              id="delete-request-title"
              className="mt-5 text-center text-xl font-bold text-slate-800"
            >
              Delete Maintenance Request?
            </h2>

            <p className="mt-3 text-center text-sm leading-relaxed text-slate-500">
              Are you sure you want to permanently
              delete{" "}
              <strong>
                {deletingRequest.title}
              </strong>
              ? This action cannot be undone.
            </p>

            {mutationError && (
              <div
                role="alert"
                className="mt-4 flex items-center gap-2 rounded-xl bg-red-50 p-3 text-sm text-red-600"
              >
                <AlertCircle
                  size={18}
                  className="shrink-0"
                />

                {mutationError}
              </div>
            )}

            <div className="mt-6 grid grid-cols-2 gap-3">
              <button
                type="button"
                disabled={saving}
                onClick={handleCancelDelete}
                className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={saving}
                onClick={() => void handleDelete()}
                className="flex items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-50"
              >
                {saving && (
                  <LoaderCircle
                    size={17}
                    className="animate-spin"
                  />
                )}

                {saving
                  ? "Deleting..."
                  : "Delete Request"}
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
