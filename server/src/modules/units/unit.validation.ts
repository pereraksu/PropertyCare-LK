import mongoose from "mongoose";

import { ApiError } from "../../utils/ApiError.js";

import {
  UNIT_TYPES,
  UNIT_STATUSES,
} from "./unit.types.js";

import type {
  CreateUnitInput,
  UpdateUnitInput,
  UnitQuery,
  UnitType,
  UnitStatus,
} from "./unit.types.js";

const ALLOWED_FIELDS = [
  "propertyId",
  "unitNumber",
  "type",
  "floor",
  "bedrooms",
  "bathrooms",
  "area",
  "monthlyRent",
  "status",
  "tenantName",
  "description",
] as const;

function validateObject(
  value: unknown,
): Record<string, unknown> {
  if (
    !value ||
    typeof value !== "object" ||
    Array.isArray(value)
  ) {
    throw new ApiError(
      400,
      "Invalid request body.",
    );
  }

  return value as Record<string, unknown>;
}

function validateFields(
  body: Record<string, unknown>,
): void {
  for (const key of Object.keys(body)) {
    if (
      !ALLOWED_FIELDS.includes(
        key as (typeof ALLOWED_FIELDS)[number],
      )
    ) {
      throw new ApiError(
        400,
        `Unknown field: ${key}.`,
      );
    }
  }
}

export function validateUnitId(
  id: unknown,
): string {
  if (
    typeof id !== "string" ||
    !mongoose.isObjectIdOrHexString(id)
  ) {
    throw new ApiError(
      400,
      "Invalid unit ID.",
    );
  }

  return id;
}

function validatePropertyId(
  value: unknown,
): string {
  if (
    typeof value !== "string" ||
    !mongoose.isObjectIdOrHexString(value)
  ) {
    throw new ApiError(
      400,
      "Invalid property ID.",
    );
  }

  return value;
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

function validateNumber(
  value: unknown,
  field: string,
  integer = false,
): number {
  if (
    typeof value !== "number" ||
    !Number.isFinite(value) ||
    value < 0
  ) {
    throw new ApiError(
      400,
      `${field} must be a non-negative number.`,
    );
  }

  if (
    integer &&
    !Number.isSafeInteger(value)
  ) {
    throw new ApiError(
      400,
      `${field} must be an integer.`,
    );
  }

  return value;
}

function validateType(
  value: unknown,
): UnitType {
  if (
    typeof value !== "string" ||
    !UNIT_TYPES.includes(value as UnitType)
  ) {
    throw new ApiError(
      400,
      "Invalid unit type.",
    );
  }

  return value as UnitType;
}

function validateStatus(
  value: unknown,
): UnitStatus {
  if (
    typeof value !== "string" ||
    !UNIT_STATUSES.includes(
      value as UnitStatus,
    )
  ) {
    throw new ApiError(
      400,
      "Invalid unit status.",
    );
  }

  return value as UnitStatus;
}

// CREATE validation

export function validateCreateUnit(
  input: unknown,
): CreateUnitInput {
  const body = validateObject(input);

  validateFields(body);

  return {
    propertyId: validatePropertyId(
      body.propertyId,
    ),

    unitNumber: validateString(
      body.unitNumber,
      "Unit number",
      50,
    ).toUpperCase(),

    type: validateType(body.type),

    floor: validateString(
      body.floor,
      "Floor",
      50,
    ),

    bedrooms: validateNumber(
      body.bedrooms,
      "Bedrooms",
      true,
    ),

    bathrooms: validateNumber(
      body.bathrooms,
      "Bathrooms",
      true,
    ),

    area: validateNumber(
      body.area,
      "Area",
    ),

    monthlyRent: validateNumber(
      body.monthlyRent,
      "Monthly rent",
    ),

    status: validateStatus(
      body.status === undefined
        ? "Vacant"
        : body.status,
    ),

    tenantName: validateString(
      body.tenantName === undefined
        ? ""
        : body.tenantName,
      "Tenant name",
      150,
      false,
    ),

    description: validateString(
      body.description === undefined
        ? ""
        : body.description,
      "Description",
      2000,
      false,
    ),
  };
}

// UPDATE validation

export function validateUpdateUnit(
  input: unknown,
): UpdateUnitInput {
  const body = validateObject(input);

  validateFields(body);

  if (Object.keys(body).length === 0) {
    throw new ApiError(
      400,
      "At least one field is required.",
    );
  }

  const result: UpdateUnitInput = {};

  if ("propertyId" in body) {
    result.propertyId =
      validatePropertyId(body.propertyId);
  }

  if ("unitNumber" in body) {
    result.unitNumber = validateString(
      body.unitNumber,
      "Unit number",
      50,
    ).toUpperCase();
  }

  if ("type" in body) {
    result.type = validateType(body.type);
  }

  if ("floor" in body) {
    result.floor = validateString(
      body.floor,
      "Floor",
      50,
    );
  }

  if ("bedrooms" in body) {
    result.bedrooms = validateNumber(
      body.bedrooms,
      "Bedrooms",
      true,
    );
  }

  if ("bathrooms" in body) {
    result.bathrooms = validateNumber(
      body.bathrooms,
      "Bathrooms",
      true,
    );
  }

  if ("area" in body) {
    result.area = validateNumber(
      body.area,
      "Area",
    );
  }

  if ("monthlyRent" in body) {
    result.monthlyRent = validateNumber(
      body.monthlyRent,
      "Monthly rent",
    );
  }

  if ("status" in body) {
    result.status = validateStatus(
      body.status,
    );
  }

  if ("tenantName" in body) {
    result.tenantName = validateString(
      body.tenantName,
      "Tenant name",
      150,
      false,
    );
  }

  if ("description" in body) {
    result.description = validateString(
      body.description,
      "Description",
      2000,
      false,
    );
  }

  return result;
}

// Pagination validation

function validatePagination(
  value: unknown,
  field: string,
  defaultValue: number,
  max: number,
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
    result > max
  ) {
    throw new ApiError(
      400,
      `Invalid ${field}.`,
    );
  }

  return result;
}

// GET query validation

export function validateUnitQuery(
  input: unknown,
): UnitQuery {
  const query = validateObject(input);

  const result: UnitQuery = {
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
    const search = validateString(
      query.search,
      "Search",
      150,
      false,
    );

    if (search) {
      result.search = search;
    }
  }

  if (query.propertyId !== undefined) {
    result.propertyId =
      validatePropertyId(query.propertyId);
  }

  if (query.type !== undefined) {
    result.type = validateType(query.type);
  }

  if (query.status !== undefined) {
    result.status = validateStatus(
      query.status,
    );
  }

  return result;
}