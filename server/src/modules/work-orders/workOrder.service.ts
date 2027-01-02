import mongoose, {
  type HydratedDocument,
} from "mongoose";

import WorkOrder, {
  type WorkOrderDocument,
} from "./workOrder.model.js";

import Property from "../properties/property.model.js";
import Unit from "../units/unit.model.js";
import Maintenance from "../maintenance/maintenance.model.js";
import Contractor from "../contractors/contractor.model.js";
import Quotation from "../quotations/quotation.model.js";
import Expense from "../expenses/expense.model.js";

import { ApiError } from "../../utils/ApiError.js";

import { notifyManagement } from "../notifications/notification.events.js";

import {
  synchronizeMaintenanceFromWorkOrders,
  notifyMaintenanceStatusChanges,
} from "../maintenance/maintenance.sync.js";

import {
  validateWorkOrderId,
  validateWorkOrderRules,
} from "./workOrder.validation.js";

import type {
  WorkOrderData,
  CreateWorkOrderInput,
  UpdateWorkOrderInput,
  WorkOrderResponse,
  WorkOrderQuery,
  WorkOrderListResponse,
} from "./workOrder.types.js";

type WorkOrderRecord =
  HydratedDocument<WorkOrderDocument>;

interface RelationshipNames {
  property: string;
  unit: string;
  contractor: string;
  maintenanceRequest: string;
  quotation: string;
}

function escapeRegex(value: string): string {
  return value.replace(
    /[.*+?^${}()|[\]\\]/g,
    "\\$&",
  );
}

function formatDate(value: Date): string {
  return value.toISOString().slice(0, 10);
}

function toObjectId(
  value: string,
): mongoose.Types.ObjectId {
  return new mongoose.Types.ObjectId(value);
}

function toNullableObjectId(
  value: string | null,
): mongoose.Types.ObjectId | null {
  return value ? toObjectId(value) : null;
}

function extractWorkOrderData(
  workOrder: WorkOrderRecord,
): WorkOrderData {
  return {
    title: workOrder.title,

    propertyId:
      workOrder.propertyId.toString(),

    unitId:
      workOrder.unitId?.toString() ?? null,

    contractorId:
      workOrder.contractorId?.toString() ??
      null,

    maintenanceRequestId:
      workOrder.maintenanceRequestId?.toString() ??
      null,

    quotationId:
      workOrder.quotationId?.toString() ??
      null,

    description: workOrder.description,

    priority: workOrder.priority,
    status: workOrder.status,

    startDate: formatDate(
      workOrder.startDate,
    ),

    dueDate: formatDate(
      workOrder.dueDate,
    ),

    estimatedCost:
      workOrder.estimatedCost,

    actualCost:
      workOrder.actualCost,

    progress: workOrder.progress,
    notes: workOrder.notes,
  };
}

function formatWorkOrder(
  workOrder: WorkOrderRecord,
  names: RelationshipNames,
): WorkOrderResponse {
  return {
    id: workOrder._id.toString(),

    ...extractWorkOrderData(workOrder),

    ...names,

    createdAt: workOrder.createdAt,
    updatedAt: workOrder.updatedAt,
  };
}

function toDatabaseData(
  data: WorkOrderData,
) {
  return {
    ...data,

    propertyId: toObjectId(
      data.propertyId,
    ),

    unitId: toNullableObjectId(
      data.unitId,
    ),

    contractorId: toNullableObjectId(
      data.contractorId,
    ),

    maintenanceRequestId:
      toNullableObjectId(
        data.maintenanceRequestId,
      ),

    quotationId: toNullableObjectId(
      data.quotationId,
    ),

    startDate: new Date(
      `${data.startDate}T00:00:00.000Z`,
    ),

    dueDate: new Date(
      `${data.dueDate}T00:00:00.000Z`,
    ),
  };
}

async function checkDuplicateQuotation(
  quotationId: string | null,
  excludeId?: string,
): Promise<void> {
  if (!quotationId) {
    return;
  }

  const filter: mongoose.QueryFilter<WorkOrderDocument> =
    {
      quotationId: toObjectId(
        quotationId,
      ),
    };

  if (excludeId) {
    filter._id = {
      $ne: toObjectId(excludeId),
    };
  }

  const existing =
    await WorkOrder.exists(filter);

  if (existing) {
    throw new ApiError(
      409,
      "A work order already exists for this quotation.",
    );
  }
}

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
      "A work order already exists for this quotation.",
    );
  }

  throw error;
}

