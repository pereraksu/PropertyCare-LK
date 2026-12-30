
import mongoose from "mongoose";

import { ApiError } from "../../utils/ApiError.js";

import {
  WORK_ORDER_STATUSES,
  WORK_ORDER_PRIORITIES,
  type CreateWorkOrderInput,
  type UpdateWorkOrderInput,
  type WorkOrderQuery,
  type WorkOrderData,
} from "./workOrder.types.js";

const ALLOWED_FIELDS = [
  "title",
  "propertyId",
  "unitId",
  "contractorId",
  "maintenanceRequestId",
  "quotationId",
  "description",
  "priority",
  "status",
  "startDate",
  "dueDate",
  "estimatedCost",
  "actualCost",
  "progress",
  "notes",
];

function validateObject(
  value: unknown,
): Record<string, unknown> {
  if (
    typeof value !== "object" ||
    value === null ||
    Array.isArray(value)
  ) {
    throw new ApiError(
      400,
      "Request body must be an object.",
    );
  }

  return value as Record<string, unknown>;
}

function validateFields(
  body: Record<string, unknown>,
): void {
  for (const field of Object.keys(body)) {
    if (!ALLOWED_FIELDS.includes(field)) {
      throw new ApiError(
        400,
        `Unknown field: ${field}.`,
      );
    }
  }
}

function validateId(
  value: unknown,
  field: string,
): string {
  if (
    typeof value !== "string" ||
    !mongoose.isObjectIdOrHexString(value)
  ) {
    throw new ApiError(
      400,
      `Invalid ${field}.`,
    );
  }

  return value.toLowerCase();
}

export function validateWorkOrderId(
  value: unknown,
): string {
  return validateId(value, "work order ID");
}

function validateNullableId(
  value: unknown,
  field: string,
): string | null {
  if (value === null) {
    return null;
  }

  return validateId(value, field);
}

function validateString(
  value: unknown,
  field: string,
  maxLength: number,
  required = true,
): string {
  if (typeof value !== "string") {
    throw new ApiError(
      400,
      `${field} must be a string.`,
    );
  }

  const result = value.trim();

  if (required && !result) {
    throw new ApiError(
      400,
      `${field} is required.`,
    );
  }

  if (result.length > maxLength) {
    throw new ApiError(
      400,
      `${field} cannot exceed ${maxLength} characters.`,
    );
  }

  return result;
}

function validateEnum<T extends string>(
  value: unknown,
  allowedValues: readonly T[],
  field: string,
): T {
  if (
    typeof value !== "string" ||
    !allowedValues.includes(value as T)
  ) {
    throw new ApiError(
      400,
      `${field} must be one of: ${allowedValues.join(", ")}.`,
    );
  }

  return value as T;
}

function validateCost(
  value: unknown,
  field: string,
): number {
  if (
    typeof value !== "number" ||
    !Number.isFinite(value) ||
    value < 0
  ) {
    throw new ApiError(
      400,
      `${field} must be a valid non-negative number.`,
    );
  }

  return value;
}

function validateProgress(
  value: unknown,
): number {
  if (
    typeof value !== "number" ||
    !Number.isSafeInteger(value) ||
    value < 0 ||
    value > 100
  ) {
    throw new ApiError(
      400,
      "Progress must be a whole number between 0 and 100.",
    );
  }

  return value;
}

function validateDate(
  value: unknown,
  field: string,
): string {
  if (
    typeof value !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value)
  ) {
    throw new ApiError(
      400,
      `${field} must use YYYY-MM-DD format.`,
    );
  }

  const date = new Date(
    `${value}T00:00:00.000Z`,
  );

  if (
    Number.isNaN(date.getTime()) ||
    date.toISOString().slice(0, 10) !== value
  ) {
    throw new ApiError(
      400,
      `${field} must be a valid date.`,
    );
  }

  return value;
}

export function validateWorkOrderRules(
  data: WorkOrderData,
): void {
  if (data.dueDate < data.startDate) {
    throw new ApiError(
      400,
      "Due date cannot be before the start date.",
    );
  }

  if (
    data.status === "Pending" &&
    data.progress !== 0
  ) {
    throw new ApiError(
      400,
      "Pending work orders must have 0% progress.",
    );
  }

  if (data.status === "In Progress") {
    if (!data.contractorId) {
      throw new ApiError(
        400,
        "A contractor is required for in-progress work orders.",
      );
    }

    if (
      data.progress < 1 ||
      data.progress > 99
    ) {
      throw new ApiError(
        400,
        "In-progress work orders must have progress between 1 and 99.",
      );
    }
  }

  if (data.status === "Completed") {
    if (!data.contractorId) {
      throw new ApiError(
        400,
        "A contractor is required for completed work orders.",
      );
    }

    if (data.progress !== 100) {
      throw new ApiError(
        400,
        "Completed work orders must have 100% progress.",
      );
    }
  }
}

