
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

export interface WorkOrder {
  id: string;
  title: string;
  property: string;
  unit: string;
  contractor: string;
  maintenanceId: string;
  quotationId: string;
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

export type WorkOrderFormData = Omit<WorkOrder, "id">;

export const workOrderStatuses: WorkOrderStatus[] = [
  "Pending",
  "In Progress",
  "Completed",
  "Cancelled",
];

export const workOrderPriorities: WorkOrderPriority[] = [
  "Low",
  "Medium",
  "High",
  "Urgent",
];

export const workOrderStatusColors: Record<
  WorkOrderStatus,
  string
> = {
  Pending: "bg-amber-50 text-amber-700",
  "In Progress": "bg-blue-50 text-blue-700",
  Completed: "bg-emerald-50 text-emerald-700",
  Cancelled: "bg-red-50 text-red-700",
};

export const workOrderPriorityColors: Record<
  WorkOrderPriority,
  string
> = {
  Low: "bg-slate-100 text-slate-600",
  Medium: "bg-blue-50 text-blue-600",
  High: "bg-orange-50 text-orange-600",
  Urgent: "bg-red-50 text-red-600",
};

export function formatCurrency(amount: number) {
  return `Rs. ${amount.toLocaleString("en-LK")}`;
}
