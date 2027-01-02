import mongoose from "mongoose";

import type {
  HydratedDocument,
} from "mongoose";

import Unit from "./unit.model.js";

import type {
  UnitDocument,
} from "./unit.model.js";

import Property from "../properties/property.model.js";

import Maintenance from "../maintenance/maintenance.model.js";

import WorkOrder from "../work-orders/workOrder.model.js";

import { ApiError } from "../../utils/ApiError.js";

import { notifyManagement } from "../notifications/notification.events.js";

import {
  synchronizePropertiesFromUnits,
  notifyPropertyStatusChanges,
} from "../properties/property.sync.js";

import type {
  CreateUnitInput,
  UpdateUnitInput,
  UnitResponse,
  UnitQuery,
  UnitListResponse,
} from "./unit.types.js";

// Format MongoDB document

function formatUnit(
  unit: HydratedDocument<UnitDocument>,
  propertyName: string,
): UnitResponse {
  return {
    id: unit._id.toString(),

    propertyId:
      unit.propertyId.toString(),

    propertyName,

    unitNumber: unit.unitNumber,
    type: unit.type,
    floor: unit.floor,
    bedrooms: unit.bedrooms,
    bathrooms: unit.bathrooms,
    area: unit.area,
    monthlyRent: unit.monthlyRent,
    status: unit.status,
    tenantName: unit.tenantName,
    description: unit.description,
    createdAt: unit.createdAt,
    updatedAt: unit.updatedAt,
  };
}

// Validate MongoDB Unit ID

function validateUnitId(
  id: string,
): void {
  if (
    !mongoose.isObjectIdOrHexString(id)
  ) {
    throw new ApiError(
      400,
      "Invalid unit ID.",
    );
  }
}

// Escape search regex

function escapeRegex(
  value: string,
): string {
  return value.replace(
    /[.*+?^${}()|[\]\\]/g,
    "\\$&",
  );
}

// Validate parent property

async function getParentProperty(
  propertyId: string,
) {
  if (
    !mongoose.isObjectIdOrHexString(
      propertyId,
    )
  ) {
    throw new ApiError(
      400,
      "Invalid property ID.",
    );
  }

  const property =
    await Property.findById(propertyId);

  if (!property) {
    throw new ApiError(
      404,
      "Property not found.",
    );
  }

  return property;
}

// Check duplicate unit number

async function checkDuplicateUnit(
  propertyId: string,
  unitNumber: string,
  excludeId?: string,
): Promise<void> {
  const filter: Record<string, unknown> = {
    propertyId,
    unitNumber:
      unitNumber.trim().toUpperCase(),
  };

  if (excludeId) {
    filter._id = {
      $ne: excludeId,
    };
  }

  const existingUnit =
    await Unit.exists(filter);

  if (existingUnit) {
    throw new ApiError(
      409,
      "A unit with this number already exists in the selected property.",
    );
  }
}

// Handle MongoDB duplicate key errors

function handleDuplicateError(
  error: unknown,
): never {
  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === 11000
  ) {
    throw new ApiError(
      409,
      "A unit with this number already exists in the selected property.",
    );
  }

  throw error;
}

// CREATE UNIT

export async function createUnit(
  input: CreateUnitInput,
): Promise<UnitResponse> {
  const property =
    await getParentProperty(
      input.propertyId,
    );

  await checkDuplicateUnit(
    input.propertyId,
    input.unitNumber,
  );

  try {
    const { unit, propertyChanges } =
      await mongoose.connection.transaction(async (session) => {
        const unit = new Unit({
          ...input,
          propertyId: property._id,
          unitNumber: input.unitNumber.trim().toUpperCase(),
        });
        await unit.save({ session });
        const propertyChanges = await synchronizePropertiesFromUnits(
          [unit.propertyId.toString()],
          session,
        );
        return { unit, propertyChanges };
      });

    await notifyPropertyStatusChanges(propertyChanges);

    await notifyManagement({
      title: "New unit added",
      message: `Unit "${unit.unitNumber}" was added to "${property.name}". Status: ${unit.status}.`,
      category: "Property",
      priority: "Medium",
      entityId: unit._id.toString(),
      entityType: "Unit",
      eventKey: `unit:${unit._id.toString()}:created`,
    });

    return formatUnit(
      unit,
      property.name,
    );
  } catch (error) {
    return handleDuplicateError(error);
  }
}