async function validateRelationships(
  data: WorkOrderData,
  options: {
    creating: boolean;
    existing?: WorkOrderData;
  },
): Promise<{
  data: WorkOrderData;
  names: RelationshipNames;
}> {
  const resolved = { ...data };

  const property = await Property.findById(
    resolved.propertyId,
  );

  if (!property) {
    throw new ApiError(
      404,
      "Property not found.",
    );
  }

  let quotationName = "";

  // Quotation-based work orders
  if (resolved.quotationId) {
    const quotation =
      await Quotation.findById(
        resolved.quotationId,
      );

    if (!quotation) {
      throw new ApiError(
        404,
        "Quotation not found.",
      );
    }

    if (quotation.status !== "Approved") {
      throw new ApiError(
        400,
        "Only approved quotations can be used for work orders.",
      );
    }

    if (
      quotation.propertyId.toString() !==
      resolved.propertyId
    ) {
      throw new ApiError(
        400,
        "The selected quotation does not belong to the selected property.",
      );
    }

    const quotationMaintenanceId =
      quotation.maintenanceRequestId.toString();

    const quotationContractorId =
      quotation.contractorId.toString();

    if (
      resolved.maintenanceRequestId !== null &&
      resolved.maintenanceRequestId !==
        quotationMaintenanceId
    ) {
      throw new ApiError(
        400,
        "The maintenance request does not match the selected quotation.",
      );
    }

    if (
      resolved.contractorId !== null &&
      resolved.contractorId !==
        quotationContractorId
    ) {
      throw new ApiError(
        400,
        "The contractor does not match the selected quotation.",
      );
    }

    resolved.maintenanceRequestId =
      quotationMaintenanceId;

    resolved.contractorId =
      quotationContractorId;

    // Capture the approved quotation amount
    // when the work order is first created.
    if (options.creating) {
      resolved.estimatedCost =
        quotation.amount;
    } else if (options.existing) {
      if (
        resolved.estimatedCost !==
        options.existing.estimatedCost
      ) {
        throw new ApiError(
          400,
          "The estimated cost of a quotation-based work order cannot be changed.",
        );
      }
    }

    quotationName = quotation.title;
  }

  let maintenanceName = "";

  if (resolved.maintenanceRequestId) {
    const maintenance =
      await Maintenance.findById(
        resolved.maintenanceRequestId,
      );

    if (!maintenance) {
      throw new ApiError(
        404,
        "Maintenance request not found.",
      );
    }

    if (
      maintenance.propertyId.toString() !==
      resolved.propertyId
    ) {
      throw new ApiError(
        400,
        "The selected maintenance request does not belong to the selected property.",
      );
    }

    const maintenanceUnitId =
      maintenance.unitId?.toString() ??
      null;

    if (
      resolved.unitId !== null &&
      resolved.unitId !== maintenanceUnitId
    ) {
      throw new ApiError(
        400,
        "The selected unit does not match the maintenance request.",
      );
    }

    resolved.unitId = maintenanceUnitId;

    maintenanceName = maintenance.title;
  }

  let unitName = "Common Area";

  if (resolved.unitId) {
    const unit = await Unit.findById(
      resolved.unitId,
    );

    if (!unit) {
      throw new ApiError(
        404,
        "Unit not found.",
      );
    }

    if (
      unit.propertyId.toString() !==
      resolved.propertyId
    ) {
      throw new ApiError(
        400,
        "The selected unit does not belong to the selected property.",
      );
    }

    unitName = unit.unitNumber;
  }

  let contractorName = "";

  if (resolved.contractorId) {
    const contractor =
      await Contractor.findById(
        resolved.contractorId,
      );

    if (!contractor) {
      throw new ApiError(
        404,
        "Contractor not found.",
      );
    }

    contractorName = contractor.name;
  }

  // Validate the final resolved data.
  validateWorkOrderRules(resolved);

  return {
    data: resolved,

    names: {
      property: property.name,
      unit: unitName,
      contractor: contractorName,
      maintenanceRequest: maintenanceName,
      quotation: quotationName,
    },
  };
}

