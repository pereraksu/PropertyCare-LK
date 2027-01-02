import type { ClientSession } from "mongoose";

import Maintenance from "./maintenance.model.js";
import WorkOrder from "../work-orders/workOrder.model.js";

import type {
  MaintenancePriority,
  MaintenanceStatus,
} from "./maintenance.types.js";
import type { WorkOrderStatus } from "../work-orders/workOrder.types.js";

import { ApiError } from "../../utils/ApiError.js";
import { notifyManagement } from "../notifications/notification.events.js";
import { resolveMaintenanceStatus } from "./maintenanceStatus.rules.js";

interface MaintenanceStatusChange {
  id: string;
  title: string;
  priority: MaintenancePriority;
  from: MaintenanceStatus;
  to: MaintenanceStatus;
  revision: number;
}

// Must run within the same transaction as the work order write.
export async function synchronizeMaintenanceFromWorkOrders(
  ids: readonly (string | null)[],
  session: ClientSession,
): Promise<MaintenanceStatusChange[]> {
  const changes: MaintenanceStatusChange[] = [];
  const uniqueIds = [...new Set(ids.filter((id): id is string => id !== null))].sort();

  for (const id of uniqueIds) {
    // All linked work order writers write the same parent document.
    // Concurrent transactions conflict and are retried by the driver.
    // Avoid changing updatedAt unless the visible status changes.
    const request = await Maintenance.findByIdAndUpdate(
      id,
      { $inc: { workOrderSyncVersion: 1 } },
      { session, returnDocument: "after", timestamps: false },
    );

    if (!request) {
      throw new ApiError(409, "Linked maintenance request no longer exists.");
    }

    const rows = await WorkOrder.aggregate<{ _id: WorkOrderStatus }>([
      {
        $match: {
          maintenanceRequestId: request._id,
          status: { $ne: "Cancelled" },
        },
      },
      { $group: { _id: "$status" } },
    ]).session(session);

    const nextStatus = resolveMaintenanceStatus(rows.map((row) => row._id));

    if (nextStatus === null || nextStatus === request.status) {
      continue;
    }

    await Maintenance.updateOne(
      { _id: request._id },
      { $set: { status: nextStatus } },
      { session, runValidators: true },
    );

    changes.push({
      id: request._id.toString(),
      title: request.title,
      priority: request.priority,
      from: request.status,
      to: nextStatus,
      revision: request.workOrderSyncVersion ?? 0,
    });
  }

  return changes;
}

// Send only after the transaction commits; retries must not send events.
export async function notifyMaintenanceStatusChanges(
  changes: readonly MaintenanceStatusChange[],
): Promise<void> {
  for (const change of changes) {
    await notifyManagement({
      title: change.to === "Completed"
        ? "Maintenance request completed"
        : "Maintenance status updated",
      message: `"${change.title}". Status: ${change.from} to ${change.to} (linked work orders).`,
      category: "Maintenance",
      priority: change.priority,
      entityType: "Maintenance",
      entityId: change.id,
      eventKey: `maintenance:${change.id}:work-order-sync:${change.revision}:${change.to}`,
    });
  }
}
