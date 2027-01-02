import type { PropertyStatus } from "./property.types.js";
import type { UnitStatus } from "../units/unit.types.js";

// With no registered units, preserve the property's manual status.
export function resolvePropertyStatus(
  statuses: readonly UnitStatus[],
): PropertyStatus | null {
  if (statuses.length === 0) return null;
  if (statuses.includes("Occupied")) return "Occupied";
  if (statuses.includes("Vacant")) return "Vacant";
  return "Maintenance";
}
