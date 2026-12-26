import { useEffect, useState } from "react";

import {
  Building2,
  CheckCircle2,
  Clock,
  Wrench,
  Plus,
  Search,
  LayoutGrid,
  List,
  X,
  Trash2,
  AlertTriangle,
  Pencil,
} from "lucide-react";

import UnitCard from "../components/UnitCard";
import UnitTable from "../components/UnitTable";
import UnitForm from "../components/UnitForm";

import {
  mockUnits,
  propertyOptions,
} from "../data/mockUnits";

import type {
  Unit,
  UnitFormData,
} from "../types/unit.types";

const STORAGE_KEY = "propertycare-lk-units";

function loadUnits(): Unit[] {
  try {
    const savedUnits = localStorage.getItem(STORAGE_KEY);

    if (savedUnits) {
      const parsed: unknown = JSON.parse(savedUnits);

      if (Array.isArray(parsed)) {
        return parsed as Unit[];
      }
    }
  } catch {
    return mockUnits;
  }

  return mockUnits;
}

export default function UnitsPage() {
  const [units, setUnits] = useState<Unit[]>(loadUnits);

  const [search, setSearch] = useState("");
  const [propertyFilter, setPropertyFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const [viewMode, setViewMode] = useState<"grid" | "table">(
    "grid",
  );

  const [formOpen, setFormOpen] = useState(false);

  const [editingUnit, setEditingUnit] =
    useState<Unit | null>(null);

  const [selectedUnit, setSelectedUnit] =
    useState<Unit | null>(null);

  const [deletingUnit, setDeletingUnit] =
    useState<Unit | null>(null);

  const [notification, setNotification] = useState("");
  const [storageError, setStorageError] = useState("");

  function saveUnits(updatedUnits: Unit[]) {
    setUnits(updatedUnits);

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedUnits));
      setStorageError("");
    } catch {
      setStorageError(
        "Changes could not be saved to browser storage.",
      );
    }
  }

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
        setFormOpen(false);
        setEditingUnit(null);
        setSelectedUnit(null);
        setDeletingUnit(null);
      }
    }

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const occupiedCount = units.filter(
    (unit) => unit.status === "Occupied",
  ).length;

  const vacantCount = units.filter(
    (unit) => unit.status === "Vacant",
  ).length;

  const maintenanceCount = units.filter(
    (unit) => unit.status === "Maintenance",
  ).length;

  const stats = [
    {
      title: "Total Units",
      value: units.length,
      icon: Building2,
      color: "bg-[#E9F4EF] text-[#123B32]",
    },
    {
      title: "Occupied",
      value: occupiedCount,
      icon: CheckCircle2,
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      title: "Vacant",
      value: vacantCount,
      icon: Clock,
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "Under Maintenance",
      value: maintenanceCount,
      icon: Wrench,
      color: "bg-amber-50 text-amber-600",
    },
  ];

  const filteredUnits = units.filter((unit) => {
    const query = search.trim().toLowerCase();

    const matchesSearch = [
      unit.id,
      unit.unitNumber,
      unit.propertyName,
      unit.tenantName,
      unit.type,
    ].some((value) =>
      value.toLowerCase().includes(query),
    );

    const matchesProperty =
      propertyFilter === "All" ||
      unit.propertyName === propertyFilter;

    const matchesType =
      typeFilter === "All" ||
      unit.type === typeFilter;

    const matchesStatus =
      statusFilter === "All" ||
      unit.status === statusFilter;

    return (
      matchesSearch &&
      matchesProperty &&
      matchesType &&
      matchesStatus
    );
  });

  function handleAdd() {
    setEditingUnit(null);
    setFormOpen(true);
  }

  function handleEdit(unit: Unit) {
    setSelectedUnit(null);
    setEditingUnit(unit);
    setFormOpen(true);
  }

  function handleCloseForm() {
    setFormOpen(false);
    setEditingUnit(null);
  }

  function handleSave(data: UnitFormData) {
    if (editingUnit) {
      const updatedUnits = units.map((unit) =>
        unit.id === editingUnit.id
          ? { ...data, id: editingUnit.id }
          : unit,
      );

      saveUnits(updatedUnits);
      setNotification("Unit updated successfully.");
    } else {
      const newUnit: Unit = {
        ...data,
        id: "UNT-" + crypto.randomUUID().slice(0, 8).toUpperCase(),
      };

      saveUnits([newUnit, ...units]);
      setNotification("Unit added successfully.");
    }

    handleCloseForm();
  }

  function handleDelete() {
    if (!deletingUnit) return;

    const updatedUnits = units.filter(
      (unit) => unit.id !== deletingUnit.id,
    );

    saveUnits(updatedUnits);
    setDeletingUnit(null);
    setSelectedUnit(null);
    setNotification("Unit deleted successfully.");
  }

  function resetFilters() {
    setSearch("");
    setPropertyFilter("All");
    setTypeFilter("All");
    setStatusFilter("All");
  }

  const filterClass =
    "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600 outline-none focus:border-[#1D6B55]";

  return (
    <div className="space-y-7">
      {/* Notification */}

      {notification && (
        <div
          role="status"
          className="fixed right-4 top-24 z-50 flex max-w-[90vw] items-center gap-3 rounded-xl border border-emerald-200 bg-white p-4 text-sm font-medium text-emerald-700 shadow-lg"
        >
          <CheckCircle2 size={21} />
          {notification}

          <button
            type="button"
            aria-label="Dismiss notification"
            onClick={() => setNotification("")}
            className="ml-2 text-slate-400"
          >
            <X size={18} />
          </button>
        </div>
      )}

      {storageError && (
        <div
          role="alert"
          className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-700"
        >
          {storageError}
        </div>
      )}

      {/* Page Header */}

      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-2 text-sm font-medium text-[#1D6B55]">
            Property Management
          </p>

          <h1 className="text-2xl font-bold tracking-tight text-[#123B32] md:text-3xl">
            Units
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Manage and monitor your property units.
          </p>
        </div>

        <button
          type="button"
          onClick={handleAdd}
          className="flex items-center justify-center gap-2 rounded-xl bg-[#123B32] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1D6B55]"
        >
          <Plus size={19} />
          Add Unit
        </button>
      </section>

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
                  {stat.value}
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
          <div className="relative xl:col-span-2">
            <Search
              size={19}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="search"
              aria-label="Search units"
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder="Search units..."
              className="w-full rounded-xl border border-slate-200 py-3 pr-4 pl-11 text-sm outline-none focus:border-[#1D6B55]"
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
            aria-label="Filter by unit type"
            value={typeFilter}
            onChange={(event) =>
              setTypeFilter(event.target.value)
            }
            className={filterClass}
          >
            <option value="All">All Types</option>
            <option value="Apartment">Apartment</option>
            <option value="Room">Room</option>
            <option value="Office">Office</option>
            <option value="Shop">Shop</option>
            <option value="Studio">Studio</option>
            <option value="House">House</option>
            <option value="Other">Other</option>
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
            <option value="Occupied">Occupied</option>
            <option value="Vacant">Vacant</option>
            <option value="Maintenance">
              Maintenance
            </option>
          </select>
        </div>

        {(search ||
          propertyFilter !== "All" ||
          typeFilter !== "All" ||
          statusFilter !== "All") && (
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 text-sm font-semibold text-[#1D6B55] hover:underline"
          >
            Clear Filters
          </button>
        )}
      </section>

      {/* Units List Header */}

      <section className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[#123B32]">
            All Units
          </h2>

          <p className="mt-1 text-sm text-slate-400">
            {filteredUnits.length} units found
          </p>
        </div>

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
      </section>

      {/* Units Content */}

      {filteredUnits.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center shadow-sm">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#E9F4EF] text-[#1D6B55]">
            <Building2 size={30} />
          </div>

          <h3 className="mt-5 text-lg font-bold text-[#123B32]">
            No units found
          </h3>

          <p className="mt-2 text-sm text-slate-400">
            Try changing your filters or add a new unit.
          </p>

          <button
            type="button"
            onClick={resetFilters}
            className="mt-5 rounded-xl bg-[#123B32] px-5 py-3 text-sm font-semibold text-white"
          >
            Clear Filters
          </button>
        </div>
      ) : viewMode === "grid" ? (
        <section className="grid grid-cols-1 gap-5 md:grid-cols-2 2xl:grid-cols-3">
          {filteredUnits.map((unit) => (
            <UnitCard
              key={unit.id}
              unit={unit}
              onView={setSelectedUnit}
              onEdit={handleEdit}
              onDelete={setDeletingUnit}
            />
          ))}
        </section>
      ) : (
        <UnitTable
          units={filteredUnits}
          onView={setSelectedUnit}
          onEdit={handleEdit}
          onDelete={setDeletingUnit}
        />
      )}

      {/* Add and Edit Form */}

      {formOpen && (
        <UnitForm
          key={editingUnit?.id ?? "new-unit"}
          unit={editingUnit ?? undefined}
          existingUnits={units}
          onSubmit={handleSave}
          onClose={handleCloseForm}
        />
      )}

      {/* Unit Details Modal */}

      {selectedUnit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="unit-details-title"
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 p-5">
              <div>
                <h2
                  id="unit-details-title"
                  className="text-xl font-bold text-[#123B32]"
                >
                  Unit Details
                </h2>

                <p className="mt-1 text-xs text-slate-400">
                  {selectedUnit.id}
                </p>
              </div>

              <button
                type="button"
                aria-label="Close details"
                onClick={() => setSelectedUnit(null)}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
              >
                <X size={22} />
              </button>
            </div>

            <div className="space-y-5 p-5">
              <div className="flex h-32 items-center justify-center rounded-xl bg-[#E9F4EF] text-[#1D6B55]">
                <Building2 size={45} />
              </div>

              <div>
                <h3 className="text-xl font-bold text-[#123B32]">
                  Unit {selectedUnit.unitNumber}
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  {selectedUnit.propertyName}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {[
                  {
                    label: "Unit Type",
                    value: selectedUnit.type,
                  },
                  {
                    label: "Floor",
                    value: selectedUnit.floor,
                  },
                  {
                    label: "Bedrooms",
                    value: selectedUnit.bedrooms,
                  },
                  {
                    label: "Bathrooms",
                    value: selectedUnit.bathrooms,
                  },
                  {
                    label: "Area",
                    value:
                      selectedUnit.area.toLocaleString() +
                      " sqft",
                  },
                  {
                    label: "Status",
                    value: selectedUnit.status,
                  },
                  {
                    label: "Tenant",
                    value:
                      selectedUnit.tenantName ||
                      "Not assigned",
                  },
                  {
                    label: "Monthly Rent",
                    value:
                      "Rs. " +
                      selectedUnit.monthlyRent.toLocaleString(
                        "en-LK",
                      ),
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="rounded-xl bg-slate-50 p-3"
                  >
                    <p className="text-xs text-slate-400">
                      {item.label}
                    </p>

                    <p className="mt-1 wrap-break-word text-sm font-semibold text-slate-700">
                      {item.value}
                    </p>
                  </div>
                ))}
              </div>

              <div>
                <p className="text-sm font-semibold text-slate-700">
                  Description
                </p>

                <p className="mt-2 wrap-break-word text-sm leading-relaxed text-slate-500">
                  {selectedUnit.description ||
                    "No description available."}
                </p>
              </div>

              <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
                <button
                  type="button"
                  onClick={() => setSelectedUnit(null)}
                  className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600"
                >
                  Close
                </button>

                <button
                  type="button"
                  onClick={() => handleEdit(selectedUnit)}
                  className="flex items-center gap-2 rounded-xl bg-[#123B32] px-4 py-3 text-sm font-semibold text-white"
                >
                  <Pencil size={16} />
                  Edit Unit
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}

      {deletingUnit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-unit-title"
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600">
              <AlertTriangle size={27} />
            </div>

            <h2
              id="delete-unit-title"
              className="mt-5 text-xl font-bold text-slate-800"
            >
              Delete Unit?
            </h2>

            <p className="mt-3 text-sm leading-relaxed text-slate-500">
              Are you sure you want to delete unit{" "}
              <strong className="text-slate-700">
                {deletingUnit.unitNumber}
              </strong>{" "}
              from {deletingUnit.propertyName}?
              This action cannot be undone.
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeletingUnit(null)}
                className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleDelete}
                className="flex items-center gap-2 rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white hover:bg-red-700"
              >
                <Trash2 size={17} />
                Delete Unit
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
