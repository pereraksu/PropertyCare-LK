import type { WorkOrderStatus } from "../work-orders/workOrder.types.js";
import type { MaintenanceStatus } from "./maintenance.types.js";

// A null result means there are no active linked orders.
// Preserve the existing maintenance status in that case.
export function resolveMaintenanceStatus(
  statuses: readonly WorkOrderStatus[],
): MaintenanceStatus | null {
  const active = statuses.filter((status) => status !== "Cancelled");

  if (active.length === 0) return null;
  if (active.every((status) => status === "Completed")) return "Completed";
  if (active.every((status) => status === "Pending")) return "Pending";

  return "In Progress";
}
