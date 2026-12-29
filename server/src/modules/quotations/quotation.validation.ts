
import mongoose from "mongoose";

import { ApiError } from "../../utils/ApiError.js";

import {
  QUOTATION_STATUSES,
  type CreateQuotationInput,
  type UpdateQuotationInput,
  type QuotationQuery,
} from "./quotation.types.js";

const ALLOWED_FIELDS = [
  "title",
  "propertyId",
  "maintenanceRequestId",
  "contractorId",
  "amount",
  "quotationDate",
  "validUntil",
  "status",
  "description",
  "notes",
] as const;

// Validate request object

function validateObject(
  value: unknown,
): Record<string, unknown> {
  if (
    typeof value !== "object" ||
    value === null ||
    Array.isArray(value)
  ) {
    throw new ApiError(400, "Invalid request data.");
  }

  return value as Record<string, unknown>;
}

// Reject unknown request fields

function validateFields(
  data: Record<string, unknown>,
): void {
  const unknownFields = Object.keys(data).filter(
    (field) =>
      !ALLOWED_FIELDS.includes(
        field as (typeof ALLOWED_FIELDS)[number],
      ),
  );

  if (unknownFields.length > 0) {
    throw new ApiError(
      400,
      `Unknown fields: ${unknownFields.join(", ")}.`,
    );
  }
}

// Validate MongoDB ObjectId

function validateId(
  value: unknown,
  fieldName: string,
): string {
  if (
    typeof value !== "string" ||
    !mongoose.isObjectIdOrHexString(value)
  ) {
    throw new ApiError(
      400,
      `Invalid ${fieldName}.`,
    );
  }

  return value;
}

export function validateQuotationId(
  value: unknown,
): string {
  return validateId(value, "quotation ID");
}

// Validate text fields

function validateString(
  value: unknown,
  fieldName: string,
  maxLength: number,
  required = true,
): string {
  if (typeof value !== "string") {
    throw new ApiError(
      400,
      `${fieldName} must be a string.`,
    );
  }

  const normalizedValue = value.trim();

  if (required && !normalizedValue) {
    throw new ApiError(
      400,
      `${fieldName} is required.`,
    );
  }

  if (normalizedValue.length > maxLength) {
    throw new ApiError(
      400,
      `${fieldName} cannot exceed ${maxLength} characters.`,
    );
  }

  return normalizedValue;
}

// Validate enum values

function validateEnum<T extends string>(
  value: unknown,
  allowedValues: readonly T[],
  fieldName: string,
): T {
  if (
    typeof value !== "string" ||
    !allowedValues.includes(value as T)
  ) {
    throw new ApiError(
      400,
      `Invalid ${fieldName}. Allowed values: ${allowedValues.join(", ")}.`,
    );
  }

  return value as T;
}

// Validate quotation amount

function validateAmount(
  value: unknown,
): number {
  if (
    typeof value !== "number" ||
    !Number.isFinite(value) ||
    value <= 0
  ) {
    throw new ApiError(
      400,
      "Quotation amount must be a positive finite number.",
    );
  }

  return value;
}

// Validate YYYY-MM-DD date

function validateDate(
  value: unknown,
  fieldName: string,
): string {
  if (
    typeof value !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value)
  ) {
    throw new ApiError(
      400,
      `${fieldName} must use YYYY-MM-DD format.`,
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
      `${fieldName} is invalid.`,
    );
  }

  return value;
}

// Validate date relationship

export function validateQuotationDates(
  quotationDate: string,
  validUntil: string,
): void {
  if (validUntil < quotationDate) {
    throw new ApiError(
      400,
      "Valid until date cannot be before quotation date.",
    );
  }
}

// CREATE quotation validation

