export const MAINTENANCE_STATUSES = [
  "Pending",
  "In Progress",
  "Completed",
] as const;

export const MAINTENANCE_PRIORITIES = [
  "Low",
  "Medium",
  "High",
  "Urgent",
] as const;

export const MAINTENANCE_CATEGORIES = [
  "Plumbing",
  "Electrical",
  "Structural",
  "Painting",
  "Cleaning",
  "HVAC",
  "Other",
] as const;

export type MaintenanceStatus =
  (typeof MAINTENANCE_STATUSES)[number];

export type MaintenancePriority =
  (typeof MAINTENANCE_PRIORITIES)[number];

export type MaintenanceCategory =
  (typeof MAINTENANCE_CATEGORIES)[number];

export interface MaintenanceData {
  title: string;

  propertyId: string;

  unitId: string | null;

  category: MaintenanceCategory;

  description: string;

  priority: MaintenancePriority;

  status: MaintenanceStatus;

  reportedDate: string;

  assignedTo: string;

  estimatedCost: number;
}

export type CreateMaintenanceInput =
  MaintenanceData;

export type UpdateMaintenanceInput =
  Partial<MaintenanceData>;

export interface MaintenanceResponse
  extends MaintenanceData {
  id: string;

  property: string;

  unit: string;

  createdAt: Date;

  updatedAt: Date;
}

export interface MaintenanceQuery {
  search?: string;

  propertyId?: string;

  unitId?: string;

  category?: MaintenanceCategory;

  priority?: MaintenancePriority;

  status?: MaintenanceStatus;

  page: number;

  limit: number;
}

export interface MaintenancePagination {
  page: number;

  limit: number;

  total: number;

  totalPages: number;
}

export interface MaintenanceListResponse {
  requests: MaintenanceResponse[];

  pagination: MaintenancePagination;
}