export function validateCreateWorkOrder(
  value: unknown,
): CreateWorkOrderInput {
  const body = validateObject(value);

  validateFields(body);

  const data: CreateWorkOrderInput = {
    title: validateString(
      body.title,
      "Title",
      150,
    ),

    propertyId: validateId(
      body.propertyId,
      "property ID",
    ),

    unitId:
      body.unitId === undefined
        ? null
        : validateNullableId(
            body.unitId,
            "unit ID",
          ),

    contractorId:
      body.contractorId === undefined
        ? null
        : validateNullableId(
            body.contractorId,
            "contractor ID",
          ),

    maintenanceRequestId:
      body.maintenanceRequestId === undefined
        ? null
        : validateNullableId(
            body.maintenanceRequestId,
            "maintenance request ID",
          ),

    quotationId:
      body.quotationId === undefined
        ? null
        : validateNullableId(
            body.quotationId,
            "quotation ID",
          ),

    description: validateString(
      body.description === undefined
        ? ""
        : body.description,
      "Description",
      3000,
      false,
    ),

    priority: validateEnum(
      body.priority === undefined
        ? "Medium"
        : body.priority,
      WORK_ORDER_PRIORITIES,
      "Priority",
    ),

    status: validateEnum(
      body.status === undefined
        ? "Pending"
        : body.status,
      WORK_ORDER_STATUSES,
      "Status",
    ),

    startDate: validateDate(
      body.startDate,
      "Start date",
    ),

    dueDate: validateDate(
      body.dueDate,
      "Due date",
    ),

    estimatedCost: validateCost(
      body.estimatedCost === undefined
        ? 0
        : body.estimatedCost,
      "Estimated cost",
    ),

    actualCost: validateCost(
      body.actualCost === undefined
        ? 0
        : body.actualCost,
      "Actual cost",
    ),

    progress: validateProgress(
      body.progress === undefined
        ? 0
        : body.progress,
    ),

    notes: validateString(
      body.notes === undefined
        ? ""
        : body.notes,
      "Notes",
      2000,
      false,
    ),
  };

  // Final cross-field validation is performed
  // after quotation relationships are resolved
  // in the service layer.

  return data;
}

export function validateUpdateWorkOrder(
  value: unknown,
): UpdateWorkOrderInput {
  const body = validateObject(value);

  validateFields(body);

  if (Object.keys(body).length === 0) {
    throw new ApiError(
      400,
      "At least one field is required.",
    );
  }

  const data: UpdateWorkOrderInput = {};

  if ("title" in body) {
    data.title = validateString(
      body.title,
      "Title",
      150,
    );
  }

  if ("propertyId" in body) {
    data.propertyId = validateId(
      body.propertyId,
      "property ID",
    );
  }

  if ("unitId" in body) {
    data.unitId = validateNullableId(
      body.unitId,
      "unit ID",
    );
  }

  if ("contractorId" in body) {
    data.contractorId = validateNullableId(
      body.contractorId,
      "contractor ID",
    );
  }

  if ("maintenanceRequestId" in body) {
    data.maintenanceRequestId =
      validateNullableId(
        body.maintenanceRequestId,
        "maintenance request ID",
      );
  }

  if ("quotationId" in body) {
    data.quotationId = validateNullableId(
      body.quotationId,
      "quotation ID",
    );
  }

  if ("description" in body) {
    data.description = validateString(
      body.description,
      "Description",
      3000,
      false,
    );
  }

  if ("priority" in body) {
    data.priority = validateEnum(
      body.priority,
      WORK_ORDER_PRIORITIES,
      "Priority",
    );
  }

  if ("status" in body) {
    data.status = validateEnum(
      body.status,
      WORK_ORDER_STATUSES,
      "Status",
    );
  }

  if ("startDate" in body) {
    data.startDate = validateDate(
      body.startDate,
      "Start date",
    );
  }

  if ("dueDate" in body) {
    data.dueDate = validateDate(
      body.dueDate,
      "Due date",
    );
  }

  if ("estimatedCost" in body) {
    data.estimatedCost = validateCost(
      body.estimatedCost,
      "Estimated cost",
    );
  }

  if ("actualCost" in body) {
    data.actualCost = validateCost(
      body.actualCost,
      "Actual cost",
    );
  }

  if ("progress" in body) {
    data.progress = validateProgress(
      body.progress,
    );
  }

  if ("notes" in body) {
    data.notes = validateString(
      body.notes,
      "Notes",
      2000,
      false,
    );
  }

  return data;
}

function validatePagination(
  value: unknown,
  field: string,
  defaultValue: number,
  maxValue: number,
): number {
  if (value === undefined) {
    return defaultValue;
  }

  if (
    typeof value !== "string" ||
    !/^\d+$/.test(value)
  ) {
    throw new ApiError(
      400,
      `Invalid ${field}.`,
    );
  }

  const result = Number(value);

  if (
    !Number.isSafeInteger(result) ||
    result < 1 ||
    result > maxValue
  ) {
    throw new ApiError(
      400,
      `${field} must be between 1 and ${maxValue}.`,
    );
  }

  return result;
}

export function validateWorkOrderQuery(
  query: Record<string, unknown>,
): WorkOrderQuery {
  const result: WorkOrderQuery = {
    page: validatePagination(
      query.page,
      "page",
      1,
      1000000,
    ),

    limit: validatePagination(
      query.limit,
      "limit",
      10,
      100,
    ),
  };

  if (query.search !== undefined) {
    result.search = validateString(
      query.search,
      "Search",
      150,
      false,
    );
  }

  if (query.propertyId !== undefined) {
    result.propertyId = validateId(
      query.propertyId,
      "property ID",
    );
  }

  if (query.unitId !== undefined) {
    result.unitId = validateId(
      query.unitId,
      "unit ID",
    );
  }

  if (query.contractorId !== undefined) {
    result.contractorId = validateId(
      query.contractorId,
      "contractor ID",
    );
  }

  if (
    query.maintenanceRequestId !== undefined
  ) {
    result.maintenanceRequestId = validateId(
      query.maintenanceRequestId,
      "maintenance request ID",
    );
  }

  if (query.quotationId !== undefined) {
    result.quotationId = validateId(
      query.quotationId,
      "quotation ID",
    );
  }

  if (query.priority !== undefined) {
    result.priority = validateEnum(
      query.priority,
      WORK_ORDER_PRIORITIES,
      "Priority",
    );
  }

  if (query.status !== undefined) {
    result.status = validateEnum(
      query.status,
      WORK_ORDER_STATUSES,
      "Status",
    );
  }

  return result;
}
