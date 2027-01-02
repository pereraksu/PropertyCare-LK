import { useState } from "react";

import {
  Building2,
  Plus,
  Search,
  LayoutGrid,
  List,
  CheckCircle2,
  Clock,
  Wrench,
  X,
  MapPin,
  Trash2,
  LoaderCircle,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

import PropertyCard from "../components/PropertyCard";
import PropertyTable from "../components/PropertyTable";
import PropertyForm from "../components/PropertyForm";

import { useProperties } from "../hooks/useProperties";
import { useAuth } from "../../auth/hooks/useAuth";

import type {
  Property,
  PropertyFormData,
} from "../types/property.types";

export default function PropertiesPage() {
  const { properties, loading, saving, error, fetchProperties,
    addProperty, editProperty, removeProperty } = useProperties();
  const { user } = useAuth();
  const canEdit = user?.role === "admin" || user?.role === "manager";
  const canDelete = user?.role === "admin";
  const [actionError, setActionError] = useState("");

  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const [viewMode, setViewMode] =
    useState<"grid" | "table">("table");

  const [formOpen, setFormOpen] = useState(false);

  const [editingProperty, setEditingProperty] =
    useState<Property | undefined>(undefined);

  const [selectedProperty, setSelectedProperty] =
    useState<Property | null>(null);

  const [deleteId, setDeleteId] =
    useState<string | null>(null);

  const [message, setMessage] = useState("");

  const filteredProperties = properties.filter((property) => {
    const keyword = search.trim().toLowerCase();

    const matchesSearch = [
      property.id,
      property.name,
      property.city,
      property.address,
      property.owner,
    ].some((value) =>
      value.toLowerCase().includes(keyword)
    );

    const matchesType =
      typeFilter === "All" ||
      property.type === typeFilter;

    const matchesStatus =
      statusFilter === "All" ||
      property.status === statusFilter;

    return matchesSearch && matchesType && matchesStatus;
  });

  const stats = [
    {
      title: "Total Properties",
      value: properties.length,
      icon: Building2,
      color: "bg-[#E9F4EF] text-[#123B32]",
    },
    {
      title: "Occupied",
      value: properties.filter(
        (property) => property.status === "Occupied"
      ).length,
      icon: CheckCircle2,
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      title: "Vacant",
      value: properties.filter(
        (property) => property.status === "Vacant"
      ).length,
      icon: Clock,
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "Under Maintenance",
      value: properties.filter(
        (property) => property.status === "Maintenance"
      ).length,
      icon: Wrench,
      color: "bg-amber-50 text-amber-600",
    },
  ];

  function handleAdd() {
    if (!canEdit || saving) return;
    setActionError("");
    setMessage("");
    setEditingProperty(undefined);
    setFormOpen(true);
  }

  function handleEdit(property: Property) {
    if (!canEdit || saving) return;
    setActionError("");
    setMessage("");
    setSelectedProperty(null);
    setEditingProperty(property);
    setFormOpen(true);
  }

  function requestDelete(id: string) {
    if (!canDelete || saving) return;
    setActionError("");
    setMessage("");
    setDeleteId(id);
  }

  async function handleSave(
    data: PropertyFormData,
    includeStatus: boolean,
  ) {
    if (!canEdit || saving) return;
    setActionError("");
    const { status, ...details } = data;
    const update = includeStatus ? { ...details, status } : details;
    const ok = editingProperty
      ? await editProperty(editingProperty.id, update)
      : await addProperty(data);
    if (!ok) {
      setActionError("Unable to save property. Please try again.");
      return;
    }
    setMessage(editingProperty ? "Property updated successfully." : "Property added successfully.");
    setFormOpen(false);
    setEditingProperty(undefined);
  }

  async function handleDelete() {
    if (!deleteId || !canDelete || saving) return;
    setActionError("");
    if (!(await removeProperty(deleteId))) {
      setActionError("Unable to delete property. Please try again.");
      return;
    }
    setDeleteId(null);
    setMessage("Property deleted successfully.");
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
            Properties
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Manage and monitor your property portfolio.
          </p>
        </div>

        <button
          type="button"
          onClick={handleAdd}
          disabled={!canEdit || saving || loading}
          title={!canEdit ? "Admin or manager access required" : undefined}
          className="flex items-center justify-center gap-2 rounded-xl bg-[#123B32] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1D6B55]"
        >
          <Plus size={19} />
          Add Property
        </button>

      </section>

      {/* Success Message */}

      {message && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700"
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 size={19} />
            {message}
          </div>

          <button
            type="button"
            aria-label="Dismiss message"
            onClick={() => setMessage("")}
          >
            <X size={18} />
          </button>
        </div>
      )}

      {error && !formOpen && !deleteId && (
        <div role="alert" className="flex flex-wrap items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={19} />
          <span className="flex-1">{error}</span>
          <button type="button" disabled={saving} onClick={() => void fetchProperties()} className="flex items-center gap-2 font-semibold">
            <RefreshCw size={16} /> Retry
          </button>
        </div>
      )}

      {/* Statistics */}

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between gap-3">

                <div>
                  <p className="text-sm font-medium text-slate-500">
                    {stat.title}
                  </p>

                  <p className="mt-3 text-3xl font-bold text-[#123B32]">
                    {loading || (error && properties.length === 0) ? "—" : stat.value}
                  </p>
                </div>

                <div className={"rounded-xl p-3 " + stat.color}>
                  <Icon size={23} />
                </div>

              </div>
            </div>
          );
        })}

      </section>

      {/* Search and Filters */}

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

        <div className="flex flex-col gap-4 xl:flex-row xl:items-center">

          <div className="relative flex-1">

            <Search
              size={19}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="search"
              aria-label="Search properties"
              placeholder="Search properties..."
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              className="w-full rounded-xl border border-slate-200 py-3 pl-12 pr-4 text-sm outline-none focus:border-[#1D6B55] focus:ring-2 focus:ring-[#E9F4EF]"
            />

          </div>

          <div className="flex flex-wrap items-center gap-3">

            <select
              aria-label="Filter by property type"
              value={typeFilter}
              onChange={(event) =>
                setTypeFilter(event.target.value)
              }
              className="flex-1 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600 outline-none focus:border-[#1D6B55]"
            >
              <option value="All">All Types</option>
              <option>Apartment</option>
              <option>House</option>
              <option>Commercial</option>
              <option>Villa</option>
              <option>Office</option>
            </select>

            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value)
              }
              className="flex-1 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600 outline-none focus:border-[#1D6B55]"
            >
              <option value="All">All Status</option>
              <option>Occupied</option>
              <option>Vacant</option>
              <option>Maintenance</option>
            </select>

            <div className="hidden items-center rounded-xl border border-slate-200 p-1 md:flex">

              <button
                type="button"
                aria-label="Table view"
                aria-pressed={viewMode === "table"}
                onClick={() => setViewMode("table")}
                className={
                  "rounded-lg p-2 " +
                  (viewMode === "table"
                    ? "bg-[#E9F4EF] text-[#123B32]"
                    : "text-slate-400 hover:bg-slate-50")
                }
              >
                <List size={20} />
              </button>

              <button
                type="button"
                aria-label="Grid view"
                aria-pressed={viewMode === "grid"}
                onClick={() => setViewMode("grid")}
                className={
                  "rounded-lg p-2 " +
                  (viewMode === "grid"
                    ? "bg-[#E9F4EF] text-[#123B32]"
                    : "text-slate-400 hover:bg-slate-50")
                }
              >
                <LayoutGrid size={20} />
              </button>

            </div>

          </div>

        </div>

      </section>

      {/* Property Listing Header */}

      <div className="flex flex-wrap items-center justify-between gap-3">

        <div>
          <h2 className="text-lg font-bold text-[#123B32]">
            All Properties
          </h2>

          <p className="mt-1 text-sm text-slate-400">
            {loading ? "Loading properties..." : `${filteredProperties.length} properties found`}
          </p>
        </div>

        {(search ||
          typeFilter !== "All" ||
          statusFilter !== "All") && (
          <button
            type="button"
            onClick={() => {
              setSearch("");
              setTypeFilter("All");
              setStatusFilter("All");
            }}
            className="text-sm font-semibold text-[#1D6B55] hover:underline"
          >
            Clear Filters
          </button>
        )}

      </div>

      {/* Property Listing */}

      {loading ? (
        <div role="status" className="flex min-h-72 items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white text-[#123B32]">
          <LoaderCircle className="animate-spin" size={25} /> Loading properties...
        </div>
      ) : error && properties.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-slate-500">Property data is unavailable. Use Retry above.</div>
      ) : filteredProperties.length === 0 ? (

        <div className="flex min-h-72 flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-6 text-center">

          <div className="rounded-2xl bg-[#E9F4EF] p-5 text-[#123B32]">
            <Building2 size={36} />
          </div>

          <h3 className="mt-5 text-lg font-bold text-slate-700">
            No properties found
          </h3>

          <p className="mt-2 text-sm text-slate-400">
            {properties.length === 0 ? "Add your first property to get started." : "Try changing your search or filters."}
          </p>

        </div>

      ) : (

        <>

          {/* Desktop Table */}

          {viewMode === "table" && (
            <div className="hidden md:block">
              <PropertyTable
                properties={filteredProperties}
                onView={setSelectedProperty}
                onEdit={handleEdit}
                onDelete={requestDelete}
              />
            </div>
          )}

          {/* Responsive Grid */}

          <div
            className={
              "grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3 " +
              (viewMode === "table" ? "md:hidden" : "")
            }
          >
            {filteredProperties.map((property) => (
              <PropertyCard
                key={property.id}
                property={property}
                onView={setSelectedProperty}
                onEdit={handleEdit}
                onDelete={requestDelete}
              />
            ))}
          </div>

        </>

      )}

      {/* Add and Edit Modal */}

      {formOpen && (
        <PropertyForm
          key={editingProperty?.id ?? "new-property"}
          property={editingProperty}
          onSave={handleSave}
          saving={saving}
          error={actionError ? error || actionError : null}
          onClose={() => {
            setFormOpen(false);
            setEditingProperty(undefined);
          }}
        />
      )}

      {/* Property Details Modal */}

      {selectedProperty && (

        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">

          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="property-details-title"
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
          >

            <div className="flex items-center justify-between">

              <h2
                id="property-details-title"
                className="text-xl font-bold text-[#123B32]"
              >
                Property Details
              </h2>

              <button
                type="button"
                aria-label="Close details"
                onClick={() => setSelectedProperty(null)}
                className="rounded-lg p-2 hover:bg-slate-100"
              >
                <X size={22} />
              </button>

            </div>

            <div className="mt-5 flex h-36 items-center justify-center rounded-xl bg-[#E9F4EF] text-[#123B32]">
              <Building2 size={55} />
            </div>

            <h3 className="mt-5 text-xl font-bold text-[#123B32]">
              {selectedProperty.name}
            </h3>

            <p className="mt-2 flex items-center gap-2 text-sm text-slate-500">
              <MapPin size={16} className="shrink-0" />
              {selectedProperty.address}, {selectedProperty.city}
            </p>

            <div className="mt-6 grid grid-cols-2 gap-4">

              {[
                {
                  label: "Property ID",
                  value: selectedProperty.id,
                },
                {
                  label: "Property Type",
                  value: selectedProperty.type,
                },
                {
                  label: "Status",
                  value: selectedProperty.status,
                },
                {
                  label: "Units",
                  value: selectedProperty.units,
                },
                {
                  label: "Owner",
                  value: selectedProperty.owner,
                },
                {
                  label: "Monthly Rent",
                  value:
                    "Rs. " +
                    selectedProperty.monthlyRent.toLocaleString("en-LK"),
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl bg-slate-50 p-4"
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

            <button
              type="button"
              onClick={() => handleEdit(selectedProperty)}
              disabled={!canEdit || saving}
              className="mt-6 w-full rounded-xl bg-[#123B32] py-3 text-sm font-semibold text-white hover:bg-[#1D6B55]"
            >
              Edit Property
            </button>

          </div>

        </div>

      )}

      {/* Delete Confirmation Modal */}

      {deleteId && (

        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">

          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-property-title"
            className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl"
          >

            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-600">
              <Trash2 size={25} />
            </div>

            <h2
              id="delete-property-title"
              className="mt-5 text-center text-xl font-bold text-slate-800"
            >
              Delete Property?
            </h2>

            <p className="mt-3 text-center text-sm text-slate-500">
              Are you sure you want to delete this property?
              This permanently deletes the property from the database.
            </p>

            {actionError && (
              <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error || actionError}</p>
            )}
            <div className="mt-6 grid grid-cols-2 gap-3">

              <button
                type="button"
                disabled={saving}
                onClick={() => setDeleteId(null)}
                className="rounded-xl border border-slate-200 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={saving || !canDelete}
                onClick={() => void handleDelete()}
                className="rounded-xl bg-red-600 py-3 text-sm font-semibold text-white hover:bg-red-700"
              >
                {saving ? "Deleting..." : "Delete"}
              </button>

            </div>

          </div>

        </div>

      )}

      {/* Footer */}

      <footer className="border-t border-slate-200 py-5 text-center text-xs text-slate-400">
        © {new Date().getFullYear()} PropertyCare LK.
        All rights reserved.
      </footer>

    </div>
  );
}
