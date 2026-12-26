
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

export interface MaintenanceRequest {
  id: string;
  title: string;
  property: string;
  unit: string;
  category: MaintenanceCategory;
  description: string;
  priority: MaintenancePriority;
  status: MaintenanceStatus;
  reportedDate: string;
  assignedTo: string;
  estimatedCost: number;
}

export type MaintenanceFormData = Omit<
  MaintenanceRequest,
  "id"
>;
