
import mongoose from "mongoose";
import { ApiError } from "../../utils/ApiError.js";

import {
  CONTRACTOR_STATUSES,
  CONTRACTOR_SPECIALIZATIONS,
} from "./contractor.types.js";

import type {
  CreateContractorInput,
  UpdateContractorInput,
  ContractorQuery,
} from "./contractor.types.js";

const ALLOWED_FIELDS = [
  "name",
  "company",
  "specialization",
  "phone",
  "email",
  "address",
  "status",
  "experience",
  "completedJobs",
  "rating",
  "registeredDate",
  "notes",
] as const;

// Validate request body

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

// Reject unsupported fields

function validateFields(
  data: Record<string, unknown>,
): void {
  const allowedFields = new Set<string>(
    ALLOWED_FIELDS,
  );

  for (const key of Object.keys(data)) {
    if (!allowedFields.has(key)) {
      throw new ApiError(
        400,
        `Unknown field: ${key}.`,
      );
    }
  }
}

// Validate MongoDB ObjectId

export function validateContractorId(
  value: unknown,
): string {
  if (
    typeof value !== "string" ||
    !mongoose.isObjectIdOrHexString(value)
  ) {
    throw new ApiError(
      400,
      "Invalid contractor ID.",
    );
  }

  return value;
}

// Validate strings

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
      `${field} must not exceed ${maxLength} characters.`,
    );
  }

  return result;
}

// Validate phone number

function validatePhone(
  value: unknown,
): string {
  const phone = validateString(
    value,
    "Phone number",
    30,
  );

  if (
    !/^\+?[0-9][0-9 ()-]{5,28}$/.test(phone)
  ) {
    throw new ApiError(
      400,
      "Invalid phone number.",
    );
  }

  return phone;
}

// Validate email address

function validateEmail(
  value: unknown,
): string {
  const email = validateString(
    value,
    "Email address",
    254,
  ).toLowerCase();

  if (
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  ) {
    throw new ApiError(
      400,
      "Invalid email address.",
    );
  }

  return email;
}

// Validate enum values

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

// Validate non-negative integers

function validateInteger(
  value: unknown,
  field: string,
): number {
  if (
    typeof value !== "number" ||
    !Number.isSafeInteger(value) ||
    value < 0
  ) {
    throw new ApiError(
      400,
      `${field} must be a non-negative integer.`,
    );
  }

  return value;
}

// Validate contractor rating

function validateRating(
  value: unknown,
): number {
  if (
    typeof value !== "number" ||
    !Number.isFinite(value) ||
    value < 0 ||
    value > 5
  ) {
    throw new ApiError(
      400,
      "Rating must be a number between 0 and 5.",
    );
  }

  return value;
}

// Validate YYYY-MM-DD date

function validateDate(
  value: unknown,
): string {
  if (
    typeof value !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value)
  ) {
    throw new ApiError(
      400,
      "Registered date must use YYYY-MM-DD format.",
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
      "Registered date is invalid.",
    );
  }

  return value;
}

// Create contractor validation

export function validateCreateContractor(
  body: unknown,
): CreateContractorInput {
  const data = validateObject(body);

  validateFields(data);

  return {
    name: validateString(
      data.name,
      "Contractor name",
      150,
    ),

    company: validateString(
      data.company,
      "Company name",
      150,
    ),

    specialization: validateEnum(
      data.specialization,
      CONTRACTOR_SPECIALIZATIONS,
      "specialization",
    ),

    phone: validatePhone(data.phone),

    email: validateEmail(data.email),

    address: validateString(
      data.address,
      "Address",
      500,
    ),

    status: validateEnum(
      data.status === undefined
        ? "Available"
        : data.status,
      CONTRACTOR_STATUSES,
      "status",
    ),

    experience: validateInteger(
      data.experience === undefined
        ? 0
        : data.experience,
      "Experience",
    ),

    completedJobs: validateInteger(
      data.completedJobs === undefined
        ? 0
        : data.completedJobs,
      "Completed jobs",
    ),

    rating: validateRating(
      data.rating === undefined
        ? 0
        : data.rating,
    ),

    registeredDate: validateDate(
      data.registeredDate,
    ),

    notes: validateString(
      data.notes === undefined
        ? ""
        : data.notes,
      "Notes",
      2000,
      false,
    ),
  };
}

// Update contractor validation

export function validateUpdateContractor(
  body: unknown,
): UpdateContractorInput {
  const data = validateObject(body);

  validateFields(data);

  if (Object.keys(data).length === 0) {
    throw new ApiError(
      400,
      "At least one field is required for update.",
    );
  }

  const result: UpdateContractorInput = {};

  if ("name" in data) {
    result.name = validateString(
      data.name,
      "Contractor name",
      150,
    );
  }

  if ("company" in data) {
    result.company = validateString(
      data.company,
      "Company name",
      150,
    );
  }

  if ("specialization" in data) {
    result.specialization = validateEnum(
      data.specialization,
      CONTRACTOR_SPECIALIZATIONS,
      "specialization",
    );
  }

  if ("phone" in data) {
    result.phone = validatePhone(data.phone);
  }

  if ("email" in data) {
    result.email = validateEmail(data.email);
  }

  if ("address" in data) {
    result.address = validateString(
      data.address,
      "Address",
      500,
    );
  }

  if ("status" in data) {
    result.status = validateEnum(
      data.status,
      CONTRACTOR_STATUSES,
      "status",
    );
  }

  if ("experience" in data) {
    result.experience = validateInteger(
      data.experience,
      "Experience",
    );
  }

  if ("completedJobs" in data) {
    result.completedJobs = validateInteger(
      data.completedJobs,
      "Completed jobs",
    );
  }

  if ("rating" in data) {
    result.rating = validateRating(
      data.rating,
    );
  }

  if ("registeredDate" in data) {
    result.registeredDate = validateDate(
      data.registeredDate,
    );
  }

  if ("notes" in data) {
    result.notes = validateString(
      data.notes,
      "Notes",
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

// Search and filter validation

export function validateContractorQuery(
  query: unknown,
): ContractorQuery {
  const data = validateObject(query);

  const result: ContractorQuery = {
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
    result.search = validateString(
      data.search,
      "Search",
      150,
      false,
    );
  }

  if (data.specialization !== undefined) {
    result.specialization = validateEnum(
      data.specialization,
      CONTRACTOR_SPECIALIZATIONS,
      "specialization",
    );
  }

  if (data.status !== undefined) {
    result.status = validateEnum(
      data.status,
      CONTRACTOR_STATUSES,
      "status",
    );
  }

  return result;
}
