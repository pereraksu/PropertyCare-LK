
import type {
  MaintenanceCategory,
  MaintenancePriority,
  MaintenanceStatus,
} from "../types/maintenance.types";

export const maintenanceCategories: MaintenanceCategory[] = [
  "Plumbing",
  "Electrical",
  "Structural",
  "Painting",
  "Cleaning",
  "HVAC",
  "Other",
];

export const maintenancePriorities: MaintenancePriority[] = [
  "Low",
  "Medium",
  "High",
  "Urgent",
];

export const maintenanceStatuses: MaintenanceStatus[] = [
  "Pending",
  "In Progress",
  "Completed",
];

export const statusColors: Record<
  MaintenanceStatus,
  string
> = {
  Pending:
    "bg-amber-50 text-amber-700",

  "In Progress":
    "bg-blue-50 text-blue-700",

  Completed:
    "bg-emerald-50 text-emerald-700",
};

export const priorityColors: Record<
  MaintenancePriority,
  string
> = {
  Low:
    "bg-slate-100 text-slate-600",

  Medium:
    "bg-blue-50 text-blue-700",

  High:
    "bg-orange-50 text-orange-700",

  Urgent:
    "bg-red-50 text-red-700",
};
