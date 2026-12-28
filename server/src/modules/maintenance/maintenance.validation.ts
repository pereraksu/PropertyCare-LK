
import mongoose from "mongoose";

import { ApiError } from "../../utils/ApiError.js";

import {
  MAINTENANCE_CATEGORIES,
  MAINTENANCE_PRIORITIES,
  MAINTENANCE_STATUSES,
} from "./maintenance.types.js";

import type {
  CreateMaintenanceInput,
  UpdateMaintenanceInput,
  MaintenanceQuery,
} from "./maintenance.types.js";

const ALLOWED_FIELDS = [
  "title",
  "propertyId",
  "unitId",
  "category",
  "description",
  "priority",
  "status",
  "reportedDate",
  "assignedTo",
  "estimatedCost",
];

function validateObject(
  input: unknown,
): Record<string, unknown> {
  if (
    !input ||
    typeof input !== "object" ||
    Array.isArray(input)
  ) {
    throw new ApiError(
      400,
      "Invalid request data.",
    );
  }

  return input as Record<string, unknown>;
}

function validateFields(
  data: Record<string, unknown>,
): void {
  for (const field of Object.keys(data)) {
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

  return value;
}

export function validateMaintenanceId(
  value: unknown,
): string {
  return validateId(
    value,
    "maintenance request ID",
  );
}

function validateUnitId(
  value: unknown,
): string | null {
  if (value === null) {
    return null;
  }

  return validateId(value, "unit ID");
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
      `Invalid ${field}. Allowed values: ${allowedValues.join(", ")}.`,
    );
  }

  return value as T;
}

function validateCost(
  value: unknown,
): number {
  if (
    typeof value !== "number" ||
    !Number.isFinite(value) ||
    value < 0
  ) {
    throw new ApiError(
      400,
      "Estimated cost must be a non-negative finite number.",
    );
  }

  return value;
}

function validateDate(
  value: unknown,
): string {
  if (
    typeof value !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value)
  ) {
    throw new ApiError(
      400,
      "Reported date must use YYYY-MM-DD format.",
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
      "Reported date is invalid.",
    );
  }

  return value;
}

export function validateCreateMaintenance(
  input: unknown,
): CreateMaintenanceInput {
  const data = validateObject(input);

  validateFields(data);

  return {
    title: validateString(
      data.title,
      "Title",
      150,
    ),

    propertyId: validateId(
      data.propertyId,
      "property ID",
    ),

    unitId:
      data.unitId === undefined
        ? null
        : validateUnitId(data.unitId),

    category: validateEnum(
      data.category,
      MAINTENANCE_CATEGORIES,
      "category",
    ),

    description: validateString(
      data.description,
      "Description",
      3000,
    ),

    priority: validateEnum(
      data.priority === undefined
        ? "Medium"
        : data.priority,
      MAINTENANCE_PRIORITIES,
      "priority",
    ),

    status: validateEnum(
      data.status === undefined
        ? "Pending"
        : data.status,
      MAINTENANCE_STATUSES,
      "status",
    ),

    reportedDate: validateDate(
      data.reportedDate,
    ),

    assignedTo: validateString(
      data.assignedTo === undefined
        ? ""
        : data.assignedTo,
      "Assigned contractor",
      150,
      false,
    ),

    estimatedCost: validateCost(
      data.estimatedCost === undefined
        ? 0
        : data.estimatedCost,
    ),
  };
}

export function validateUpdateMaintenance(
  input: unknown,
): UpdateMaintenanceInput {
  const data = validateObject(input);

  validateFields(data);

  if (Object.keys(data).length === 0) {
    throw new ApiError(
      400,
      "At least one field is required for an update.",
    );
  }

  const result: UpdateMaintenanceInput = {};

  if ("title" in data) {
    result.title = validateString(
      data.title,
      "Title",
      150,
    );
  }

  if ("propertyId" in data) {
    result.propertyId = validateId(
      data.propertyId,
      "property ID",
    );
  }

  if ("unitId" in data) {
    result.unitId = validateUnitId(
      data.unitId,
    );
  }

  if ("category" in data) {
    result.category = validateEnum(
      data.category,
      MAINTENANCE_CATEGORIES,
      "category",
    );
  }

  if ("description" in data) {
    result.description = validateString(
      data.description,
      "Description",
      3000,
    );
  }

  if ("priority" in data) {
    result.priority = validateEnum(
      data.priority,
      MAINTENANCE_PRIORITIES,
      "priority",
    );
  }

  if ("status" in data) {
    result.status = validateEnum(
      data.status,
      MAINTENANCE_STATUSES,
      "status",
    );
  }

  if ("reportedDate" in data) {
    result.reportedDate = validateDate(
      data.reportedDate,
    );
  }

  if ("assignedTo" in data) {
    result.assignedTo = validateString(
      data.assignedTo,
      "Assigned contractor",
      150,
      false,
    );
  }

  if ("estimatedCost" in data) {
    result.estimatedCost = validateCost(
      data.estimatedCost,
    );
  }

  return result;
}

function validatePagination(
  value: unknown,
  field: string,
  defaultValue: number,
  maximum: number,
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
      `${field} must be a positive integer.`,
    );
  }

  const number = Number(value);

  if (
    !Number.isSafeInteger(number) ||
    number < 1 ||
    number > maximum
  ) {
    throw new ApiError(
      400,
      `${field} must be between 1 and ${maximum}.`,
    );
  }

  return number;
}

export function validateMaintenanceQuery(
  input: unknown,
): MaintenanceQuery {
  const data = validateObject(input);

  const query: MaintenanceQuery = {
    page: validatePagination(
      data.page,
      "Page",
      1,
      1000000,
    ),

    limit: validatePagination(
      data.limit,
      "Limit",
      10,
      100,
    ),
  };

  if (data.search !== undefined) {
    const search = validateString(
      data.search,
      "Search",
      150,
      false,
    );

    if (search) {
      query.search = search;
    }
  }

  if (data.propertyId !== undefined) {
    query.propertyId = validateId(
      data.propertyId,
      "property ID",
    );
  }

  if (data.unitId !== undefined) {
    query.unitId = validateId(
      data.unitId,
      "unit ID",
    );
  }

  if (data.category !== undefined) {
    query.category = validateEnum(
      data.category,
      MAINTENANCE_CATEGORIES,
      "category",
    );
  }

  if (data.priority !== undefined) {
    query.priority = validateEnum(
      data.priority,
      MAINTENANCE_PRIORITIES,
      "priority",
    );
  }

  if (data.status !== undefined) {
    query.status = validateEnum(
      data.status,
      MAINTENANCE_STATUSES,
      "status",
    );
  }

  return query;
}
