import mongoose from "mongoose";

import type {
  HydratedDocument,
} from "mongoose";

import Maintenance from "./maintenance.model.js";

import type {
  MaintenanceDocument,
} from "./maintenance.model.js";

import Property from "../properties/property.model.js";

import Unit from "../units/unit.model.js";

import Quotation from "../quotations/quotation.model.js";

import WorkOrder from "../work-orders/workOrder.model.js";

import { ApiError } from "../../utils/ApiError.js";

import { notifyManagement } from "../notifications/notification.events.js";

import type {
  CreateMaintenanceInput,
  UpdateMaintenanceInput,
  MaintenanceResponse,
  MaintenanceQuery,
  MaintenanceListResponse,
} from "./maintenance.types.js";

function validateId(
  id: string,
  field: string,
): void {
  if (!mongoose.isObjectIdOrHexString(id)) {
    throw new ApiError(
      400,
      `Invalid ${field}.`,
    );
  }
}

function escapeRegex(
  value: string,
): string {
  return value.replace(
    /[.*+?^${}()|[\]\\]/g,
    "\\$&",
  );
}

function formatMaintenance(
  request: HydratedDocument<MaintenanceDocument>,
  propertyName: string,
  unitNumber: string,
): MaintenanceResponse {
  return {
    id: request._id.toString(),

    title: request.title,

    propertyId:
      request.propertyId.toString(),

    property: propertyName,

    unitId:
      request.unitId?.toString() ?? null,

    unit: unitNumber,

    category: request.category,

    description: request.description,

    priority: request.priority,

    status: request.status,

    reportedDate: request.reportedDate
      .toISOString()
      .slice(0, 10),

    assignedTo: request.assignedTo,

    estimatedCost: request.estimatedCost,

    createdAt: request.createdAt,

    updatedAt: request.updatedAt,
  };
}

async function validateRelationships(
  propertyId: string,
  unitId: string | null,
) {
  validateId(propertyId, "property ID");

  const property =
    await Property.findById(propertyId);

  if (!property) {
    throw new ApiError(
      404,
      "Property not found.",
    );
  }

  if (unitId === null) {
    return {
      property,
      unit: null,
    };
  }

  validateId(unitId, "unit ID");

  const unit = await Unit.findById(unitId);

  if (!unit) {
    throw new ApiError(
      404,
      "Unit not found.",
    );
  }

  if (
    unit.propertyId.toString() !==
    property._id.toString()
  ) {
    throw new ApiError(
      400,
      "The selected unit does not belong to the selected property.",
    );
  }

  return {
    property,
    unit,
  };
}

// CREATE

export async function createMaintenance(
  input: CreateMaintenanceInput,
): Promise<MaintenanceResponse> {
  const { property, unit } =
    await validateRelationships(
      input.propertyId,
      input.unitId,
    );

  const request = await Maintenance.create({
    ...input,

    propertyId: property._id,

    unitId: unit?._id ?? null,

    reportedDate: new Date(
      `${input.reportedDate}T00:00:00.000Z`,
    ),
  });

  await notifyManagement({
    title: request.priority === "Urgent"
      ? "Urgent maintenance request"
      : "New maintenance request",
    message: `"${request.title}" was created. Priority: ${request.priority}. Status: ${request.status}.`,
    category: "Maintenance",
    priority: request.priority,
    entityType: "Maintenance",
    entityId: request._id.toString(),
    eventKey: `maintenance:${request._id.toString()}:created`,
  });

  return formatMaintenance(
    request,
    property.name,
    unit?.unitNumber ?? "Common Area",
  );
}

// GET ALL

