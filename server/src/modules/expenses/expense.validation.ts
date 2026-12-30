import mongoose from "mongoose";

import { ApiError } from "../../utils/ApiError.js";

import {
  EXPENSE_CATEGORIES,
  PAYMENT_STATUSES,
  STORED_PAYMENT_STATUSES,
  PAYMENT_METHODS,
  type ExpenseData,
  type CreateExpenseInput,
  type UpdateExpenseInput,
  type ExpenseQuery,
} from "./expense.types.js";

/* ======================================================
   ALLOWED FIELDS
====================================================== */

const ALLOWED_FIELDS = [
  "title",
  "propertyId",
  "contractorId",
  "workOrderId",
  "category",
  "amount",
  "expenseDate",
  "dueDate",
  "paymentStatus",
  "paymentMethod",
  "invoiceNumber",
  "description",
];

/* ======================================================
   OBJECT VALIDATION
====================================================== */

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

/* ======================================================
   ALLOWED FIELD VALIDATION
====================================================== */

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

/* ======================================================
   OBJECT ID VALIDATION
====================================================== */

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

export function validateExpenseId(
  value: unknown,
): string {
  return validateId(value, "expense ID");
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

/* ======================================================
   STRING VALIDATION
====================================================== */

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

/* ======================================================
   ENUM VALIDATION
====================================================== */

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

/* ======================================================
   AMOUNT VALIDATION
====================================================== */

function validateAmount(
  value: unknown,
): number {
  if (
    typeof value !== "number" ||
    !Number.isFinite(value) ||
    value < 0.01
  ) {
    throw new ApiError(
      400,
      "Amount must be a valid positive number.",
    );
  }

  if (
    !Number.isSafeInteger(
      Math.round(value * 100),
    ) ||
    Number(value.toFixed(2)) !== value
  ) {
    throw new ApiError(
      400,
      "Amount must have a maximum of two decimal places and be within the supported range.",
    );
  }

  return value;
}

/* ======================================================
   DATE VALIDATION
====================================================== */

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

function validateNullableDate(
  value: unknown,
  field: string,
): string | null {
  if (value === null) {
    return null;
  }

  return validateDate(value, field);
}

/* ======================================================
   EXPENSE BUSINESS RULES
====================================================== */

export function validateExpenseRules(
  data: ExpenseData,
): void {
  // Due date cannot be before expense date
  if (
    data.dueDate !== null &&
    data.dueDate < data.expenseDate
  ) {
    throw new ApiError(
      400,
      "Due date cannot be before the expense date.",
    );
  }

  // Paid expenses require a payment method
  if (
    data.paymentStatus === "Paid" &&
    data.paymentMethod === "Not Paid"
  ) {
    throw new ApiError(
      400,
      "A valid payment method is required for paid expenses.",
    );
  }

  // Pending expenses cannot have a completed
  // payment method
  if (
    data.paymentStatus === "Pending" &&
    data.paymentMethod !== "Not Paid"
  ) {
    throw new ApiError(
      400,
      "Pending expenses must use the Not Paid payment method.",
    );
  }
}

/* ======================================================
   CREATE EXPENSE VALIDATION
====================================================== */

export function validateCreateExpense(
  value: unknown,
): CreateExpenseInput {
  const body = validateObject(value);

  validateFields(body);

  const data: CreateExpenseInput = {
    title: validateString(
      body.title,
      "Title",
      150,
    ),

    propertyId: validateId(
      body.propertyId,
      "property ID",
    ),

    contractorId:
      body.contractorId === undefined
        ? null
        : validateNullableId(
            body.contractorId,
            "contractor ID",
          ),

    workOrderId:
      body.workOrderId === undefined
        ? null
        : validateNullableId(
            body.workOrderId,
            "work order ID",
          ),

    category: validateEnum(
      body.category,
      EXPENSE_CATEGORIES,
      "Category",
    ),

    amount: validateAmount(
      body.amount,
    ),

    expenseDate: validateDate(
      body.expenseDate,
      "Expense date",
    ),

    dueDate:
      body.dueDate === undefined
        ? null
        : validateNullableDate(
            body.dueDate,
            "Due date",
          ),

    paymentStatus: validateEnum(
      body.paymentStatus === undefined
        ? "Pending"
        : body.paymentStatus,
      STORED_PAYMENT_STATUSES,
      "Payment status",
    ),

    paymentMethod: validateEnum(
      body.paymentMethod === undefined
        ? "Not Paid"
        : body.paymentMethod,
      PAYMENT_METHODS,
      "Payment method",
    ),

    invoiceNumber: validateString(
      body.invoiceNumber === undefined
        ? ""
        : body.invoiceNumber,
      "Invoice number",
      100,
      false,
    ),

    description: validateString(
      body.description === undefined
        ? ""
        : body.description,
      "Description",
      3000,
      false,
    ),
  };

  validateExpenseRules(data);

  return data;
}

/* ======================================================
   UPDATE EXPENSE VALIDATION
====================================================== */

export function validateUpdateExpense(
  value: unknown,
): UpdateExpenseInput {
  const body = validateObject(value);

  validateFields(body);

  if (Object.keys(body).length === 0) {
    throw new ApiError(
      400,
      "At least one field is required.",
    );
  }

  const data: UpdateExpenseInput = {};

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

  if ("contractorId" in body) {
    data.contractorId = validateNullableId(
      body.contractorId,
      "contractor ID",
    );
  }

  if ("workOrderId" in body) {
    data.workOrderId = validateNullableId(
      body.workOrderId,
      "work order ID",
    );
  }

  if ("category" in body) {
    data.category = validateEnum(
      body.category,
      EXPENSE_CATEGORIES,
      "Category",
    );
  }

  if ("amount" in body) {
    data.amount = validateAmount(
      body.amount,
    );
  }

  if ("expenseDate" in body) {
    data.expenseDate = validateDate(
      body.expenseDate,
      "Expense date",
    );
  }

  if ("dueDate" in body) {
    data.dueDate = validateNullableDate(
      body.dueDate,
      "Due date",
    );
  }

  if ("paymentStatus" in body) {
    data.paymentStatus = validateEnum(
      body.paymentStatus,
      STORED_PAYMENT_STATUSES,
      "Payment status",
    );
  }

  if ("paymentMethod" in body) {
    data.paymentMethod = validateEnum(
      body.paymentMethod,
      PAYMENT_METHODS,
      "Payment method",
    );
  }

  if ("invoiceNumber" in body) {
    data.invoiceNumber = validateString(
      body.invoiceNumber,
      "Invoice number",
      100,
      false,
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

  // Final business-rule validation must be
  // performed in the service layer after merging
  // these fields with the existing expense.

  return data;
}

/* ======================================================
   PAGINATION VALIDATION
====================================================== */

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

/* ======================================================
   QUERY PARAMETER VALIDATION
====================================================== */

export function validateExpenseQuery(
  query: Record<string, unknown>,
): ExpenseQuery {
  const result: ExpenseQuery = {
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

  if (query.contractorId !== undefined) {
    result.contractorId = validateId(
      query.contractorId,
      "contractor ID",
    );
  }

  if (query.workOrderId !== undefined) {
    result.workOrderId = validateId(
      query.workOrderId,
      "work order ID",
    );
  }

  if (query.category !== undefined) {
    result.category = validateEnum(
      query.category,
      EXPENSE_CATEGORIES,
      "Category",
    );
  }

  if (query.paymentStatus !== undefined) {
    result.paymentStatus = validateEnum(
      query.paymentStatus,
      PAYMENT_STATUSES,
      "Payment status",
    );
  }

  if (query.paymentMethod !== undefined) {
    result.paymentMethod = validateEnum(
      query.paymentMethod,
      PAYMENT_METHODS,
      "Payment method",
    );
  }

  if (query.dateFrom !== undefined) {
    result.dateFrom = validateDate(
      query.dateFrom,
      "Date from",
    );
  }

  if (query.dateTo !== undefined) {
    result.dateTo = validateDate(
      query.dateTo,
      "Date to",
    );
  }

  if (
    result.dateFrom !== undefined &&
    result.dateTo !== undefined &&
    result.dateTo < result.dateFrom
  ) {
    throw new ApiError(
      400,
      "Date to cannot be before date from.",
    );
  }

  return result;
}