// GET ALL UNITS

export async function getUnits(
  query: UnitQuery,
): Promise<UnitListResponse> {
  const filter: Record<string, unknown> = {};

  // Property filter

  if (query.propertyId) {
    await getParentProperty(
      query.propertyId,
    );

    filter.propertyId =
      query.propertyId;
  }

  // Unit type filter

  if (query.type) {
    filter.type = query.type;
  }

  // Status filter

  if (query.status) {
    filter.status = query.status;
  }

  // Search filter

  if (query.search) {
    const searchRegex = new RegExp(
      escapeRegex(query.search),
      "i",
    );

    const matchingProperties =
      await Property.find({
        name: searchRegex,
      })
        .select("_id")
        .lean()
        .exec();

    const propertyIds =
      matchingProperties.map(
        (property) => property._id,
      );

    filter.$or = [
      {
        unitNumber: searchRegex,
      },
      {
        tenantName: searchRegex,
      },
      {
        floor: searchRegex,
      },
      {
        description: searchRegex,
      },
      {
        propertyId: {
          $in: propertyIds,
        },
      },
    ];
  }

  // Pagination

  const skip =
    (query.page - 1) * query.limit;

  const [units, total] =
    await Promise.all([
      Unit.find(filter)
        .sort({
          createdAt: -1,
          _id: -1,
        })
        .skip(skip)
        .limit(query.limit)
        .exec(),

      Unit.countDocuments(filter)
        .exec(),
    ]);

  // Load property names in one query

  const propertyIds = [
    ...new Set(
      units.map((unit) =>
        unit.propertyId.toString(),
      ),
    ),
  ];

  const properties =
    await Property.find({
      _id: {
        $in: propertyIds,
      },
    })
      .select("_id name")
      .lean()
      .exec();

  const propertyMap = new Map(
    properties.map((property) => [
      property._id.toString(),
      property.name,
    ]),
  );

  return {
    units: units.map((unit) =>
      formatUnit(
        unit,

        propertyMap.get(
          unit.propertyId.toString(),
        ) ?? "Unknown Property",
      ),
    ),

    pagination: {
      page: query.page,
      limit: query.limit,
      total,

      totalPages: Math.ceil(
        total / query.limit,
      ),
    },
  };
}

// GET SINGLE UNIT

export async function getUnitById(
  id: string,
): Promise<UnitResponse> {
  validateUnitId(id);

  const unit =
    await Unit.findById(id);

  if (!unit) {
    throw new ApiError(
      404,
      "Unit not found.",
    );
  }

  const property =
    await Property.findById(
      unit.propertyId,
    ).select("name");

  return formatUnit(
    unit,
    property?.name ??
      "Unknown Property",
  );
}

// UPDATE UNIT

