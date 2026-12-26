
import { useEffect, useState } from "react";

import {
  ClipboardList,
  Plus,
  Search,
  Clock,
  Wrench,
  CheckCircle2,
  XCircle,
  Wallet,
  LayoutGrid,
  List,
  X,
  Trash2,
  AlertTriangle,
  Pencil,
} from "lucide-react";

import WorkOrderCard from "../components/WorkOrderCard";
import WorkOrderTable from "../components/WorkOrderTable";
import WorkOrderForm from "../components/WorkOrderForm";

import { mockWorkOrders } from "../data/mockWorkOrders";

import type {
  WorkOrder,
  WorkOrderFormData,
} from "../types/workOrder.types";

import {
  formatCurrency,
  workOrderStatuses,
  workOrderPriorities,
  workOrderStatusColors,
  workOrderPriorityColors,
} from "../types/workOrder.types";

const STORAGE_KEY = "propertycare-work-orders";

const filterClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600 outline-none focus:border-[#1D6B55]";

function loadWorkOrders(): WorkOrder[] {
  try {
    const savedData = localStorage.getItem(STORAGE_KEY);

    if (savedData) {
      const parsed: unknown = JSON.parse(savedData);

      if (Array.isArray(parsed)) {
        return parsed as WorkOrder[];
      }
    }
  } catch {
    return mockWorkOrders;
  }

  return mockWorkOrders;
}

export default function WorkOrdersPage() {
  const [workOrders, setWorkOrders] =
    useState<WorkOrder[]>(loadWorkOrders);

  const [search, setSearch] = useState("");
  const [propertyFilter, setPropertyFilter] = useState("All");
  const [contractorFilter, setContractorFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const [viewMode, setViewMode] =
    useState<"grid" | "table">("grid");

  const [isFormOpen, setIsFormOpen] = useState(false);

  const [editingWorkOrder, setEditingWorkOrder] =
    useState<WorkOrder | null>(null);

  const [selectedWorkOrder, setSelectedWorkOrder] =
    useState<WorkOrder | null>(null);

  const [deletingWorkOrder, setDeletingWorkOrder] =
    useState<WorkOrder | null>(null);

  const [notification, setNotification] = useState("");
  const [storageError, setStorageError] = useState("");

  useEffect(() => {
    if (!notification) return;

    const timer = window.setTimeout(() => {
      setNotification("");
    }, 3500);

    return () => window.clearTimeout(timer);
  }, [notification]);

  useEffect(() => {
    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsFormOpen(false);
        setEditingWorkOrder(null);
        setSelectedWorkOrder(null);
        setDeletingWorkOrder(null);
      }
    }

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, []);

  function saveWorkOrders(updatedWorkOrders: WorkOrder[]) {
    setWorkOrders(updatedWorkOrders);

    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(updatedWorkOrders),
      );

      setStorageError("");
      return true;
    } catch {
      setStorageError(
        "Changes are visible but could not be saved to browser storage.",
      );

      return false;
    }
  }

  function handleAdd() {
    setEditingWorkOrder(null);
    setSelectedWorkOrder(null);
    setIsFormOpen(true);
  }

  function handleEdit(workOrder: WorkOrder) {
    setSelectedWorkOrder(null);
    setEditingWorkOrder(workOrder);
    setIsFormOpen(true);
  }

  function handleCloseForm() {
    setIsFormOpen(false);
    setEditingWorkOrder(null);
  }

  function handleSave(data: WorkOrderFormData) {
    if (editingWorkOrder) {
      const updatedWorkOrders = workOrders.map((workOrder) =>
        workOrder.id === editingWorkOrder.id
          ? { ...data, id: editingWorkOrder.id }
          : workOrder,
      );

      const saved = saveWorkOrders(updatedWorkOrders);

      if (saved) {
        setNotification("Work order updated successfully.");
      }
    } else {
      const newWorkOrder: WorkOrder = {
        ...data,
        id:
          "WO-" +
          crypto.randomUUID().slice(0, 8).toUpperCase(),
      };

      const saved = saveWorkOrders([
        newWorkOrder,
        ...workOrders,
      ]);

      if (saved) {
        setNotification("Work order added successfully.");
      }
    }

    handleCloseForm();
  }

  function handleDelete() {
    if (!deletingWorkOrder) return;

    const updatedWorkOrders = workOrders.filter(
      (workOrder) => workOrder.id !== deletingWorkOrder.id,
    );

    const saved = saveWorkOrders(updatedWorkOrders);

    setDeletingWorkOrder(null);
    setSelectedWorkOrder(null);

    if (saved) {
      setNotification("Work order deleted successfully.");
    }
  }

  function clearFilters() {
    setSearch("");
    setPropertyFilter("All");
    setContractorFilter("All");
    setPriorityFilter("All");
    setStatusFilter("All");
  }

  const properties = Array.from(
    new Set(workOrders.map((workOrder) => workOrder.property)),
  ).sort();

  const contractors = Array.from(
    new Set(
      workOrders
        .map((workOrder) => workOrder.contractor)
        .filter(Boolean),
    ),
  ).sort();

  const filteredWorkOrders = workOrders.filter((workOrder) => {
    const query = search.trim().toLowerCase();

    const matchesSearch = [
      workOrder.id,
      workOrder.title,
      workOrder.property,
      workOrder.unit,
      workOrder.contractor,
      workOrder.maintenanceId,
      workOrder.quotationId,
      workOrder.description,
    ].some((value) => value.toLowerCase().includes(query));

    const matchesProperty =
      propertyFilter === "All" ||
      workOrder.property === propertyFilter;

    const matchesContractor =
      contractorFilter === "All" ||
      workOrder.contractor === contractorFilter;

    const matchesPriority =
      priorityFilter === "All" ||
      workOrder.priority === priorityFilter;

    const matchesStatus =
      statusFilter === "All" ||
      workOrder.status === statusFilter;

    return (
      matchesSearch &&
      matchesProperty &&
      matchesContractor &&
      matchesPriority &&
      matchesStatus
    );
  });

  const hasFilters =
    search !== "" ||
    propertyFilter !== "All" ||
    contractorFilter !== "All" ||
    priorityFilter !== "All" ||
    statusFilter !== "All";

  const totalEstimatedCost = workOrders.reduce(
    (total, workOrder) => total + workOrder.estimatedCost,
    0,
  );

  const totalActualCost = workOrders.reduce(
    (total, workOrder) => total + workOrder.actualCost,
    0,
  );

  const stats = [
    {
      title: "Total Work Orders",
      value: workOrders.length,
      icon: ClipboardList,
      color: "bg-[#E9F4EF] text-[#123B32]",
    },
    {
      title: "Pending",
      value: workOrders.filter(
        (item) => item.status === "Pending",
      ).length,
      icon: Clock,
      color: "bg-amber-50 text-amber-600",
    },
    {
      title: "In Progress",
      value: workOrders.filter(
        (item) => item.status === "In Progress",
      ).length,
      icon: Wrench,
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "Completed",
      value: workOrders.filter(
        (item) => item.status === "Completed",
      ).length,
      icon: CheckCircle2,
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      title: "Cancelled",
      value: workOrders.filter(
        (item) => item.status === "Cancelled",
      ).length,
      icon: XCircle,
      color: "bg-red-50 text-red-600",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-2 text-sm font-medium text-[#1D6B55]">
            Property Management
          </p>

          <h1 className="text-2xl font-bold tracking-tight text-[#123B32] md:text-3xl">
            Work Orders
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Manage, assign and track property work orders.
          </p>
        </div>

        <button
          type="button"
          onClick={handleAdd}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#123B32] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1D6B55] sm:w-auto"
        >
          <Plus size={19} />
          Add Work Order
        </button>
      </section>

      {/* Notifications */}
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

      {storageError && (
        <div
          role="alert"
          className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          <AlertTriangle size={20} />
          {storageError}
        </div>
      )}

      {/* Statistics */}
      <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-5">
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

                <h2 className="mt-3 text-3xl font-bold text-[#123B32]">
                  {stat.value}
                </h2>
              </div>

              <div className={`rounded-xl p-3 ${stat.color}`}>
                <Icon size={23} />
              </div>
            </div>
          );
        })}
      </section>

      {/* Cost Overview */}
      <section className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div>
            <p className="text-sm font-medium text-slate-500">
              Total Estimated Cost
            </p>

            <h2 className="mt-2 text-2xl font-bold text-[#123B32]">
              {formatCurrency(totalEstimatedCost)}
            </h2>

            <p className="mt-2 text-xs text-slate-400">
              Estimated value of all work orders
            </p>
          </div>

          <div className="rounded-xl bg-[#E9F4EF] p-3 text-[#1D6B55]">
            <Wallet size={24} />
          </div>
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div>
            <p className="text-sm font-medium text-slate-500">
              Total Actual Cost
            </p>

            <h2 className="mt-2 text-2xl font-bold text-emerald-600">
              {formatCurrency(totalActualCost)}
            </h2>

            <p className="mt-2 text-xs text-slate-400">
              Recorded costs across all work orders
            </p>
          </div>

          <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
            <Wallet size={24} />
          </div>
        </div>
      </section>

      {/* Search and Filters */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-5">
          <div className="relative">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="search"
              aria-label="Search work orders"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search work orders..."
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

            {properties.map((property) => (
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

            {contractors.map((contractor) => (
              <option key={contractor} value={contractor}>
                {contractor}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by priority"
            value={priorityFilter}
            onChange={(event) =>
              setPriorityFilter(event.target.value)
            }
            className={filterClass}
          >
            <option value="All">All Priorities</option>

            {workOrderPriorities.map((priority) => (
              <option key={priority} value={priority}>
                {priority}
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

            {workOrderStatuses.map((status) => (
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

      {/* Work Orders List */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-[#123B32]">
              All Work Orders
            </h2>

            <p className="mt-1 text-sm text-slate-400">
              {filteredWorkOrders.length}{" "}
              {filteredWorkOrders.length === 1
                ? "work order"
                : "work orders"}{" "}
              found
            </p>
          </div>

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

        {filteredWorkOrders.length === 0 ? (
          <div className="flex flex-col items-center rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">
            <div className="rounded-2xl bg-[#E9F4EF] p-5 text-[#1D6B55]">
              <ClipboardList size={38} />
            </div>

            <h3 className="mt-5 text-lg font-bold text-[#123B32]">
              No work orders found
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              {hasFilters
                ? "Try changing your search or filters."
                : "Create your first work order to get started."}
            </p>

            <button
              type="button"
              onClick={hasFilters ? clearFilters : handleAdd}
              className="mt-5 rounded-xl bg-[#123B32] px-5 py-3 text-sm font-semibold text-white hover:bg-[#1D6B55]"
            >
              {hasFilters ? "Clear Filters" : "Add Work Order"}
            </button>
          </div>
        ) : viewMode === "grid" ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 2xl:grid-cols-3">
            {filteredWorkOrders.map((workOrder) => (
              <WorkOrderCard
                key={workOrder.id}
                workOrder={workOrder}
                onView={setSelectedWorkOrder}
                onEdit={handleEdit}
                onDelete={setDeletingWorkOrder}
              />
            ))}
          </div>
        ) : (
          <WorkOrderTable
            workOrders={filteredWorkOrders}
            onView={setSelectedWorkOrder}
            onEdit={handleEdit}
            onDelete={setDeletingWorkOrder}
          />
        )}
      </section>

      {/* Add / Edit Form */}
      {isFormOpen && (
        <WorkOrderForm
          key={editingWorkOrder?.id ?? "new"}
          workOrder={editingWorkOrder}
          onSave={handleSave}
          onClose={handleCloseForm}
        />
      )}

      {/* View Details Modal */}
      {selectedWorkOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="work-order-details-title"
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-200 p-5 sm:p-6">
              <div>
                <p className="text-xs text-slate-400">
                  {selectedWorkOrder.id}
                </p>

                <h2
                  id="work-order-details-title"
                  className="mt-1 text-xl font-bold text-[#123B32]"
                >
                  Work Order Details
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setSelectedWorkOrder(null)}
                aria-label="Close details"
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
              >
                <X size={22} />
              </button>
            </div>

            <div className="space-y-6 p-5 sm:p-6">
              <div className="rounded-2xl bg-[#E9F4EF] p-5">
                <ClipboardList
                  size={32}
                  className="text-[#1D6B55]"
                />

                <h3 className="mt-3 text-xl font-bold text-[#123B32]">
                  {selectedWorkOrder.title}
                </h3>

                <div className="mt-3 flex flex-wrap gap-2">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${workOrderStatusColors[selectedWorkOrder.status]}`}
                  >
                    {selectedWorkOrder.status}
                  </span>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${workOrderPriorityColors[selectedWorkOrder.priority]}`}
                  >
                    {selectedWorkOrder.priority} Priority
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {[
                  {
                    label: "Property",
                    value: selectedWorkOrder.property,
                  },
                  {
                    label: "Unit",
                    value: selectedWorkOrder.unit,
                  },
                  {
                    label: "Assigned Contractor",
                    value: selectedWorkOrder.contractor,
                  },
                  {
                    label: "Maintenance Reference",
                    value: selectedWorkOrder.maintenanceId,
                  },
                  {
                    label: "Quotation Reference",
                    value: selectedWorkOrder.quotationId,
                  },
                  {
                    label: "Start Date",
                    value: selectedWorkOrder.startDate,
                  },
                  {
                    label: "Due Date",
                    value: selectedWorkOrder.dueDate,
                  },
                  {
                    label: "Priority",
                    value: selectedWorkOrder.priority,
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="rounded-xl bg-slate-50 p-4"
                  >
                    <p className="text-xs text-slate-400">
                      {item.label}
                    </p>

                    <p className="mt-2 font-semibold wrap-break-word text-slate-700">
                      {item.value || "Not specified"}
                    </p>
                  </div>
                ))}
              </div>

              <div>
                <h3 className="text-sm font-semibold text-slate-700">
                  Description
                </h3>

                <p className="mt-2 whitespace-pre-wrap wrap-break-word text-sm leading-relaxed text-slate-500">
                  {selectedWorkOrder.description ||
                    "No description provided."}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-xl bg-[#F3F8F5] p-4">
                  <p className="text-xs text-slate-500">
                    Estimated Cost
                  </p>

                  <p className="mt-2 text-xl font-bold text-[#123B32]">
                    {formatCurrency(
                      selectedWorkOrder.estimatedCost,
                    )}
                  </p>
                </div>

                <div className="rounded-xl bg-blue-50 p-4">
                  <p className="text-xs text-blue-600">
                    Actual Cost
                  </p>

                  <p className="mt-2 text-xl font-bold text-blue-700">
                    {formatCurrency(
                      selectedWorkOrder.actualCost,
                    )}
                  </p>
                </div>
              </div>

              <div>
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-slate-700">
                    Work Progress
                  </h3>

                  <span className="font-bold text-[#123B32]">
                    {selectedWorkOrder.progress}%
                  </span>
                </div>

                <div
                  role="progressbar"
                  aria-label="Work progress"
                  aria-valuenow={selectedWorkOrder.progress}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  className="h-3 overflow-hidden rounded-full bg-slate-100"
                >
                  <div
                    className="h-full rounded-full bg-[#1D6B55]"
                    style={{
                      width: `${selectedWorkOrder.progress}%`,
                    }}
                  />
                </div>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-slate-700">
                  Additional Notes
                </h3>

                <p className="mt-2 whitespace-pre-wrap wrap-break-word text-sm leading-relaxed text-slate-500">
                  {selectedWorkOrder.notes ||
                    "No additional notes."}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap justify-end gap-3 border-t border-slate-200 p-5">
              <button
                type="button"
                onClick={() => setSelectedWorkOrder(null)}
                className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                Close
              </button>

              <button
                type="button"
                onClick={() => handleEdit(selectedWorkOrder)}
                className="flex items-center gap-2 rounded-xl bg-[#123B32] px-5 py-3 text-sm font-semibold text-white hover:bg-[#1D6B55]"
              >
                <Pencil size={16} />
                Edit Work Order
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deletingWorkOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-work-order-title"
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-red-600">
              <Trash2 size={28} />
            </div>

            <h2
              id="delete-work-order-title"
              className="mt-5 text-center text-xl font-bold text-slate-800"
            >
              Delete Work Order?
            </h2>

            <p className="mt-3 text-center text-sm leading-relaxed text-slate-500">
              Are you sure you want to delete{" "}
              <strong>{deletingWorkOrder.title}</strong>?
              This action cannot be undone.
            </p>

            <div className="mt-6 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setDeletingWorkOrder(null)}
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
