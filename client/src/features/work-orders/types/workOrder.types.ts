
export type WorkOrderStatus =
  | "Pending"
  | "In Progress"
  | "Completed"
  | "Cancelled";

export type WorkOrderPriority =
  | "Low"
  | "Medium"
  | "High"
  | "Urgent";

export interface WorkOrderFormData {
  title: string;

  propertyId: string;
  unitId: string | null;
  contractorId: string | null;
  maintenanceRequestId: string | null;
  quotationId: string | null;

  description: string;

  priority: WorkOrderPriority;
  status: WorkOrderStatus;

  startDate: string;
  dueDate: string;

  estimatedCost: number;
  actualCost: number;
  progress: number;

  notes: string;
}

export interface WorkOrder
  extends WorkOrderFormData {
  id: string;

  property: string;
  unit: string;
  contractor: string;
  maintenanceRequest: string;
  quotation: string;

  createdAt?: string;
  updatedAt?: string;
}

export type UpdateWorkOrderData =
  Partial<WorkOrderFormData>;

export interface WorkOrderQuery {
  search?: string;

  propertyId?: string;
  unitId?: string;
  contractorId?: string;
  maintenanceRequestId?: string;
  quotationId?: string;

  priority?: WorkOrderPriority;
  status?: WorkOrderStatus;

  page?: number;
  limit?: number;
}

export interface WorkOrderPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface WorkOrderListResponse {
  workOrders: WorkOrder[];
  pagination: WorkOrderPagination;
}


// WORK ORDER STATUS OPTIONS

export const workOrderStatuses: WorkOrderStatus[] = [
  "Pending",
  "In Progress",
  "Completed",
  "Cancelled",
];

// WORK ORDER PRIORITY OPTIONS

export const workOrderPriorities: WorkOrderPriority[] = [
  "Low",
  "Medium",
  "High",
  "Urgent",
];

// STATUS COLORS

export const workOrderStatusColors: Record<
  WorkOrderStatus,
  string
> = {
  Pending: "bg-yellow-100 text-yellow-700",
  "In Progress": "bg-blue-100 text-blue-700",
  Completed: "bg-green-100 text-green-700",
  Cancelled: "bg-red-100 text-red-700",
};

// PRIORITY COLORS

export const workOrderPriorityColors: Record<
  WorkOrderPriority,
  string
> = {
  Low: "bg-gray-100 text-gray-700",
  Medium: "bg-blue-100 text-blue-700",
  High: "bg-orange-100 text-orange-700",
  Urgent: "bg-red-100 text-red-700",
};

// CURRENCY FORMATTER

export function formatCurrency(
  amount: number,
): string {
  return new Intl.NumberFormat("en-LK", {
    style: "currency",
    currency: "LKR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}
