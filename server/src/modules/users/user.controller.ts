import type {
  Response,
} from "express";

import type {
  AuthRequest,
} from "../auth/auth.types.js";

import { ApiError } from "../../utils/ApiError.js";

import { ApiResponse } from "../../utils/ApiResponse.js";

import * as userService
  from "./user.service.js";

import {
  validateUserId,
  validateUserQuery,
  validateCreateUser,
  validateUpdateUser,
  validateUpdateUserRole,
  validateUpdateUserStatus,
} from "./user.validation.js";


/* ======================================================
   VERIFY ADMINISTRATOR ACCESS
====================================================== */

function getAdminId(
  req: AuthRequest,
): string {

  if (!req.user?.userId) {

    throw new ApiError(
      401,
      "Authentication required.",
    );

  }

  if (req.user.role !== "admin") {

    throw new ApiError(
      403,
      "Administrator access required.",
    );

  }

  return req.user.userId;
}


/* ======================================================
   GET ALL USERS
====================================================== */

export async function getUsers(
  req: AuthRequest,
  res: Response,
): Promise<void> {

  getAdminId(req);

  const query =
    validateUserQuery(req.query);

  const users =
    await userService.getUsers(query);

  ApiResponse.success(

    res,

    200,

    "Users retrieved successfully.",

    users,

  );
}


/* ======================================================
   GET USER SUMMARY
====================================================== */

export async function getUserSummary(
  req: AuthRequest,
  res: Response,
): Promise<void> {

  getAdminId(req);

  const summary =
    await userService.getUserSummary();

  ApiResponse.success(

    res,

    200,

    "User summary retrieved successfully.",

    summary,

  );
}


/* ======================================================
   GET USER BY ID
====================================================== */

export async function getUserById(
  req: AuthRequest,
  res: Response,
): Promise<void> {

  getAdminId(req);

  const id =
    validateUserId(req.params.id);

  const user =
    await userService.getUserById(id);

  ApiResponse.success(

    res,

    200,

    "User retrieved successfully.",

    user,

  );
}


/* ======================================================
   CREATE USER
====================================================== */

export async function createUser(
  req: AuthRequest,
  res: Response,
): Promise<void> {

  getAdminId(req);

  const input =
    validateCreateUser(req.body);

  const user =
    await userService.createUser(input);

  ApiResponse.success(

    res,

    201,

    "User created successfully.",

    user,

  );
}


/* ======================================================
   UPDATE USER DETAILS
====================================================== */

export async function updateUser(
  req: AuthRequest,
  res: Response,
): Promise<void> {

  getAdminId(req);

  const id =
    validateUserId(req.params.id);

  const input =
    validateUpdateUser(req.body);

  const user =
    await userService.updateUser(

      id,

      input,

    );

  ApiResponse.success(

    res,

    200,

    "User details updated successfully.",

    user,

  );
}


/* ======================================================
   UPDATE USER ROLE
====================================================== */

export async function updateUserRole(
  req: AuthRequest,
  res: Response,
): Promise<void> {

  const adminId =
    getAdminId(req);

  const id =
    validateUserId(req.params.id);

  const input =
    validateUpdateUserRole(req.body);

  const user =
    await userService.updateUserRole(

      id,

      input,

      adminId,

    );

  ApiResponse.success(

    res,

    200,

    "User role updated successfully.",

    user,

  );
}


/* ======================================================
   UPDATE USER ACCOUNT STATUS
====================================================== */

export async function updateUserStatus(
  req: AuthRequest,
  res: Response,
): Promise<void> {

  const adminId =
    getAdminId(req);

  const id =
    validateUserId(req.params.id);

  const input =
    validateUpdateUserStatus(req.body);

  const user =
    await userService.updateUserStatus(

      id,

      input,

      adminId,

    );

  ApiResponse.success(

    res,

    200,

    input.isActive
      ? "User account activated successfully."
      : "User account deactivated successfully.",

    user,

  );
}
