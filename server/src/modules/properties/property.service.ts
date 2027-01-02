import mongoose from "mongoose";

import type {
  HydratedDocument,
} from "mongoose";

import Property from "./property.model.js";

import type {
  PropertyDocument,
} from "./property.model.js";

import Unit from "../units/unit.model.js";

import Maintenance from "../maintenance/maintenance.model.js";

import Quotation from "../quotations/quotation.model.js";

import WorkOrder from "../work-orders/workOrder.model.js";

import { ApiError } from "../../utils/ApiError.js";

import { notifyManagement } from "../notifications/notification.events.js";

import {
  lockPropertyForUnitSync,
  getDerivedPropertyStatus,
  getPropertyStatusChange,
  notifyPropertyStatusChanges,
} from "./property.sync.js";

import Expense from "../expenses/expense.model.js";

import type {
  CreatePropertyInput,
  UpdatePropertyInput,
  PropertyResponse,
  PropertyQuery,
  PropertyListResponse,
} from "./property.types.js";

// Format property response

function formatProperty(
  property: HydratedDocument<PropertyDocument>,
): PropertyResponse {
  return {
    id: property._id.toString(),
    name: property.name,
    address: property.address,
    city: property.city,
    type: property.type,
    status: property.status,
    units: property.units,
    monthlyRent: property.monthlyRent,
    owner: property.owner,
    createdAt: property.createdAt,
    updatedAt: property.updatedAt,
  };
}

// Validate property ID

function validatePropertyId(
  id: string,
): void {
  if (
    !mongoose.isObjectIdOrHexString(id)
  ) {
    throw new ApiError(
      400,
      "Invalid property ID.",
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

// CREATE PROPERTY

export async function createProperty(
  input: CreatePropertyInput,
): Promise<PropertyResponse> {
  const property =
    await Property.create(input);

  await notifyManagement({
    title: "New property added",
    message: `"${property.name}" was added. Status: ${property.status}.`,
    category: "Property",
    priority: "Medium",
    entityType: "Property",
    entityId: property._id.toString(),
    eventKey: `property:${property._id.toString()}:created`,
  });

  return formatProperty(property);
}

// GET ALL PROPERTIES

export async function getProperties(
  query: PropertyQuery,
): Promise<PropertyListResponse> {
  const filter: Record<string, unknown> = {};

  if (query.type) {
    filter.type = query.type;
  }

  if (query.status) {
    filter.status = query.status;
  }

  if (query.search) {
    const searchRegex = new RegExp(
      escapeRegex(query.search),
      "i",
    );

    filter.$or = [
      { name: searchRegex },
      { address: searchRegex },
      { city: searchRegex },
      { owner: searchRegex },
    ];
  }

  const skip =
    (query.page - 1) * query.limit;

  const [properties, total] =
    await Promise.all([
      Property.find(filter)
        .sort({
          createdAt: -1,
          _id: -1,
        })
        .skip(skip)
        .limit(query.limit)
        .exec(),

      Property.countDocuments(filter)
        .exec(),
    ]);

  return {
    properties:
      properties.map(formatProperty),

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

// GET SINGLE PROPERTY

export async function getPropertyById(
  id: string,
): Promise<PropertyResponse> {
  validatePropertyId(id);

  const property =
    await Property.findById(id);

  if (!property) {
    throw new ApiError(
      404,
      "Property not found.",
    );
  }

  return formatProperty(property);
}

// UPDATE PROPERTY

export async function updateProperty(
  id: string,
  input: UpdatePropertyInput,
): Promise<PropertyResponse> {
  validatePropertyId(id);

  const { property, statusChange } =
    await mongoose.connection.transaction(async (session) => {
      const previous = await lockPropertyForUnitSync(id, session);
      const derivedStatus = await getDerivedPropertyStatus(previous._id, session);

      // Registered units are authoritative. Other property edits continue
      // to work even if the form supplied an old/manual status.
      const update: UpdatePropertyInput = { ...input };
      if (derivedStatus !== null) update.status = derivedStatus;

      const property = await Property.findByIdAndUpdate(
        id,
        { $set: update },
        { session, returnDocument: "after", runValidators: true },
      );
      if (!property) throw new ApiError(404, "Property not found.");

      return {
        property,
        statusChange: getPropertyStatusChange(previous, property),
      };
    });

  if (statusChange) await notifyPropertyStatusChanges([statusChange]);

  return formatProperty(property);
}

// DELETE PROPERTY

export async function deleteProperty(
  id: string,
): Promise<void> {
  validatePropertyId(id);

  const deletedProperty =
    await mongoose.connection.transaction(async (session) => {
      const property = await lockPropertyForUnitSync(id, session);

      if (await Unit.exists({ propertyId: property._id }).session(session)) {
        throw new ApiError(
          409,
          "Cannot delete this property because it has registered units. Remove or transfer the units first.",
        );
      }
      if (await Maintenance.exists({ propertyId: property._id }).session(session)) {
        throw new ApiError(409, "Cannot delete this property because it has maintenance requests.");
      }
      if (await Quotation.exists({ propertyId: property._id }).session(session)) {
        throw new ApiError(409, "Cannot delete this property because it has quotations.");
      }
      if (await WorkOrder.exists({ propertyId: property._id }).session(session)) {
        throw new ApiError(409, "Cannot delete this property because it has work orders.");
      }
      if (await Expense.exists({ propertyId: property._id }).session(session)) {
        throw new ApiError(409, "Cannot delete this property because it has expenses.");
      }

      const deleted = await Property.findByIdAndDelete(id, { session });
      if (!deleted) throw new ApiError(404, "Property not found.");
      return deleted;
    });

  // A deleted property is historical; keep the ID in its event key,
  // but do not expose a link to a record that no longer exists.
  await notifyManagement({
    title: "Property deleted",
    message: `"${deletedProperty.name}" was deleted.`,
    category: "Property",
    priority: "High",
    entityType: null,
    entityId: null,
    eventKey: `property:${deletedProperty._id.toString()}:deleted`,
  });
}