export function validateCreateQuotation(
  body: unknown,
): CreateQuotationInput {
  const data = validateObject(body);

  validateFields(data);

  const quotationDate = validateDate(
    data.quotationDate,
    "Quotation date",
  );

  const validUntil = validateDate(
    data.validUntil,
    "Valid until date",
  );

  validateQuotationDates(
    quotationDate,
    validUntil,
  );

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

    maintenanceRequestId: validateId(
      data.maintenanceRequestId,
      "maintenance request ID",
    ),

    contractorId: validateId(
      data.contractorId,
      "contractor ID",
    ),

    amount: validateAmount(data.amount),

    quotationDate,

    validUntil,

    status:
      data.status === undefined
        ? "Pending"
        : validateEnum(
            data.status,
            QUOTATION_STATUSES,
            "status",
          ),

    description: validateString(
      data.description,
      "Description",
      3000,
    ),

    notes:
      data.notes === undefined
        ? ""
        : validateString(
            data.notes,
            "Notes",
            2000,
            false,
          ),
  };
}

// UPDATE quotation validation

export function validateUpdateQuotation(
  body: unknown,
): UpdateQuotationInput {
  const data = validateObject(body);

  validateFields(data);

  if (Object.keys(data).length === 0) {
    throw new ApiError(
      400,
      "At least one field must be provided.",
    );
  }

  const updates: UpdateQuotationInput = {};

  if ("title" in data) {
    updates.title = validateString(
      data.title,
      "Title",
      150,
    );
  }

  if ("propertyId" in data) {
    updates.propertyId = validateId(
      data.propertyId,
      "property ID",
    );
  }

  if ("maintenanceRequestId" in data) {
    updates.maintenanceRequestId = validateId(
      data.maintenanceRequestId,
      "maintenance request ID",
    );
  }

  if ("contractorId" in data) {
    updates.contractorId = validateId(
      data.contractorId,
      "contractor ID",
    );
  }

  if ("amount" in data) {
    updates.amount = validateAmount(
      data.amount,
    );
  }

  if ("quotationDate" in data) {
    updates.quotationDate = validateDate(
      data.quotationDate,
      "Quotation date",
    );
  }

  if ("validUntil" in data) {
    updates.validUntil = validateDate(
      data.validUntil,
      "Valid until date",
    );
  }

  if ("status" in data) {
    updates.status = validateEnum(
      data.status,
      QUOTATION_STATUSES,
      "status",
    );
  }

  if ("description" in data) {
    updates.description = validateString(
      data.description,
      "Description",
      3000,
    );
  }

  if ("notes" in data) {
    updates.notes = validateString(
      data.notes,
      "Notes",
      2000,
      false,
    );
  }

  if (
    updates.quotationDate !== undefined &&
    updates.validUntil !== undefined
  ) {
    validateQuotationDates(
      updates.quotationDate,
      updates.validUntil,
    );
  }

  return updates;
}

// Validate pagination values

function validatePagination(
  value: unknown,
  fieldName: string,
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
      `${fieldName} must be a positive integer.`,
    );
  }

  const numberValue = Number(value);

  if (
    !Number.isSafeInteger(numberValue) ||
    numberValue < 1 ||
    numberValue > maxValue
  ) {
    throw new ApiError(
      400,
      `${fieldName} must be between 1 and ${maxValue}.`,
    );
  }

  return numberValue;
}

// GET quotations query validation

export function validateQuotationQuery(
  query: unknown,
): QuotationQuery {
  const data = validateObject(query);

  const result: QuotationQuery = {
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
      result.search = search;
    }
  }

  if (data.propertyId !== undefined) {
    result.propertyId = validateId(
      data.propertyId,
      "property ID",
    );
  }

  if (
    data.maintenanceRequestId !== undefined
  ) {
    result.maintenanceRequestId = validateId(
      data.maintenanceRequestId,
      "maintenance request ID",
    );
  }

  if (data.contractorId !== undefined) {
    result.contractorId = validateId(
      data.contractorId,
      "contractor ID",
    );
  }

  if (data.status !== undefined) {
    result.status = validateEnum(
      data.status,
      QUOTATION_STATUSES,
      "status",
    );
  }

  return result;
}
