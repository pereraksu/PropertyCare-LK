export type MaintenanceStatus =
  | "Pending"
  | "In Progress"
  | "Completed";

export type MaintenancePriority =
  | "Low"
  | "Medium"
  | "High"
  | "Urgent";

export type MaintenanceCategory =
  | "Plumbing"
  | "Electrical"
  | "Structural"
  | "Painting"
  | "Cleaning"
  | "HVAC"
  | "Other";

export interface MaintenanceFormData {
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

export interface MaintenanceRequest
  extends MaintenanceFormData {
  id: string;
  property: string;
  unit: string;
  createdAt?: string;
  updatedAt?: string;
}

export type UpdateMaintenanceData =
  Partial<MaintenanceFormData>;

export interface MaintenanceQuery {
  search?: string;
  propertyId?: string;
  unitId?: string;
  category?: MaintenanceCategory;
  priority?: MaintenancePriority;
  status?: MaintenanceStatus;
  page?: number;
  limit?: number;
}

export interface MaintenancePagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface MaintenanceListResponse {
  requests: MaintenanceRequest[];
  pagination: MaintenancePagination;
}