async function resolveWorkOrderNames(
  workOrder: WorkOrderRecord,
): Promise<RelationshipNames> {
  const [
    property,
    unit,
    contractor,
    maintenance,
    quotation,
  ] = await Promise.all([
    Property.findById(
      workOrder.propertyId,
    ).select("name"),

    workOrder.unitId
      ? Unit.findById(
          workOrder.unitId,
        ).select("unitNumber")
      : Promise.resolve(null),

    workOrder.contractorId
      ? Contractor.findById(
          workOrder.contractorId,
        ).select("name")
      : Promise.resolve(null),

    workOrder.maintenanceRequestId
      ? Maintenance.findById(
          workOrder.maintenanceRequestId,
        ).select("title")
      : Promise.resolve(null),

    workOrder.quotationId
      ? Quotation.findById(
          workOrder.quotationId,
        ).select("title")
      : Promise.resolve(null),
  ]);

  return {
    property:
      property?.name ?? "Unknown Property",

    unit: workOrder.unitId
      ? unit?.unitNumber ?? "Unknown Unit"
      : "Common Area",

    contractor: workOrder.contractorId
      ? contractor?.name ??
        "Unknown Contractor"
      : "",

    maintenanceRequest:
      workOrder.maintenanceRequestId
        ? maintenance?.title ??
          "Unknown Maintenance Request"
        : "",

    quotation: workOrder.quotationId
      ? quotation?.title ??
        "Unknown Quotation"
      : "",
  };
}

// CREATE WORK ORDER

export async function createWorkOrder(
  input: CreateWorkOrderInput,
): Promise<WorkOrderResponse> {
  const resolved =
    await validateRelationships(
      input,
      {
        creating: true,
      },
    );

  await checkDuplicateQuotation(
    resolved.data.quotationId,
  );

  try {
    const { workOrder, maintenanceChanges } =
      await mongoose.connection.transaction(async (session) => {
        const workOrder = new WorkOrder(
          toDatabaseData(resolved.data),
        );
        await workOrder.save({ session });

        const maintenanceChanges =
          await synchronizeMaintenanceFromWorkOrders(
            [workOrder.maintenanceRequestId?.toString() ?? null],
            session,
          );

        return { workOrder, maintenanceChanges };
      });

    await notifyMaintenanceStatusChanges(maintenanceChanges);

    await notifyManagement({
      title: workOrder.priority === "Urgent"
        ? "Urgent work order created"
        : "New work order created",
      message: `"${workOrder.title}" was created for "${resolved.names.property}". Status: ${workOrder.status}. Contractor: ${resolved.names.contractor || "Not assigned"}.`,
      category: "Work Order",
      priority: workOrder.priority === "Urgent" ? "Urgent" : "Medium",
      entityId: workOrder._id.toString(),
      entityType: "WorkOrder",
      eventKey: `work-order:${workOrder._id.toString()}:created`,
    });

    return formatWorkOrder(
      workOrder,
      resolved.names,
    );
  } catch (error) {
    return handleDuplicateError(error);
  }
}

// GET ALL WORK ORDERS

