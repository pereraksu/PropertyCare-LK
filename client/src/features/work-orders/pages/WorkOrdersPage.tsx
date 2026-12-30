
import { useState } from "react";

import {
  ClipboardList,
  Plus,
  Search,
  LayoutGrid,
  List,
  RefreshCw,
  Clock,
  Wrench,
  CheckCircle2,
  XCircle,
  Wallet,
  AlertTriangle,
  Loader2,
  X,
  Pencil,
  Trash2,
  FileCheck,
} from "lucide-react";

import { useAuth } from "../../auth/hooks/useAuth";
import { useProperties } from "../../properties/hooks/useProperties";

import { useWorkOrders } from "../hooks/useWorkOrders";

import WorkOrderCard from "../components/WorkOrderCard";
import WorkOrderTable from "../components/WorkOrderTable";
import WorkOrderForm from "../components/WorkOrderForm";

import type {
  WorkOrder,
  WorkOrderFormData,
  WorkOrderStatus,
  WorkOrderPriority,
} from "../types/workOrder.types";

import {
  formatCurrency,
  workOrderStatuses,
  workOrderPriorities,
  workOrderStatusColors,
  workOrderPriorityColors,
} from "../types/workOrder.types";

// FILTER TYPES

type StatusFilter = "All" | WorkOrderStatus;

type PriorityFilter = "All" | WorkOrderPriority;

type OrderTypeFilter =
  | "All"
  | "Direct"
  | "Quotation-based";

type ViewMode = "grid" | "table";

// SHARED STYLES

const selectClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none focus:border-[#1D6B55] focus:ring-2 focus:ring-[#1D6B55]/10";

const primaryButtonClass =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-[#123B32] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#1D6B55] disabled:cursor-not-allowed disabled:opacity-50";

const secondaryButtonClass =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50";

// MAIN PAGE

export default function WorkOrdersPage() {
  // AUTHENTICATION AND PERMISSIONS

  const { user } = useAuth();

  const canEdit =
    user?.role === "admin" ||
    user?.role === "manager";

  const canDelete =
    user?.role === "admin";

  // REAL WORK ORDER DATA

  const {
    workOrders,

    loading,
    fetching,
    saving,

    queryError,
    mutationError,

    clearError,
    fetchWorkOrders,

    addWorkOrder,
    editWorkOrder,
    removeWorkOrder,
  } = useWorkOrders();

  const { properties } = useProperties();

  // FILTER STATES

  const [search, setSearch] = useState("");

  const [statusFilter, setStatusFilter] =
    useState<StatusFilter>("All");

  const [priorityFilter, setPriorityFilter] =
    useState<PriorityFilter>("All");

  const [propertyFilter, setPropertyFilter] =
    useState("All");

  const [orderTypeFilter, setOrderTypeFilter] =
    useState<OrderTypeFilter>("All");

  const [viewMode, setViewMode] =
    useState<ViewMode>("grid");

  // MODAL STATES

  const [showForm, setShowForm] =
    useState(false);

  const [editingWorkOrder, setEditingWorkOrder] =
    useState<WorkOrder | null>(null);

  const [viewingWorkOrder, setViewingWorkOrder] =
    useState<WorkOrder | null>(null);

  const [deletingWorkOrder, setDeletingWorkOrder] =
    useState<WorkOrder | null>(null);

  // STATISTICS

  const totalWorkOrders = workOrders.length;

  const pendingCount = workOrders.filter(
    (item) => item.status === "Pending",
  ).length;

  const inProgressCount = workOrders.filter(
    (item) => item.status === "In Progress",
  ).length;

  const completedCount = workOrders.filter(
    (item) => item.status === "Completed",
  ).length;

  const cancelledCount = workOrders.filter(
    (item) => item.status === "Cancelled",
  ).length;

  const totalEstimatedCost = workOrders.reduce(
    (total, item) => total + item.estimatedCost,
    0,
  );

  const totalActualCost = workOrders.reduce(
    (total, item) => total + item.actualCost,
    0,
  );

  const costVariance =
    totalEstimatedCost - totalActualCost;

  const statistics = [
    {
      label: "Total Work Orders",
      value: totalWorkOrders,
      icon: ClipboardList,
      color: "text-[#1D6B55]",
      background: "bg-[#E9F4EF]",
    },
    {
      label: "Pending",
      value: pendingCount,
      icon: Clock,
      color: "text-amber-600",
      background: "bg-amber-50",
    },
    {
      label: "In Progress",
      value: inProgressCount,
      icon: Wrench,
      color: "text-blue-600",
      background: "bg-blue-50",
    },
    {
      label: "Completed",
      value: completedCount,
      icon: CheckCircle2,
      color: "text-green-600",
      background: "bg-green-50",
    },
    {
      label: "Cancelled",
      value: cancelledCount,
      icon: XCircle,
      color: "text-red-600",
      background: "bg-red-50",
    },
  ];

  // SEARCH AND FILTERING

  const searchTerm = search
    .trim()
    .toLowerCase();

  const filteredWorkOrders =
    workOrders.filter((item) => {
      const searchableText = [
        item.id,
        "#" + item.id.slice(-8),
        item.title,
        item.property,
        item.unit,
        item.contractor,
        item.maintenanceRequest,
        item.quotation,
        item.description,
        item.notes,
        item.priority,
        item.status,
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch =
        !searchTerm ||
        searchableText.includes(searchTerm);

      const matchesStatus =
        statusFilter === "All" ||
        item.status === statusFilter;

      const matchesPriority =
        priorityFilter === "All" ||
        item.priority === priorityFilter;

      const matchesProperty =
        propertyFilter === "All" ||
        item.propertyId === propertyFilter;

      const matchesOrderType =
        orderTypeFilter === "All" ||
        (
          orderTypeFilter === "Direct" &&
          !item.quotationId
        ) ||
        (
          orderTypeFilter === "Quotation-based" &&
          Boolean(item.quotationId)
        );

      return (
        matchesSearch &&
        matchesStatus &&
        matchesPriority &&
        matchesProperty &&
        matchesOrderType
      );
    });

  const hasFilters =
    Boolean(search.trim()) ||
    statusFilter !== "All" ||
    priorityFilter !== "All" ||
    propertyFilter !== "All" ||
    orderTypeFilter !== "All";

  // RESET FILTERS

  function resetFilters() {
    setSearch("");
    setStatusFilter("All");
    setPriorityFilter("All");
    setPropertyFilter("All");
    setOrderTypeFilter("All");
  }

  // ADD WORK ORDER

  function handleAdd() {
    if (!canEdit || saving) return;

    clearError();

    setEditingWorkOrder(null);
    setViewingWorkOrder(null);
    setDeletingWorkOrder(null);

    setShowForm(true);
  }

  // EDIT WORK ORDER

  function handleEdit(workOrder: WorkOrder) {
    if (!canEdit || saving) return;

    clearError();

    setViewingWorkOrder(null);
    setDeletingWorkOrder(null);

    setEditingWorkOrder(workOrder);
    setShowForm(true);
  }

  // VIEW WORK ORDER

  function handleView(workOrder: WorkOrder) {
    if (saving) return;

    clearError();

    setViewingWorkOrder(workOrder);
  }

  // CLOSE FORM

  function handleCloseForm() {
    if (saving) return;

    setShowForm(false);
    setEditingWorkOrder(null);

    clearError();
  }

  // SAVE WORK ORDER

  async function handleSave(
    data: WorkOrderFormData,
  ): Promise<boolean> {
    if (!canEdit || saving) return false;

    const success = editingWorkOrder
      ? await editWorkOrder(
          editingWorkOrder.id,
          data,
        )
      : await addWorkOrder(data);

    if (success) {
      setShowForm(false);
      setEditingWorkOrder(null);

      clearError();
    }

    return success;
  }

  // OPEN DELETE CONFIRMATION

  function handleDelete(workOrder: WorkOrder) {
    if (!canDelete || saving) return;

    clearError();

    setViewingWorkOrder(null);
    setDeletingWorkOrder(workOrder);
  }

  // CONFIRM DELETE

  async function handleConfirmDelete() {
    if (
      !canDelete ||
      !deletingWorkOrder ||
      saving
    ) {
      return;
    }

    const success = await removeWorkOrder(
      deletingWorkOrder.id,
    );

    if (success) {
      setDeletingWorkOrder(null);

      clearError();
    }
  }

  // CANCEL DELETE

  function handleCancelDelete() {
    if (saving) return;

    setDeletingWorkOrder(null);

    clearError();
  }

  // RENDER PAGE

  return (
    <div className="space-y-6">

      {/* PAGE HEADER */}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#123B32] sm:text-3xl">
            Work Orders
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Manage maintenance work, contractors,
            progress and costs.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            disabled={fetching || saving}
            onClick={() => {
              void fetchWorkOrders();
            }}
            className={secondaryButtonClass}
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
              className={primaryButtonClass}
            >
              <Plus size={19} />

              Add Work Order
            </button>
          )}
        </div>
      </div>

      {/* QUERY ERROR */}

      {queryError && (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-3 text-sm text-red-700">
            <AlertTriangle
              size={20}
              className="shrink-0"
            />

            <div>
              <p className="font-semibold">
                Unable to load work orders
              </p>

              <p className="mt-1">
                {queryError}
              </p>

              {workOrders.length > 0 && (
                <p className="mt-1 text-xs">
                  Previously cached records may
                  be displayed.
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            disabled={fetching}
            onClick={() => {
              void fetchWorkOrders();
            }}
            className="rounded-lg border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-red-700 disabled:opacity-50"
          >
            Retry
          </button>
        </div>
      )}

      {/* GLOBAL MUTATION ERROR */}

      {mutationError &&
        !showForm &&
        !deletingWorkOrder && (
          <div
            role="alert"
            className="flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            <span>{mutationError}</span>

            <button
              type="button"
              aria-label="Dismiss error"
              onClick={clearError}
            >
              <X size={18} />
            </button>
          </div>
        )}

      {/* STATISTICS */}

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
        {statistics.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
            >
              <div
                className={`inline-flex rounded-xl p-3 ${stat.background} ${stat.color}`}
              >
                <Icon size={22} />
              </div>

              <p className="mt-3 text-sm text-slate-500">
                {stat.label}
              </p>

              <p className="mt-1 text-2xl font-bold text-[#123B32]">
                {loading ? "—" : stat.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* FINANCIAL OVERVIEW */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-emerald-100 bg-[#F3F8F5] p-5">
          <div className="flex items-center gap-2 text-sm text-[#1D6B55]">
            <Wallet size={18} />

            Total Estimated Cost
          </div>

          <p className="mt-3 wrap-break-word text-2xl font-bold text-[#123B32]">
            {loading
              ? "—"
              : formatCurrency(
                  totalEstimatedCost,
                )}
          </p>

          <p className="mt-1 text-xs text-slate-500">
            Estimated cost of all work orders
          </p>
        </div>

        <div className="rounded-2xl border border-blue-100 bg-blue-50 p-5">
          <div className="flex items-center gap-2 text-sm text-blue-700">
            <Wallet size={18} />

            Total Actual Cost
          </div>

          <p className="mt-3 wrap-break-word text-2xl font-bold text-blue-800">
            {loading
              ? "—"
              : formatCurrency(
                  totalActualCost,
                )}
          </p>

          <p className="mt-1 text-xs text-blue-600">
            Recorded actual work order costs
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <Wallet size={18} />

            Cost Variance
          </div>

          <p
            className={`mt-3 wrap-break-word text-2xl font-bold ${
              costVariance >= 0
                ? "text-[#1D6B55]"
                : "text-red-600"
            }`}
          >
            {loading
              ? "—"
              : formatCurrency(
                  costVariance,
                )}
          </p>

          <p className="mt-1 text-xs text-slate-500">
            Estimated cost minus actual cost
          </p>
        </div>
      </div>

      {/* SEARCH AND FILTERS */}

      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">

        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">

          {/* SEARCH */}

          <div className="relative flex-1">
            <Search
              size={19}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="search"
              aria-label="Search work orders"
              placeholder="Search work orders..."
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              className="w-full rounded-xl border border-slate-200 py-3 pr-4 pl-12 text-sm outline-none focus:border-[#1D6B55] focus:ring-2 focus:ring-[#1D6B55]/10"
            />
          </div>

          {/* GRID / TABLE SWITCH */}

          <div className="flex self-start rounded-xl border border-slate-200 p-1">
            <button
              type="button"
              title="Grid view"
              aria-label="Grid view"
              aria-pressed={viewMode === "grid"}
              onClick={() => setViewMode("grid")}
              className={`rounded-lg p-2.5 transition ${
                viewMode === "grid"
                  ? "bg-[#123B32] text-white"
                  : "text-slate-500 hover:bg-slate-100"
              }`}
            >
              <LayoutGrid size={19} />
            </button>

            <button
              type="button"
              title="Table view"
              aria-label="Table view"
              aria-pressed={viewMode === "table"}
              onClick={() => setViewMode("table")}
              className={`rounded-lg p-2.5 transition ${
                viewMode === "table"
                  ? "bg-[#123B32] text-white"
                  : "text-slate-500 hover:bg-slate-100"
              }`}
            >
              <List size={19} />
            </button>
          </div>
        </div>

        {/* FILTER DROPDOWNS */}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(
                event.target.value as StatusFilter,
              )
            }
            className={selectClass}
          >
            <option value="All">
              All Statuses
            </option>

            {workOrderStatuses.map((status) => (
              <option
                key={status}
                value={status}
              >
                {status}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by priority"
            value={priorityFilter}
            onChange={(event) =>
              setPriorityFilter(
                event.target.value as PriorityFilter,
              )
            }
            className={selectClass}
          >
            <option value="All">
              All Priorities
            </option>

            {workOrderPriorities.map(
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

          <select
            aria-label="Filter by property"
            value={propertyFilter}
            onChange={(event) =>
              setPropertyFilter(
                event.target.value,
              )
            }
            className={selectClass}
          >
            <option value="All">
              All Properties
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

          <select
            aria-label="Filter by work order type"
            value={orderTypeFilter}
            onChange={(event) =>
              setOrderTypeFilter(
                event.target.value as OrderTypeFilter,
              )
            }
            className={selectClass}
          >
            <option value="All">
              All Work Order Types
            </option>

            <option value="Direct">
              Direct
            </option>

            <option value="Quotation-based">
              Quotation-based
            </option>
          </select>
        </div>

        {/* FILTER RESULTS */}

        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm text-slate-500">
            Showing{" "}
            <strong className="text-[#123B32]">
              {filteredWorkOrders.length}
            </strong>{" "}
            of {totalWorkOrders} work orders
          </p>

          {hasFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="flex items-center gap-1 text-sm font-semibold text-[#1D6B55] hover:underline"
            >
              <X size={15} />

              Clear Filters
            </button>
          )}
        </div>
      </div>

      {/* INITIAL LOADING */}

      {loading ? (
        <div
          role="status"
          className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-8"
        >
          <Loader2
            size={36}
            className="animate-spin text-[#1D6B55]"
          />

          <p className="mt-4 text-sm text-slate-500">
            Loading work orders...
          </p>
        </div>
      ) : queryError &&
        workOrders.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          Work orders are currently unavailable.
          Please retry the request.
        </div>
      ) : filteredWorkOrders.length === 0 ? (

        /* EMPTY STATE */

        <div className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
          <div className="rounded-full bg-[#E9F4EF] p-5 text-[#1D6B55]">
            <ClipboardList size={36} />
          </div>

          <h3 className="mt-4 text-lg font-bold text-[#123B32]">
            No work orders found
          </h3>

          <p className="mt-2 text-sm text-slate-500">
            {hasFilters
              ? "Try changing your search or filters."
              : "Work orders will appear here after creation."}
          </p>

          {hasFilters ? (
            <button
              type="button"
              onClick={resetFilters}
              className={`mt-5 ${secondaryButtonClass}`}
            >
              Clear Filters
            </button>
          ) : canEdit ? (
            <button
              type="button"
              disabled={saving}
              onClick={handleAdd}
              className={`mt-5 ${primaryButtonClass}`}
            >
              <Plus size={18} />

              Add Work Order
            </button>
          ) : null}
        </div>
      ) : viewMode === "grid" ? (

        /* GRID VIEW */

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredWorkOrders.map(
            (workOrder) => (
              <WorkOrderCard
                key={workOrder.id}
                workOrder={workOrder}
                onView={handleView}
                onEdit={handleEdit}
                onDelete={handleDelete}
                canEdit={canEdit}
                canDelete={canDelete}
              />
            ),
          )}
        </div>
      ) : (

        /* TABLE VIEW */

        <WorkOrderTable
          workOrders={filteredWorkOrders}
          onView={handleView}
          onEdit={handleEdit}
          onDelete={handleDelete}
          canEdit={canEdit}
          canDelete={canDelete}
        />
      )}

      {/* CREATE / EDIT FORM */}

      {showForm && canEdit && (
        <WorkOrderForm
          key={
            editingWorkOrder?.id ??
            "new-work-order"
          }
          workOrder={editingWorkOrder}
          onSave={handleSave}
          onClose={handleCloseForm}
          saving={saving}
          error={mutationError}
        />
      )}

      {/* VIEW DETAILS MODAL */}

      {viewingWorkOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="work-order-details-title"
            className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
          >

            {/* DETAILS HEADER */}

            <div className="flex items-center justify-between border-b border-slate-200 p-5">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-[#E9F4EF] p-3 text-[#1D6B55]">
                  <ClipboardList size={24} />
                </div>

                <div>
                  <h2
                    id="work-order-details-title"
                    className="text-lg font-bold text-[#123B32]"
                  >
                    Work Order Details
                  </h2>

                  <p
                    title={viewingWorkOrder.id}
                    className="mt-1 text-xs text-slate-400"
                  >
                    #
                    {viewingWorkOrder.id
                      .slice(-8)
                      .toUpperCase()}
                  </p>
                </div>
              </div>

              <button
                type="button"
                aria-label="Close details"
                onClick={() =>
                  setViewingWorkOrder(null)
                }
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
              >
                <X size={22} />
              </button>
            </div>

            {/* DETAILS BODY */}

            <div className="space-y-5 overflow-y-auto p-5 sm:p-6">
              <div>
                <h3 className="wrap-break-word text-xl font-bold text-[#123B32]">
                  {viewingWorkOrder.title}
                </h3>

                <div className="mt-3 flex flex-wrap gap-2">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${workOrderStatusColors[viewingWorkOrder.status]}`}
                  >
                    {viewingWorkOrder.status}
                  </span>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${workOrderPriorityColors[viewingWorkOrder.priority]}`}
                  >
                    {viewingWorkOrder.priority}
                    {" Priority"}
                  </span>

                  <span className="inline-flex items-center gap-1 rounded-full bg-[#E9F4EF] px-3 py-1 text-xs font-medium text-[#1D6B55]">
                    {viewingWorkOrder.quotationId ? (
                      <>
                        <FileCheck size={14} />

                        Quotation-based
                      </>
                    ) : (
                      <>
                        <ClipboardList size={14} />

                        Direct
                      </>
                    )}
                  </span>
                </div>
              </div>

              {/* RELATIONSHIPS */}

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {[
                  {
                    label: "Property",
                    value: viewingWorkOrder.property,
                  },
                  {
                    label: "Unit",
                    value:
                      viewingWorkOrder.unit ||
                      "Common Area",
                  },
                  {
                    label: "Contractor",
                    value:
                      viewingWorkOrder.contractor ||
                      "Not assigned",
                  },
                  {
                    label: "Maintenance Request",
                    value:
                      viewingWorkOrder.maintenanceRequest ||
                      "Not linked",
                  },
                  {
                    label: "Quotation",
                    value:
                      viewingWorkOrder.quotation ||
                      "Not linked",
                  },
                  {
                    label: "Work Order Type",
                    value:
                      viewingWorkOrder.quotationId
                        ? "Quotation-based"
                        : "Direct",
                  },
                  {
                    label: "Start Date",
                    value:
                      viewingWorkOrder.startDate,
                  },
                  {
                    label: "Due Date",
                    value:
                      viewingWorkOrder.dueDate,
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="rounded-xl bg-slate-50 p-4"
                  >
                    <p className="text-xs text-slate-500">
                      {item.label}
                    </p>

                    <p className="mt-2 wrap-break-word text-sm font-semibold text-[#123B32]">
                      {item.value}
                    </p>
                  </div>
                ))}
              </div>

              {/* COST DETAILS */}

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-xl bg-[#F3F8F5] p-4">
                  <p className="text-xs text-slate-500">
                    Estimated Cost
                  </p>

                  <p className="mt-2 wrap-break-word text-lg font-bold text-[#123B32]">
                    {formatCurrency(
                      viewingWorkOrder.estimatedCost,
                    )}
                  </p>
                </div>

                <div className="rounded-xl bg-blue-50 p-4">
                  <p className="text-xs text-blue-600">
                    Actual Cost
                  </p>

                  <p className="mt-2 wrap-break-word text-lg font-bold text-blue-700">
                    {formatCurrency(
                      viewingWorkOrder.actualCost,
                    )}
                  </p>
                </div>

                <div className="rounded-xl bg-slate-50 p-4">
                  <p className="text-xs text-slate-500">
                    Cost Variance
                  </p>

                  <p
                    className={`mt-2 wrap-break-word text-lg font-bold ${
                      viewingWorkOrder.estimatedCost >=
                      viewingWorkOrder.actualCost
                        ? "text-[#1D6B55]"
                        : "text-red-600"
                    }`}
                  >
                    {formatCurrency(
                      viewingWorkOrder.estimatedCost -
                        viewingWorkOrder.actualCost,
                    )}
                  </p>
                </div>
              </div>

              {/* PROGRESS */}

              <div className="rounded-xl bg-[#F3F8F5] p-4">
                <div className="mb-3 flex items-center justify-between">
                  <p className="text-sm font-semibold text-[#123B32]">
                    Work Progress
                  </p>

                  <p className="text-lg font-bold text-[#1D6B55]">
                    {viewingWorkOrder.progress}%
                  </p>
                </div>

                <div
                  role="progressbar"
                  aria-label="Work progress"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={
                    viewingWorkOrder.progress
                  }
                  className="h-3 overflow-hidden rounded-full bg-emerald-100"
                >
                  <div
                    className="h-full rounded-full bg-[#1D6B55]"
                    style={{
                      width: `${Math.min(
                        100,
                        Math.max(
                          0,
                          viewingWorkOrder.progress,
                        ),
                      )}%`,
                    }}
                  />
                </div>
              </div>

              {/* DESCRIPTION */}

              <div>
                <h4 className="mb-2 text-sm font-semibold text-[#123B32]">
                  Description
                </h4>

                <p className="rounded-xl bg-slate-50 p-4 text-sm leading-relaxed whitespace-pre-wrap wrap-break-word text-slate-600">
                  {viewingWorkOrder.description ||
                    "No description provided."}
                </p>
              </div>

              {/* NOTES */}

              <div>
                <h4 className="mb-2 text-sm font-semibold text-[#123B32]">
                  Additional Notes
                </h4>

                <p className="rounded-xl bg-slate-50 p-4 text-sm leading-relaxed whitespace-pre-wrap wrap-break-word text-slate-600">
                  {viewingWorkOrder.notes ||
                    "No additional notes."}
                </p>
              </div>

              {/* RECORD ID */}

              <div className="rounded-xl border border-slate-100 p-4">
                <p className="text-xs text-slate-400">
                  MongoDB Record ID
                </p>

                <p className="mt-1 font-mono text-xs break-all text-slate-600">
                  {viewingWorkOrder.id}
                </p>
              </div>
            </div>

            {/* DETAILS FOOTER */}

            <div className="flex flex-wrap justify-end gap-3 border-t border-slate-200 p-5">
              <button
                type="button"
                onClick={() =>
                  setViewingWorkOrder(null)
                }
                className={secondaryButtonClass}
              >
                Close
              </button>

              {canEdit && (
                <button
                  type="button"
                  disabled={saving}
                  onClick={() =>
                    handleEdit(viewingWorkOrder)
                  }
                  className={primaryButtonClass}
                >
                  <Pencil size={17} />

                  Edit Work Order
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}

      {deletingWorkOrder && canDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-work-order-title"
            aria-describedby="delete-work-order-description"
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="inline-flex rounded-full bg-red-100 p-4 text-red-600">
              <Trash2 size={27} />
            </div>

            <h2
              id="delete-work-order-title"
              className="mt-4 text-xl font-bold text-slate-900"
            >
              Delete Work Order?
            </h2>

            <p
              id="delete-work-order-description"
              className="mt-3 text-sm leading-relaxed text-slate-500"
            >
              Are you sure you want to permanently
              delete{" "}
              <strong className="text-slate-700">
                {deletingWorkOrder.title}
              </strong>
              ? This action cannot be undone.
            </p>

            <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
              This work order will be removed from
              the database. Linked property,
              contractor, maintenance and quotation
              records will not be deleted.
            </div>

            {mutationError && (
              <div
                role="alert"
                className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
              >
                {mutationError}
              </div>
            )}

            <div className="mt-6 flex flex-wrap justify-end gap-3">
              <button
                type="button"
                disabled={saving}
                onClick={handleCancelDelete}
                className={secondaryButtonClass}
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={saving}
                onClick={() => {
                  void handleConfirmDelete();
                }}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving ? (
                  <Loader2
                    size={17}
                    className="animate-spin"
                  />
                ) : (
                  <Trash2 size={17} />
                )}

                {saving
                  ? "Deleting..."
                  : "Delete Work Order"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