export async function updateUnit(
  id: string,
  input: UpdateUnitInput,
): Promise<UnitResponse> {
  validateUnitId(id);

  const existingUnit =
    await Unit.findById(id);

  if (!existingUnit) {
    throw new ApiError(
      404,
      "Unit not found.",
    );
  }

  const propertyId =
    input.propertyId ??
    existingUnit.propertyId.toString();

  const unitNumber = (
    input.unitNumber ??
    existingUnit.unitNumber
  )
    .trim()
    .toUpperCase();

  const property =
    await getParentProperty(propertyId);

  if (!existingUnit.propertyId.equals(property._id)) {
    if (await WorkOrder.exists({ unitId: existingUnit._id })) {
      throw new ApiError(409, "Cannot transfer this unit because it has work orders.");
    }
    const hasMaintenance = await Maintenance.exists({
      unitId: existingUnit._id,
    });

    if (hasMaintenance) {
      throw new ApiError(
        409,
        "Cannot transfer this unit because it has maintenance requests.",
      );
    }
  }

  await checkDuplicateUnit(
    propertyId,
    unitNumber,
    id,
  );

  try {
    const { unit, propertyChanges } =
      await mongoose.connection.transaction(async (session) => {
        const unit = await Unit.findOneAndUpdate(
          { _id: id, updatedAt: existingUnit.updatedAt },
          {
            $set: {
              ...input,
              propertyId: property._id,
              unitNumber,
            },
          },
          { session, returnDocument: "after", runValidators: true },
        );

        if (!unit) {
          throw new ApiError(409, "Unit changed. Refresh and try again.");
        }

        const propertyChanges = await synchronizePropertiesFromUnits(
          [existingUnit.propertyId.toString(), unit.propertyId.toString()],
          session,
        );
        return { unit, propertyChanges };
      });

    await notifyPropertyStatusChanges(propertyChanges);

    const statusChanged = existingUnit.status !== unit.status;
    const propertyChanged = !existingUnit.propertyId.equals(unit.propertyId);

    if (statusChanged || propertyChanged) {
      const changes: string[] = [];

      if (statusChanged) {
        changes.push(`Status: ${existingUnit.status} to ${unit.status}.`);
      }

      if (propertyChanged) {
        changes.push(`Transferred to "${property.name}".`);
      }

      await notifyManagement({
        title: statusChanged && unit.status === "Maintenance"
          ? "Unit requires maintenance"
          : statusChanged && unit.status === "Vacant"
            ? "Unit became vacant"
            : statusChanged && unit.status === "Occupied"
              ? "Unit occupancy updated"
              : "Unit transferred",
        message: `Unit "${unit.unitNumber}" at "${property.name}". ${changes.join(" ")}`,
        // The existing notification category enum has no separate Unit category.
        category: "Property",
        priority: statusChanged && unit.status === "Maintenance" ? "High" : "Medium",
        entityId: unit._id.toString(),
        entityType: "Unit",
        eventKey: `unit:${unit._id.toString()}:updated:${unit.updatedAt.getTime()}:${unit.status}:${unit.propertyId.toString()}`,
      });
    }

    return formatUnit(
      unit,
      property.name,
    );
  } catch (error) {
    return handleDuplicateError(error);
  }
}

// DELETE UNIT

export async function deleteUnit(
  id: string,
): Promise<void> {
  validateUnitId(id);

  const existingUnit = await Unit.findById(id);

  if (!existingUnit) {
    throw new ApiError(404, "Unit not found.");
  }

  const hasMaintenance = await Maintenance.exists({
    unitId: existingUnit._id,
  });

  if (hasMaintenance) {
    throw new ApiError(
      409,
      "Cannot delete this unit because it has maintenance requests.",
    );
  }

  if (await WorkOrder.exists({ unitId: existingUnit._id })) {
    throw new ApiError(409, "Cannot delete this unit because it has work orders.");
  }

  const { unit, propertyChanges } =
    await mongoose.connection.transaction(async (session) => {
      const unit = await Unit.findOneAndDelete(
        { _id: id, updatedAt: existingUnit.updatedAt },
        { session },
      );

      if (!unit) {
        throw new ApiError(409, "Unit changed. Refresh and try again.");
      }

      const propertyChanges = await synchronizePropertiesFromUnits(
        [unit.propertyId.toString()],
        session,
      );
      return { unit, propertyChanges };
    });

  await notifyPropertyStatusChanges(propertyChanges);

  // Historical notification: the deleted unit cannot be opened anymore.
  await notifyManagement({
    title: "Unit deleted",
    message: `Unit "${unit.unitNumber}" was deleted.`,
    category: "Property",
    priority: "High",
    entityId: null,
    entityType: null,
    eventKey: `unit:${unit._id.toString()}:deleted`,
  });
}
