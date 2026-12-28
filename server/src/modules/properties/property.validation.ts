import { ApiError } from "../../utils/ApiError.js";

import {
  PROPERTY_TYPES,
  PROPERTY_STATUSES,
} from "./property.types.js";

import type {
  CreatePropertyInput,
  UpdatePropertyInput,
  PropertyType,
  PropertyStatus,
  PropertyQuery,
} from "./property.types.js";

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
      "Invalid request body.",
    );
  }

  return value as Record<string, unknown>;
}

function validateString(
  value: unknown,
  field: string,
  maxLength: number,
): string {
  if (
    typeof value !== "string" ||
    !value.trim()
  ) {
    throw new ApiError(
      400,
      `${field} is required.`,
    );
  }

  const result = value.trim();

  if (result.length > maxLength) {
    throw new ApiError(
      400,
      `${field} must not exceed ${maxLength} characters.`,
    );
  }

  return result;
}

function validateType(
  value: unknown,
): PropertyType {
  if (
    typeof value !== "string" ||
    !PROPERTY_TYPES.includes(value as PropertyType)
  ) {
    throw new ApiError(
      400,
      "Invalid property type.",
    );
  }

  return value as PropertyType;
}

function validateStatus(
  value: unknown,
): PropertyStatus {
  if (
    typeof value !== "string" ||
    !PROPERTY_STATUSES.includes(
      value as PropertyStatus,
    )
  ) {
    throw new ApiError(
      400,
      "Invalid property status.",
    );
  }

  return value as PropertyStatus;
}

function validateUnits(value: unknown): number {
  if (
    typeof value !== "number" ||
    !Number.isSafeInteger(value) ||
    value < 1
  ) {
    throw new ApiError(
      400,
      "Units must be a positive integer.",
    );
  }

  return value;
}

function validateMonthlyRent(
  value: unknown,
): number {
  if (
    typeof value !== "number" ||
    !Number.isFinite(value) ||
    value < 0
  ) {
    throw new ApiError(
      400,
      "Monthly rent must be zero or greater.",
    );
  }

  return value;
}

const allowedFields = [
  "name",
  "address",
  "city",
  "type",
  "status",
  "units",
  "monthlyRent",
  "owner",
];

function validateAllowedFields(
  body: Record<string, unknown>,
): void {
  for (const key of Object.keys(body)) {
    if (!allowedFields.includes(key)) {
      throw new ApiError(
        400,
        `Unknown property field: ${key}`,
      );
    }
  }
}

export function validateCreateProperty(
  input: unknown,
): CreatePropertyInput {
  const body = validateObject(input);

  validateAllowedFields(body);

  return {
    name: validateString(body.name, "Name", 150),

    address: validateString(
      body.address,
      "Address",
      500,
    ),

    city: validateString(body.city, "City", 100),

    type: validateType(body.type),

    status: validateStatus(body.status),

    units: validateUnits(body.units),

    monthlyRent: validateMonthlyRent(
      body.monthlyRent,
    ),

    owner: validateString(
      body.owner,
      "Owner",
      150,
    ),
  };
}

export function validateUpdateProperty(
  input: unknown,
): UpdatePropertyInput {
  const body = validateObject(input);

  validateAllowedFields(body);

  const data: UpdatePropertyInput = {};

  if ("name" in body) {
    data.name = validateString(
      body.name,
      "Name",
      150,
    );
  }

  if ("address" in body) {
    data.address = validateString(
      body.address,
      "Address",
      500,
    );
  }

  if ("city" in body) {
    data.city = validateString(
      body.city,
      "City",
      100,
    );
  }

  if ("type" in body) {
    data.type = validateType(body.type);
  }

  if ("status" in body) {
    data.status = validateStatus(body.status);
  }

  if ("units" in body) {
    data.units = validateUnits(body.units);
  }

  if ("monthlyRent" in body) {
    data.monthlyRent = validateMonthlyRent(
      body.monthlyRent,
    );
  }

  if ("owner" in body) {
    data.owner = validateString(
      body.owner,
      "Owner",
      150,
    );
  }

  if (Object.keys(data).length === 0) {
    throw new ApiError(
      400,
      "At least one property field is required.",
    );
  }

  return data;
}

function validatePositiveInteger(
  value: unknown,
  defaultValue: number,
  field: string,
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
      `Invalid ${field} value.`,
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

export function validatePropertyQuery(
  input: Record<string, unknown>,
): PropertyQuery {
  const query: PropertyQuery = {
    page: validatePositiveInteger(
      input.page,
      1,
      "Page",
      100000,
    ),

    limit: validatePositiveInteger(
      input.limit,
      10,
      "Limit",
      100,
    ),
  };

  if (input.search !== undefined) {
    if (
      typeof input.search !== "string" ||
      input.search.length > 150
    ) {
      throw new ApiError(
        400,
        "Invalid search value.",
      );
    }

    query.search = input.search.trim();
  }

  if (input.type !== undefined) {
    query.type = validateType(input.type);
  }

  if (input.status !== undefined) {
    query.status = validateStatus(input.status);
  }

  return query;
}