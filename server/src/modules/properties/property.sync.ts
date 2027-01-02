import type { ClientSession, HydratedDocument, Types } from "mongoose";

import Property, { type PropertyDocument } from "./property.model.js";
import Unit from "../units/unit.model.js";

import type { PropertyStatus } from "./property.types.js";
import type { UnitStatus } from "../units/unit.types.js";

import { ApiError } from "../../utils/ApiError.js";
import { notifyManagement } from "../notifications/notification.events.js";
import { resolvePropertyStatus } from "./propertyStatus.rules.js";

export interface PropertyStatusChange {
  id: string;
  name: string;
  from: PropertyStatus;
  to: PropertyStatus;
  revision: number;
}

// All writers that reconcile registered units acquire the same parent
// document write lock within their transaction.
export async function lockPropertyForUnitSync(
  id: string,
  session: ClientSession,
): Promise<HydratedDocument<PropertyDocument>> {
  const property = await Property.findByIdAndUpdate(
    id,
    { $inc: { unitSyncVersion: 1 } },
    { session, returnDocument: "after", timestamps: false },
  );
  if (!property) {
    throw new ApiError(404, "Property not found.");
  }
  return property;
}

export async function getDerivedPropertyStatus(
  propertyId: Types.ObjectId,
  session: ClientSession,
): Promise<PropertyStatus | null> {
  const rows = await Unit.aggregate<{ _id: UnitStatus }>([
    { $match: { propertyId } },
    { $group: { _id: "$status" } },
  ]).session(session);
  return resolvePropertyStatus(rows.map((row) => row._id));
}

export function getPropertyStatusChange(
  previous: HydratedDocument<PropertyDocument>,
  updated: HydratedDocument<PropertyDocument>,
): PropertyStatusChange | null {
  if (previous.status === updated.status) return null;
  return {
    id: updated._id.toString(),
    name: updated.name,
    from: previous.status,
    to: updated.status,
    revision: previous.unitSyncVersion ?? 0,
  };
}

// Call inside the transaction that creates, updates, moves or deletes a unit.
export async function synchronizePropertiesFromUnits(
  ids: readonly string[],
  session: ClientSession,
): Promise<PropertyStatusChange[]> {
  const changes: PropertyStatusChange[] = [];

  // Lock both parents in a consistent order on transfers.
  for (const id of [...new Set(ids)].sort()) {
    const property = await lockPropertyForUnitSync(id, session);
    const status = await getDerivedPropertyStatus(property._id, session);
    if (status === null || status === property.status) continue;

    const updated = await Property.findByIdAndUpdate(
      id,
      { $set: { status } },
      { session, returnDocument: "after", runValidators: true },
    );
    if (!updated) throw new ApiError(409, "Property changed during unit synchronization.");

    const change = getPropertyStatusChange(property, updated);
    if (change) changes.push(change);
  }
  return changes;
}

// Do not send notifications until the transaction commits.
export async function notifyPropertyStatusChanges(
  changes: readonly PropertyStatusChange[],
): Promise<void> {
  for (const change of changes) {
    await notifyManagement({
      title: "Property status updated",
      message: `"${change.name}": status changed from ${change.from} to ${change.to}.`,
      category: "Property",
      priority: "Medium",
      entityType: "Property",
      entityId: change.id,
      eventKey: `property:${change.id}:unit-sync:${change.revision}:${change.to}`,
    });
  }
}