export async function getWorkOrders(
  query: WorkOrderQuery,
): Promise<WorkOrderListResponse> {
  const page = query.page ?? 1;
  const limit = query.limit ?? 10;

  const filter: mongoose.QueryFilter<WorkOrderDocument> =
    {};

  if (query.propertyId) {
    filter.propertyId = toObjectId(
      query.propertyId,
    );
  }

  if (query.unitId) {
    filter.unitId = toObjectId(
      query.unitId,
    );
  }

  if (query.contractorId) {
    filter.contractorId = toObjectId(
      query.contractorId,
    );
  }

  if (query.maintenanceRequestId) {
    filter.maintenanceRequestId =
      toObjectId(
        query.maintenanceRequestId,
      );
  }

  if (query.quotationId) {
    filter.quotationId = toObjectId(
      query.quotationId,
    );
  }

  if (query.priority) {
    filter.priority = query.priority;
  }

  if (query.status) {
    filter.status = query.status;
  }

  if (query.search?.trim()) {
    const search = query.search.trim();

    const regex = new RegExp(
      escapeRegex(search),
      "i",
    );

    const [
      properties,
      units,
      contractors,
      maintenanceRequests,
      quotations,
    ] = await Promise.all([
      Property.find({
        name: regex,
      }).select("_id"),

      Unit.find({
        unitNumber: regex,
      }).select("_id"),

      Contractor.find({
        $or: [
          { name: regex },
          { company: regex },
        ],
      }).select("_id"),

      Maintenance.find({
        title: regex,
      }).select("_id"),

      Quotation.find({
        title: regex,
      }).select("_id"),
    ]);

    const conditions: mongoose.QueryFilter<WorkOrderDocument>[] =
      [
        { title: regex },
        { description: regex },
        { notes: regex },

        {
          propertyId: {
            $in: properties.map(
              (item) => item._id,
            ),
          },
        },

        {
          unitId: {
            $in: units.map(
              (item) => item._id,
            ),
          },
        },

        {
          contractorId: {
            $in: contractors.map(
              (item) => item._id,
            ),
          },
        },

        {
          maintenanceRequestId: {
            $in: maintenanceRequests.map(
              (item) => item._id,
            ),
          },
        },

        {
          quotationId: {
            $in: quotations.map(
              (item) => item._id,
            ),
          },
        },
      ];

    if (
      mongoose.isObjectIdOrHexString(
        search,
      )
    ) {
      conditions.push(
        { _id: toObjectId(search) },
        {
          maintenanceRequestId:
            toObjectId(search),
        },
        {
          quotationId:
            toObjectId(search),
        },
      );
    }

    filter.$or = conditions;
  }

  const [workOrders, total] =
    await Promise.all([
      WorkOrder.find(filter)
        .sort({
          createdAt: -1,
          _id: -1,
        })
        .skip((page - 1) * limit)
        .limit(limit),

      WorkOrder.countDocuments(filter),
    ]);

  // Batch relationship lookups
  // to avoid one query per work order.

  const propertyIds = [
    ...new Set(
      workOrders.map(
        (item) =>
          item.propertyId.toString(),
      ),
    ),
  ];

  const unitIds = [
    ...new Set(
      workOrders.flatMap((item) =>
        item.unitId
          ? [item.unitId.toString()]
          : [],
      ),
    ),
  ];

  const contractorIds = [
    ...new Set(
      workOrders.flatMap((item) =>
        item.contractorId
          ? [item.contractorId.toString()]
          : [],
      ),
    ),
  ];

  const maintenanceIds = [
    ...new Set(
      workOrders.flatMap((item) =>
        item.maintenanceRequestId
          ? [
              item.maintenanceRequestId.toString(),
            ]
          : [],
      ),
    ),
  ];

  const quotationIds = [
    ...new Set(
      workOrders.flatMap((item) =>
        item.quotationId
          ? [item.quotationId.toString()]
          : [],
      ),
    ),
  ];

  const [
    properties,
    units,
    contractors,
    maintenanceRequests,
    quotations,
  ] = await Promise.all([
    Property.find({
      _id: { $in: propertyIds },
    }).select("name"),

    Unit.find({
      _id: { $in: unitIds },
    }).select("unitNumber"),

    Contractor.find({
      _id: { $in: contractorIds },
    }).select("name"),

    Maintenance.find({
      _id: { $in: maintenanceIds },
    }).select("title"),

    Quotation.find({
      _id: { $in: quotationIds },
    }).select("title"),
  ]);

  const propertyMap = new Map(
    properties.map((item) => [
      item._id.toString(),
      item.name,
    ]),
  );

  const unitMap = new Map(
    units.map((item) => [
      item._id.toString(),
      item.unitNumber,
    ]),
  );

  const contractorMap = new Map(
    contractors.map((item) => [
      item._id.toString(),
      item.name,
    ]),
  );

  const maintenanceMap = new Map(
    maintenanceRequests.map((item) => [
      item._id.toString(),
      item.title,
    ]),
  );

  const quotationMap = new Map(
    quotations.map((item) => [
      item._id.toString(),
      item.title,
    ]),
  );

  const formattedWorkOrders =
    workOrders.map((item) =>
      formatWorkOrder(item, {
        property:
          propertyMap.get(
            item.propertyId.toString(),
          ) ?? "Unknown Property",

        unit: item.unitId
          ? unitMap.get(
              item.unitId.toString(),
            ) ?? "Unknown Unit"
          : "Common Area",

        contractor: item.contractorId
          ? contractorMap.get(
              item.contractorId.toString(),
            ) ?? "Unknown Contractor"
          : "",

        maintenanceRequest:
          item.maintenanceRequestId
            ? maintenanceMap.get(
                item.maintenanceRequestId.toString(),
              ) ??
              "Unknown Maintenance Request"
            : "",

        quotation: item.quotationId
          ? quotationMap.get(
              item.quotationId.toString(),
            ) ?? "Unknown Quotation"
          : "",
      }),
    );

  return {
    workOrders: formattedWorkOrders,

    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

// GET SINGLE WORK ORDER

export async function getWorkOrderById(
  id: string,
): Promise<WorkOrderResponse> {
  const validId =
    validateWorkOrderId(id);

  const workOrder =
    await WorkOrder.findById(validId);

  if (!workOrder) {
    throw new ApiError(
      404,
      "Work order not found.",
    );
  }

  const names =
    await resolveWorkOrderNames(
      workOrder,
    );

  return formatWorkOrder(
    workOrder,
    names,
  );
}

// UPDATE WORK ORDER

export async function updateWorkOrder(
  id: string,
  input: UpdateWorkOrderInput,
): Promise<WorkOrderResponse> {
  const validId =
    validateWorkOrderId(id);

  const existing =
    await WorkOrder.findById(validId);

  if (!existing) {
    throw new ApiError(
      404,
      "Work order not found.",
    );
  }

  const currentData =
    extractWorkOrderData(existing);

  const mergedData: WorkOrderData = {
    ...currentData,
    ...input,
  };

  // Preserve the original quotation reference.
  // A direct work order cannot be converted
  // into a quotation-based order after creation.

  if (
    mergedData.quotationId !==
    currentData.quotationId
  ) {
    throw new ApiError(
      400,
      "The quotation reference cannot be changed after work order creation.",
    );
  }

  // Preserve quotation-linked relationships.

  if (currentData.quotationId) {
    if (
      mergedData.propertyId !==
        currentData.propertyId ||
      mergedData.unitId !==
        currentData.unitId ||
      mergedData.contractorId !==
        currentData.contractorId ||
      mergedData.maintenanceRequestId !==
        currentData.maintenanceRequestId
    ) {
      throw new ApiError(
        400,
        "Relationships of a quotation-based work order cannot be changed.",
      );
    }
  }

  // Match the existing frontend behaviour
  // when status changes.

  if (input.status === "Pending") {
    mergedData.progress = 0;
  }

  if (input.status === "Completed") {
    mergedData.progress = 100;
  }

  if (
    input.status === "In Progress" &&
    input.progress === undefined
  ) {
    mergedData.progress = Math.min(
      99,
      Math.max(
        1,
        currentData.progress,
      ),
    );
  }

  const resolved =
    await validateRelationships(
      mergedData,
      {
        creating: false,
        existing: currentData,
      },
    );

  // Prevent property or contractor changes when
  // linked financial records already exist.
  const relationshipsChanged =
    resolved.data.propertyId !==
      currentData.propertyId ||
    resolved.data.contractorId !==
      currentData.contractorId;

  if (relationshipsChanged) {
    const hasExpenses =
      await Expense.exists({
        workOrderId: existing._id,
      });

    if (hasExpenses) {
      throw new ApiError(
        409,
        "Cannot change the property or contractor of a work order with linked expenses.",
      );
    }
  }

  await checkDuplicateQuotation(
    resolved.data.quotationId,
    validId,
  );

  try {
    const { updated, maintenanceChanges } =
      await mongoose.connection.transaction(async (session) => {
        // Reject writes based on a stale work order snapshot.
        const updated = await WorkOrder.findOneAndUpdate(
          { _id: validId, updatedAt: existing.updatedAt },
          { $set: toDatabaseData(resolved.data) },
          {
            session,
            returnDocument: "after",
            runValidators: true,
          },
        );

        if (!updated) {
          throw new ApiError(
            409,
            "Work order changed. Refresh and try again.",
          );
        }

        // Reconcile both requests if a direct order was reassigned.
        const maintenanceChanges =
          await synchronizeMaintenanceFromWorkOrders(
            [
              currentData.maintenanceRequestId,
              updated.maintenanceRequestId?.toString() ?? null,
            ],
            session,
          );

        return { updated, maintenanceChanges };
      });

    await notifyMaintenanceStatusChanges(maintenanceChanges);

    const statusChanged = currentData.status !== updated.status;
    const contractorId = updated.contractorId?.toString() ?? null;
    const contractorChanged = currentData.contractorId !== contractorId;
    const priorityEscalated =
      currentData.priority !== updated.priority &&
      (updated.priority === "Urgent" ||
        (updated.priority === "High" &&
          (currentData.priority === "Low" || currentData.priority === "Medium")));

    if (statusChanged || contractorChanged || priorityEscalated) {
      const changes: string[] = [];

      if (statusChanged) {
        changes.push(`Status: ${currentData.status} to ${updated.status}.`);
      }

      if (contractorChanged) {
        changes.push(contractorId
          ? `Contractor assigned: ${resolved.names.contractor}.`
          : "Contractor assignment removed.");
      }

      if (priorityEscalated) {
        changes.push(`Priority: ${currentData.priority} to ${updated.priority}.`);
      }

      await notifyManagement({
        title: priorityEscalated && updated.priority === "Urgent"
          ? "Urgent work order"
          : statusChanged && updated.status === "Completed"
            ? "Work order completed"
            : statusChanged && updated.status === "Cancelled"
              ? "Work order cancelled"
              : statusChanged && updated.status === "In Progress"
                ? "Work order in progress"
                : statusChanged
                  ? "Work order status updated"
                  : contractorChanged
                    ? "Contractor assignment updated"
                    : "Work order priority escalated",
        message: `"${updated.title}". ${changes.join(" ")}`,
        category: "Work Order",
        priority: priorityEscalated && updated.priority === "Urgent"
          ? "Urgent"
          : (statusChanged && updated.status === "Cancelled") ||
              (priorityEscalated && updated.priority === "High")
            ? "High"
            : "Medium",
        entityId: updated._id.toString(),
        entityType: "WorkOrder",
        eventKey: `work-order:${updated._id.toString()}:updated:${updated.updatedAt.getTime()}:${updated.status}:${updated.priority}:${contractorId ?? "unassigned"}`,
      });
    }

    return formatWorkOrder(
      updated,
      resolved.names,
    );
  } catch (error) {
    return handleDuplicateError(error);
  }
}

/* ======================================================
   DELETE WORK ORDER
====================================================== */

export async function deleteWorkOrder(
  id: string,
): Promise<void> {
  const validId =
    validateWorkOrderId(id);

  const existing =
    await WorkOrder.findById(validId);

  if (!existing) {
    throw new ApiError(
      404,
      "Work order not found.",
    );
  }

  // Prevent deletion of work orders
  // with linked financial records.

  const hasExpenses =
    await Expense.exists({
      workOrderId: existing._id,
    });

  if (hasExpenses) {
    throw new ApiError(
      409,
      "Cannot delete this work order because it has expenses.",
    );
  }

  const { deleted, maintenanceChanges } =
    await mongoose.connection.transaction(async (session) => {
      const deleted = await WorkOrder.findOneAndDelete(
        { _id: validId, updatedAt: existing.updatedAt },
        { session },
      );

      if (!deleted) {
        throw new ApiError(
          409,
          "Work order changed. Refresh and try again.",
        );
      }

      const maintenanceChanges =
        await synchronizeMaintenanceFromWorkOrders(
          [deleted.maintenanceRequestId?.toString() ?? null],
          session,
        );

      return { deleted, maintenanceChanges };
    });

  await notifyMaintenanceStatusChanges(maintenanceChanges);

  await notifyManagement({
    title: "Work order deleted",
    message: `"${deleted.title}" was deleted.`,
    category: "Work Order",
    priority: "High",
    entityId: null,
    entityType: null,
    eventKey: `work-order:${deleted._id.toString()}:deleted`,
  });
}
