import mongoose from "mongoose";

import { ApiError } from "../../utils/ApiError.js";

import {
  NOTIFICATION_CATEGORIES,
  NOTIFICATION_PRIORITIES,
  NOTIFICATION_STATUSES,
  NOTIFICATION_ENTITY_TYPES,
  type CreateNotificationInput,
  type CreateNotificationsInput,
  type NotificationQuery,
  type UpdateNotificationStatusInput,
} from "./notification.types.js";


/* ======================================================
   ALLOWED FIELDS
====================================================== */

const CREATE_FIELDS = [
  "recipientId",
  "title",
  "message",
  "category",
  "priority",
  "entityId",
  "entityType",
  "eventKey",
];

const QUERY_FIELDS = [
  "search",
  "category",
  "priority",
  "status",
  "page",
  "limit",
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
  allowedFields: readonly string[],
): void {
  for (const field of Object.keys(body)) {
    if (!allowedFields.includes(field)) {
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


export function validateNotificationId(
  value: unknown,
): string {
  return validateId(
    value,
    "notification ID",
  );
}


export function validateRecipientId(
  value: unknown,
): string {
  return validateId(
    value,
    "recipient ID",
  );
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
    typeof value !== "string" &&
    typeof value !== "number"
  ) {
    throw new ApiError(
      400,
      `${field} must be a positive integer.`,
    );
  }

  if (
    typeof value === "string" &&
    !/^\d+$/.test(value)
  ) {
    throw new ApiError(
      400,
      `${field} must be a positive integer.`,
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
   CREATE NOTIFICATION VALIDATION
   Internal backend service use
====================================================== */

export function validateCreateNotification(
  input: unknown,
): CreateNotificationInput {
  const body = validateObject(input);

  validateFields(body, CREATE_FIELDS);

  const recipientId =
    validateRecipientId(body.recipientId);

  const title = validateString(
    body.title,
    "Title",
    150,
  );

  const message = validateString(
    body.message,
    "Message",
    2000,
  );

  const category = validateEnum(
    body.category,
    NOTIFICATION_CATEGORIES,
    "Category",
  );

  const priority =
    body.priority === undefined
      ? "Medium"
      : validateEnum(
          body.priority,
          NOTIFICATION_PRIORITIES,
          "Priority",
        );

  const entityId =
    body.entityId === undefined ||
    body.entityId === null
      ? null
      : validateId(
          body.entityId,
          "entity ID",
        );

  const entityType =
    body.entityType === undefined ||
    body.entityType === null
      ? null
      : validateEnum(
          body.entityType,
          NOTIFICATION_ENTITY_TYPES,
          "Entity type",
        );

  const eventKey =
    body.eventKey === undefined ||
    body.eventKey === null
      ? null
      : validateString(
          body.eventKey,
          "Event key",
          250,
        );

  // Related entity ID and type must
  // either both exist or both be null.
  if (
    (entityId === null) !==
    (entityType === null)
  ) {
    throw new ApiError(
      400,
      "Entity ID and entity type must be provided together.",
    );
  }

  return {
    recipientId,
    title,
    message,
    category,
    priority,
    entityId,
    entityType,
    eventKey,
  };
}


/* ======================================================
   MULTIPLE RECIPIENT VALIDATION
====================================================== */

export function validateCreateNotifications(
  input: unknown,
): CreateNotificationsInput {
  const body = validateObject(input);

  const allowedFields = [
    ...CREATE_FIELDS.filter(
      (field) => field !== "recipientId",
    ),
    "recipientIds",
  ];

  validateFields(
    body,
    allowedFields,
  );

  if (
    !Array.isArray(body.recipientIds) ||
    body.recipientIds.length === 0
  ) {
    throw new ApiError(
      400,
      "At least one recipient is required.",
    );
  }

  const recipientIds = Array.from(
    new Set(
      body.recipientIds.map(
        (recipientId) =>
          validateRecipientId(recipientId),
      ),
    ),
  );

  const notification =
    validateCreateNotification({
      recipientId: recipientIds[0],
      title: body.title,
      message: body.message,
      category: body.category,
      priority: body.priority,
      entityId: body.entityId,
      entityType: body.entityType,
      eventKey: body.eventKey,
    });

  return {
    recipientIds,

    title: notification.title,

    message: notification.message,

    category: notification.category,

    priority:
      notification.priority ?? "Medium",

    entityId:
      notification.entityId ?? null,

    entityType:
      notification.entityType ?? null,

    eventKey:
      notification.eventKey ?? null,
  };
}


/* ======================================================
   NOTIFICATION QUERY VALIDATION
====================================================== */

export function validateNotificationQuery(
  query: Record<string, unknown>,
): NotificationQuery {
  validateFields(
    query,
    QUERY_FIELDS,
  );

  const result: NotificationQuery = {
    page: validatePagination(
      query.page,
      "Page",
      1,
      1000000,
    ),

    limit: validatePagination(
      query.limit,
      "Limit",
      20,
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

  if (query.category !== undefined) {
    result.category = validateEnum(
      query.category,
      NOTIFICATION_CATEGORIES,
      "Category",
    );
  }

  if (query.priority !== undefined) {
    result.priority = validateEnum(
      query.priority,
      NOTIFICATION_PRIORITIES,
      "Priority",
    );
  }

  if (query.status !== undefined) {
    result.status = validateEnum(
      query.status,
      NOTIFICATION_STATUSES,
      "Status",
    );
  }

  return result;
}


/* ======================================================
   UPDATE NOTIFICATION STATUS VALIDATION
====================================================== */

export function validateUpdateNotificationStatus(
  input: unknown,
): UpdateNotificationStatusInput {
  const body = validateObject(input);

  validateFields(
    body,
    ["status"],
  );

  const status = validateEnum(
    body.status,
    NOTIFICATION_STATUSES,
    "Status",
  );

  return {
    status,
  };
}