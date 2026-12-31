import { ApiError } from "../../utils/ApiError.js";

import {
  PAYMENT_STATUSES,
} from "../expenses/expense.types.js";

import type {
  FinancialReportQuery,
  ReportStatus,
} from "./report.types.js";

/* ======================================================
   QUERY CONFIGURATION
====================================================== */

const ALLOWED_QUERY_FIELDS = [
  "propertyId",
  "dateFrom",
  "dateTo",
  "paymentStatus",
  "page",
  "limit",
] as const;

const DEFAULT_PAGE = 1;

const DEFAULT_LIMIT = 20;

const MAX_LIMIT = 100;


/* ======================================================
   VALIDATE QUERY OBJECT
====================================================== */

function validateQueryObject(
  value: unknown,
): Record<string, unknown> {
  if (
    typeof value !== "object" ||
    value === null ||
    Array.isArray(value)
  ) {
    throw new ApiError(
      400,
      "Invalid report query parameters.",
    );
  }

  return value as Record<string, unknown>;
}


/* ======================================================
   VALIDATE UNKNOWN QUERY FIELDS
====================================================== */

function validateQueryFields(
  query: Record<string, unknown>,
): void {
  for (const field of Object.keys(query)) {
    const isAllowed =
      ALLOWED_QUERY_FIELDS.some(
        (allowedField) =>
          allowedField === field,
      );

    if (!isAllowed) {
      throw new ApiError(
        400,
        `Unknown report query parameter: ${field}.`,
      );
    }
  }
}


/* ======================================================
   VALIDATE PROPERTY ID
====================================================== */

function validatePropertyId(
  value: unknown,
): string {
  if (
    typeof value !== "string" ||
    !/^[a-fA-F0-9]{24}$/.test(value)
  ) {
    throw new ApiError(
      400,
      "Invalid property ID.",
    );
  }

  return value.toLowerCase();
}


/* ======================================================
   VALIDATE DATE
====================================================== */

function validateDate(
  value: unknown,
  fieldName: string,
): string {
  if (
    typeof value !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
    value.startsWith("0000-")
  ) {
    throw new ApiError(
      400,
      `${fieldName} must use YYYY-MM-DD format.`,
    );
  }

  const parsedDate = new Date(
    `${value}T00:00:00.000Z`,
  );

  if (
    Number.isNaN(parsedDate.getTime()) ||
    parsedDate.toISOString().slice(0, 10) !== value
  ) {
    throw new ApiError(
      400,
      `${fieldName} must be a valid date.`,
    );
  }

  return value;
}


/* ======================================================
   VALIDATE PAYMENT STATUS
====================================================== */

function validatePaymentStatus(
  value: unknown,
): ReportStatus {
  const status = PAYMENT_STATUSES.find(
    (item) => item === value,
  );

  if (status === undefined) {
    throw new ApiError(
      400,
      "Payment status must be Paid, Pending or Overdue.",
    );
  }

  return status;
}


/* ======================================================
   VALIDATE POSITIVE INTEGER
====================================================== */

function validatePositiveInteger(
  value: unknown,

  fieldName: string,

  maximum = Number.MAX_SAFE_INTEGER,
): number {
  if (
    typeof value !== "string" ||
    !/^[1-9]\d*$/.test(value)
  ) {
    throw new ApiError(
      400,
      `${fieldName} must be a positive integer.`,
    );
  }

  const parsedValue = Number(value);

  if (
    !Number.isSafeInteger(parsedValue) ||
    parsedValue < 1 ||
    parsedValue > maximum
  ) {
    throw new ApiError(
      400,
      `${fieldName} is outside the supported range.`,
    );
  }

  return parsedValue;
}


/* ======================================================
   FINANCIAL REPORT QUERY VALIDATION
====================================================== */

export function validateFinancialReportQuery(
  value: unknown,
): FinancialReportQuery {
  const query =
    validateQueryObject(value);

  validateQueryFields(query);

  const page =
    query.page === undefined
      ? DEFAULT_PAGE
      : validatePositiveInteger(
          query.page,
          "Page",
        );

  const limit =
    query.limit === undefined
      ? DEFAULT_LIMIT
      : validatePositiveInteger(
          query.limit,
          "Limit",
          MAX_LIMIT,
        );

  const result: FinancialReportQuery = {
    page,
    limit,
  };

  /* Property Filter */

  if (query.propertyId !== undefined) {
    result.propertyId =
      validatePropertyId(
        query.propertyId,
      );
  }

  /* Start Date Filter */

  if (query.dateFrom !== undefined) {
    result.dateFrom = validateDate(
      query.dateFrom,
      "Start date",
    );
  }

  /* End Date Filter */

  if (query.dateTo !== undefined) {
    result.dateTo = validateDate(
      query.dateTo,
      "End date",
    );
  }

  /* Payment Status Filter */

  if (
    query.paymentStatus !== undefined
  ) {
    result.paymentStatus =
      validatePaymentStatus(
        query.paymentStatus,
      );
  }

  /* Date Range Validation */

  if (
    result.dateFrom &&
    result.dateTo &&
    result.dateFrom > result.dateTo
  ) {
    throw new ApiError(
      400,
      "Start date cannot be after the end date.",
    );
  }

  /* Pagination Offset Validation */

  const offset = (page - 1) * limit;

  if (!Number.isSafeInteger(offset)) {
    throw new ApiError(
      400,
      "Pagination offset is outside the supported range.",
    );
  }

  return result;
}