export async function getMaintenanceRequests(
  query: MaintenanceQuery,
): Promise<MaintenanceListResponse> {
  const filter: Record<string, unknown> = {};

  if (query.propertyId) {
    validateId(
      query.propertyId,
      "property ID",
    );

    filter.propertyId = query.propertyId;
  }

  if (query.unitId) {
    validateId(
      query.unitId,
      "unit ID",
    );

    filter.unitId = query.unitId;
  }

  if (query.category) {
    filter.category = query.category;
  }

  if (query.priority) {
    filter.priority = query.priority;
  }

  if (query.status) {
    filter.status = query.status;
  }

  if (query.search) {
    const searchRegex = new RegExp(
      escapeRegex(query.search),
      "i",
    );

    const [matchingProperties, matchingUnits] =
      await Promise.all([
        Property.find({
          name: searchRegex,
        }).select("_id"),

        Unit.find({
          unitNumber: searchRegex,
        }).select("_id"),
      ]);

    const searchConditions:
      Record<string, unknown>[] = [
        { title: searchRegex },
        { description: searchRegex },
        { assignedTo: searchRegex },
        { category: searchRegex },

        {
          propertyId: {
            $in: matchingProperties.map(
              (property) => property._id,
            ),
          },
        },

        {
          unitId: {
            $in: matchingUnits.map(
              (unit) => unit._id,
            ),
          },
        },
      ];

    if (
      mongoose.isObjectIdOrHexString(
        query.search,
      )
    ) {
      searchConditions.push({
        _id: query.search,
      });
    }

    filter.$or = searchConditions;
  }

  const skip =
    (query.page - 1) * query.limit;

  const [requests, total] =
    await Promise.all([
      Maintenance.find(filter)
        .sort({
          createdAt: -1,
          _id: -1,
        })
        .skip(skip)
        .limit(query.limit),

      Maintenance.countDocuments(filter),
    ]);

  const propertyIds = [
    ...new Set(
      requests.map((request) =>
        request.propertyId.toString(),
      ),
    ),
  ];

  const unitIds = [
    ...new Set(
      requests.flatMap((request) =>
        request.unitId
          ? [request.unitId.toString()]
          : [],
      ),
    ),
  ];

  const [properties, units] =
    await Promise.all([
      Property.find({
        _id: { $in: propertyIds },
      }).select("name"),

      Unit.find({
        _id: { $in: unitIds },
      }).select("unitNumber"),
    ]);

  const propertyMap = new Map(
    properties.map((property) => [
      property._id.toString(),
      property.name,
    ]),
  );

  const unitMap = new Map(
    units.map((unit) => [
      unit._id.toString(),
      unit.unitNumber,
    ]),
  );

  return {
    requests: requests.map((request) =>
      formatMaintenance(
        request,

        propertyMap.get(
          request.propertyId.toString(),
        ) ?? "Unknown Property",

        request.unitId
          ? unitMap.get(
              request.unitId.toString(),
            ) ?? "Unknown Unit"
          : "Common Area",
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

// GET BY ID

export async function getMaintenanceById(
  id: string,
): Promise<MaintenanceResponse> {
  validateId(
    id,
    "maintenance request ID",
  );

  const request =
    await Maintenance.findById(id);

  if (!request) {
    throw new ApiError(
      404,
      "Maintenance request not found.",
    );
  }

  const [property, unit] =
    await Promise.all([
      Property.findById(
        request.propertyId,
      ).select("name"),

      request.unitId
        ? Unit.findById(
            request.unitId,
          ).select("unitNumber")
        : Promise.resolve(null),
    ]);

  return formatMaintenance(
    request,

    property?.name ?? "Unknown Property",

    request.unitId
      ? unit?.unitNumber ?? "Unknown Unit"
      : "Common Area",
  );
}

// UPDATE

export async function updateMaintenance(
  id: string,
  input: UpdateMaintenanceInput,
): Promise<MaintenanceResponse> {
  validateId(
    id,
    "maintenance request ID",
  );

  const existing =
    await Maintenance.findById(id);

  if (!existing) {
    throw new ApiError(
      404,
      "Maintenance request not found.",
    );
  }

  const propertyId =
    input.propertyId ??
    existing.propertyId.toString();

  if (!existing.propertyId.equals(propertyId)) {
    const hasQuotations = await Quotation.exists({
      maintenanceRequestId: existing._id,
    });

    if (hasQuotations) {
      throw new ApiError(
        409,
        "Cannot transfer this maintenance request because it has quotations.",
      );
    }
  }

  const unitId =
    input.unitId !== undefined
      ? input.unitId
      : existing.unitId?.toString() ?? null;

  const unitChanged = unitId === null
    ? existing.unitId != null
    : !existing.unitId?.equals(unitId);

  if (!existing.propertyId.equals(propertyId) || unitChanged) {
    if (await WorkOrder.exists({ maintenanceRequestId: existing._id })) {
      throw new ApiError(409, "Cannot change the property or unit of a maintenance request with work orders.");
    }
  }

  const { property, unit } =
    await validateRelationships(
      propertyId,
      unitId,
    );

  const updateData = {
    ...input,

    propertyId: property._id,

    unitId: unit?._id ?? null,

    reportedDate: input.reportedDate
      ? new Date(
          `${input.reportedDate}T00:00:00.000Z`,
        )
      : existing.reportedDate,
  };

  const request =
    await Maintenance.findByIdAndUpdate(
      id,

      {
        $set: updateData,
      },

      {
        returnDocument: "after",
        runValidators: true,
      },
    );

  if (!request) {
    throw new ApiError(
      404,
      "Maintenance request not found.",
    );
  }

  // Only notify for meaningful status changes or escalations.
  const statusChanged = existing.status !== request.status;
  const priorityEscalated =
    existing.priority !== request.priority &&
    (request.priority === "Urgent" ||
      (request.priority === "High" &&
        (existing.priority === "Low" || existing.priority === "Medium")));

  if (statusChanged || priorityEscalated) {
    const changes: string[] = [];
    if (statusChanged) {
      changes.push(`Status: ${existing.status} to ${request.status}.`);
    }
    if (priorityEscalated) {
      changes.push(`Priority: ${existing.priority} to ${request.priority}.`);
    }

    await notifyManagement({
      title: priorityEscalated && request.priority === "Urgent"
        ? "Urgent maintenance priority escalation"
        : statusChanged && request.status === "Completed"
          ? "Maintenance request completed"
          : statusChanged
            ? "Maintenance status updated"
            : "Maintenance priority escalated",
      message: `"${request.title}". ${changes.join(" ")}`,
      category: "Maintenance",
      priority: request.priority,
      entityType: "Maintenance",
      entityId: request._id.toString(),
      eventKey: `maintenance:${request._id.toString()}:updated:${request.updatedAt.getTime()}:${request.status}:${request.priority}`,
    });
  }

  return formatMaintenance(
    request,
    property.name,
    unit?.unitNumber ?? "Common Area",
  );
}

// DELETE

export async function deleteMaintenance(
  id: string,
): Promise<void> {
  validateId(
    id,
    "maintenance request ID",
  );

  const existing = await Maintenance.findById(id);

  if (!existing) {
    throw new ApiError(404, "Maintenance request not found.");
  }

  const hasQuotations = await Quotation.exists({
    maintenanceRequestId: existing._id,
  });

  if (hasQuotations) {
    throw new ApiError(
      409,
      "Cannot delete this maintenance request because it has quotations.",
    );
  }

  if (await WorkOrder.exists({ maintenanceRequestId: existing._id })) {
    throw new ApiError(409, "Cannot delete this maintenance request because it has work orders.");
  }

  const request =
    await Maintenance.findByIdAndDelete(id);

  if (!request) {
    throw new ApiError(
      404,
      "Maintenance request not found.",
    );
  }
}
