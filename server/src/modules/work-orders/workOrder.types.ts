
export const WORK_ORDER_STATUSES = [
  "Pending",
  "In Progress",
  "Completed",
  "Cancelled",
] as const;

export const WORK_ORDER_PRIORITIES = [
  "Low",
  "Medium",
  "High",
  "Urgent",
] as const;

export type WorkOrderStatus =
  (typeof WORK_ORDER_STATUSES)[number];

export type WorkOrderPriority =
  (typeof WORK_ORDER_PRIORITIES)[number];

export interface WorkOrderData {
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

export type CreateWorkOrderInput = WorkOrderData;

export type UpdateWorkOrderInput =
  Partial<WorkOrderData>;

export interface WorkOrderResponse
  extends WorkOrderData {
  id: string;

  property: string;
  unit: string;
  contractor: string;
  maintenanceRequest: string;
  quotation: string;

  createdAt: Date;
  updatedAt: Date;
}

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
  workOrders: WorkOrderResponse[];
  pagination: WorkOrderPagination;
}
