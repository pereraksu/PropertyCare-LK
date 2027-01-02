import { ApiError } from "../../utils/ApiError.js";

import {
  validateRegister,
} from "../auth/auth.validation.js";

import type {
  UserRole,
} from "../auth/auth.types.js";

import {
  USER_ROLES,
  USER_STATUSES,
  type UserStatus,
  type CreateUserInput,
  type UpdateUserInput,
  type UpdateUserRoleInput,
  type UpdateUserStatusInput,
  type UserQuery,
} from "./user.types.js";


/* ======================================================
   STRICT REQUEST OBJECT VALIDATION
====================================================== */

function getObject(
  input: unknown,
  allowedFields: readonly string[],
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

  const data =
    input as Record<string, unknown>;

  for (const field of Object.keys(data)) {

    if (!allowedFields.includes(field)) {

      throw new ApiError(
        400,
        `Field '${field}' is not allowed.`,
      );

    }
  }

  return data;
}


/* ======================================================
   VALIDATE USER ID
====================================================== */

export function validateUserId(
  value: unknown,
): string {

  if (
    typeof value !== "string" ||
    !/^[a-fA-F0-9]{24}$/.test(value)
  ) {

    throw new ApiError(
      400,
      "Invalid user ID.",
    );

  }

  return value.toLowerCase();
}


/* ======================================================
   VALIDATE NAME
====================================================== */

function readName(
  value: unknown,
): string {

  if (typeof value !== "string") {

    throw new ApiError(
      400,
      "Name is required.",
    );

  }

  const name = value.trim();

  if (
    name.length < 2 ||
    name.length > 100
  ) {

    throw new ApiError(
      400,
      "Name must contain 2 to 100 characters.",
    );

  }

  return name;
}


/* ======================================================
   VALIDATE EMAIL
====================================================== */

function readEmail(
  value: unknown,
): string {

  if (typeof value !== "string") {

    throw new ApiError(
      400,
      "Email is required.",
    );

  }

  const email =
    value.trim().toLowerCase();

  if (
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  ) {

    throw new ApiError(
      400,
      "Please enter a valid email address.",
    );

  }

  return email;
}


/* ======================================================
   VALIDATE USER ROLE
====================================================== */

function readRole(
  value: unknown,
): UserRole {

  if (
    typeof value !== "string" ||
    !USER_ROLES.includes(value as UserRole)
  ) {

    throw new ApiError(
      400,
      "Role must be admin, manager or staff.",
    );

  }

  return value as UserRole;
}


/* ======================================================
   VALIDATE ACCOUNT STATUS FILTER
====================================================== */

function readStatus(
  value: unknown,
): UserStatus {

  if (
    typeof value !== "string" ||
    !USER_STATUSES.includes(value as UserStatus)
  ) {

    throw new ApiError(
      400,
      "Status must be active or inactive.",
    );

  }

  return value as UserStatus;
}


/* ======================================================
   CREATE USER VALIDATION
====================================================== */

export function validateCreateUser(
  body: unknown,
): CreateUserInput {

  const data = getObject(body, [
    "name",
    "email",
    "password",
    "role",
  ]);

  const role = readRole(data.role);

  try {

    // Reuse existing authentication validation
    // to maintain the same password rules.
    const registration =
      validateRegister({
        name: data.name,
        email: data.email,
        password: data.password,
      });

    return {
      name: registration.name,
      email: registration.email,
      password: registration.password,
      role,
    };

  } catch (error) {

    throw new ApiError(
      400,

      error instanceof Error
        ? error.message
        : "Invalid user data.",
    );

  }
}


/* ======================================================
   UPDATE USER VALIDATION
====================================================== */

export function validateUpdateUser(
  body: unknown,
): UpdateUserInput {

  const data = getObject(body, [
    "name",
    "email",
  ]);

  const updated: UpdateUserInput = {};

  if (
    Object.prototype.hasOwnProperty.call(
      data,
      "name",
    )
  ) {

    updated.name = readName(data.name);

  }

  if (
    Object.prototype.hasOwnProperty.call(
      data,
      "email",
    )
  ) {

    updated.email = readEmail(data.email);

  }

  if (Object.keys(updated).length === 0) {

    throw new ApiError(
      400,
      "At least one update field is required.",
    );

  }

  return updated;
}


/* ======================================================
   UPDATE ROLE VALIDATION
====================================================== */

export function validateUpdateUserRole(
  body: unknown,
): UpdateUserRoleInput {

  const data = getObject(body, [
    "role",
  ]);

  return {
    role: readRole(data.role),
  };
}


/* ======================================================
   UPDATE ACCOUNT STATUS VALIDATION
====================================================== */

export function validateUpdateUserStatus(
  body: unknown,
): UpdateUserStatusInput {

  const data = getObject(body, [
    "isActive",
  ]);

  if (typeof data.isActive !== "boolean") {

    throw new ApiError(
      400,
      "isActive must be a boolean.",
    );

  }

  return {
    isActive: data.isActive,
  };
}


/* ======================================================
   VALIDATE PAGINATION INTEGER
====================================================== */

function readInteger(
  value: unknown,
  label: string,
  defaultValue: number,
  maximum: number,
): number {

  if (value === undefined) {
    return defaultValue;
  }

  let number: number;

  if (typeof value === "number") {

    number = value;

  } else if (
    typeof value === "string" &&
    /^[0-9]+$/.test(value)
  ) {

    number = Number(value);

  } else {

    throw new ApiError(
      400,
      `${label} must be a whole number.`,
    );

  }

  if (
    !Number.isSafeInteger(number) ||
    number < 1 ||
    number > maximum
  ) {

    throw new ApiError(
      400,
      `${label} must be between 1 and ${maximum}.`,
    );

  }

  return number;
}


/* ======================================================
   VALIDATE USER QUERY PARAMETERS
====================================================== */

export function validateUserQuery(
  query: unknown,
): UserQuery {

  const data = getObject(query, [
    "search",
    "role",
    "status",
    "page",
    "limit",
  ]);

  const result: UserQuery = {

    page: readInteger(
      data.page,
      "Page",
      1,
      100000,
    ),

    limit: readInteger(
      data.limit,
      "Limit",
      10,
      100,
    ),

  };

  if (data.search !== undefined) {

    if (typeof data.search !== "string") {

      throw new ApiError(
        400,
        "Search must be a string.",
      );

    }

    const search = data.search.trim();

    if (search.length > 100) {

      throw new ApiError(
        400,
        "Search cannot exceed 100 characters.",
      );

    }

    if (search) {
      result.search = search;
    }

  }

  if (data.role !== undefined) {

    result.role = readRole(data.role);

  }

  if (data.status !== undefined) {

    result.status = readStatus(
      data.status,
    );

  }

  return result;
}
