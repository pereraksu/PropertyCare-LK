import mongoose from "mongoose";

import bcrypt from "bcryptjs";

import User from "../auth/auth.model.js";

import { ApiError } from "../../utils/ApiError.js";

import type {
  IUser,
} from "../auth/auth.types.js";

import type {
  CreateUserInput,
  UpdateUserInput,
  UpdateUserRoleInput,
  UpdateUserStatusInput,
  UserResponse,
  UserQuery,
  UserListResponse,
  UserSummary,
} from "./user.types.js";

import {
  validateUserId,
} from "./user.validation.js";


/* ======================================================
   SAFE USER PROJECTION
====================================================== */

const USER_FIELDS =

  "_id name email role isActive lastLogin createdAt updatedAt";


/* ======================================================
   USER RESPONSE FORMATTING
====================================================== */

type UserResult =
  Pick<
    IUser,
    | "name"
    | "email"
    | "role"
    | "isActive"
    | "lastLogin"
    | "createdAt"
    | "updatedAt"
  > & {
    _id: mongoose.Types.ObjectId;
  };


function formatUser(
  user: UserResult,
): UserResponse {

  return {

    id: user._id.toString(),

    name: user.name,

    email: user.email,

    role: user.role,

    isActive: user.isActive,

    lastLogin:
      user.lastLogin?.toISOString() ?? null,

    createdAt:
      user.createdAt?.toISOString() ?? null,

    updatedAt:
      user.updatedAt?.toISOString() ?? null,

  };
}


/* ======================================================
   ESCAPE SEARCH REGEX
====================================================== */

function escapeRegex(
  value: string,
): string {

  return value.replace(
    /[.*+?^${}()|[\]\\]/g,
    "\\$&",
  );
}


/* ======================================================
   HANDLE DATABASE ERRORS
====================================================== */

function handleDatabaseError(
  error: unknown,
): never {

  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === 11000
  ) {

    throw new ApiError(
      409,
      "An account with this email already exists.",
    );

  }

  throw error;
}


/* ======================================================
   FIND USER DOCUMENT
====================================================== */

async function findUserDocument(
  id: string,
) {

  const userId = validateUserId(id);

  const user =
    await User.findById(userId)
      .select(USER_FIELDS);

  if (!user) {

    throw new ApiError(
      404,
      "User not found.",
    );

  }

  return user;
}


/* ======================================================
   GET ALL USERS
====================================================== */

export async function getUsers(
  query: UserQuery,
): Promise<UserListResponse> {

  const filter:
    mongoose.QueryFilter<IUser> = {};

  if (query.search) {

    const search = new RegExp(
      escapeRegex(query.search),
      "i",
    );

    filter.$or = [
      { name: search },
      { email: search },
    ];

  }

  if (query.role) {

    filter.role = query.role;

  }

  if (query.status) {

    filter.isActive =
      query.status === "active";

  }

  const skip =
    (query.page - 1) * query.limit;

  const [users, total] =
    await Promise.all([

      User.find(filter)
        .select(USER_FIELDS)
        .sort({
          createdAt: -1,
          _id: -1,
        })
        .skip(skip)
        .limit(query.limit),

      User.countDocuments(filter),

    ]);

  return {

    users: users.map(formatUser),

    pagination: {

      page: query.page,

      limit: query.limit,

      total,

      totalPages:
        Math.ceil(total / query.limit),

    },

  };
}


/* ======================================================
   GET USER SUMMARY
====================================================== */

export async function getUserSummary():
  Promise<UserSummary> {

  const [summary] =
    await User.aggregate<UserSummary>([

      {
        $group: {

          _id: null,

          totalUsers: {
            $sum: 1,
          },

          activeUsers: {
            $sum: {
              $cond: [
                { $eq: ["$isActive", true] },
                1,
                0,
              ],
            },
          },

          inactiveUsers: {
            $sum: {
              $cond: [
                { $eq: ["$isActive", false] },
                1,
                0,
              ],
            },
          },

          adminUsers: {
            $sum: {
              $cond: [
                { $eq: ["$role", "admin"] },
                1,
                0,
              ],
            },
          },

          managerUsers: {
            $sum: {
              $cond: [
                { $eq: ["$role", "manager"] },
                1,
                0,
              ],
            },
          },

          staffUsers: {
            $sum: {
              $cond: [
                { $eq: ["$role", "staff"] },
                1,
                0,
              ],
            },
          },

        },
      },

      {
        $project: {
          _id: 0,
        },
      },

    ]);

  return summary ?? {

    totalUsers: 0,

    activeUsers: 0,

    inactiveUsers: 0,

    adminUsers: 0,

    managerUsers: 0,

    staffUsers: 0,

  };
}


/* ======================================================
   GET USER BY ID
====================================================== */

export async function getUserById(
  id: string,
): Promise<UserResponse> {

  const user =
    await findUserDocument(id);

  return formatUser(user);
}


/* ======================================================
   CREATE USER
====================================================== */

export async function createUser(
  input: CreateUserInput,
): Promise<UserResponse> {

  const existing = await User.exists({
    email: input.email,
  });

  if (existing) {

    throw new ApiError(
      409,
      "An account with this email already exists.",
    );

  }

  const hashedPassword =
    await bcrypt.hash(
      input.password,
      12,
    );

  try {

    const user = await User.create({

      name: input.name,

      email: input.email,

      password: hashedPassword,

      role: input.role,

      isActive: true,

      tokenVersion: 0,

    });

    return formatUser(user);

  } catch (error) {

    return handleDatabaseError(error);

  }
}


/* ======================================================
   UPDATE USER DETAILS
====================================================== */

export async function updateUser(
  id: string,
  input: UpdateUserInput,
): Promise<UserResponse> {

  const existing =
    await findUserDocument(id);

  const emailChanged =

    input.email !== undefined &&

    input.email !== existing.email;


  // Protect administrator sign-in identities.
  if (
    existing.role === "admin" &&
    emailChanged
  ) {

    throw new ApiError(
      403,
      "Administrator email changes are not allowed through user management.",
    );

  }

  const update: {

    $set: UpdateUserInput;

    $inc?: {
      tokenVersion: number;
    };

  } = {

    $set: input,

  };

  // Email changes invalidate existing sessions.
  if (emailChanged) {

    update.$inc = {
      tokenVersion: 1,
    };

  }

  try {

    const user =
      await User.findOneAndUpdate(

        {
          _id: existing._id,
          role: existing.role,
          email: existing.email,
        },

        update,

        {
          new: true,
          runValidators: true,
        },

      ).select(USER_FIELDS);

    if (!user) {

      throw new ApiError(
        409,
        "User account changed. Please refresh and try again.",
      );

    }

    return formatUser(user);

  } catch (error) {

    return handleDatabaseError(error);

  }
}


/* ======================================================
   UPDATE USER ROLE
====================================================== */

export async function updateUserRole(
  id: string,
  input: UpdateUserRoleInput,
  actorId: string,
): Promise<UserResponse> {

  const existing =
    await findUserDocument(id);

  // No change required.
  if (existing.role === input.role) {

    return formatUser(existing);

  }

  // Prevent self-demotion.
  if (
    existing._id.toString() === actorId
  ) {

    throw new ApiError(
      403,
      "You cannot change your own role.",
    );

  }

  // Protect existing administrator accounts.
  if (existing.role === "admin") {

    throw new ApiError(
      403,
      "Administrator accounts cannot be demoted through user management.",
    );

  }

  // Avoid creating an inactive administrator.
  if (
    input.role === "admin" &&
    !existing.isActive
  ) {

    throw new ApiError(
      409,
      "Activate the account before assigning the administrator role.",
    );

  }

  const user =
    await User.findOneAndUpdate(

      {
        _id: existing._id,
        role: existing.role,
        isActive: existing.isActive,
      },

      {
        $set: {
          role: input.role,
        },

        $inc: {
          tokenVersion: 1,
        },
      },

      {
        new: true,
        runValidators: true,
      },

    ).select(USER_FIELDS);

  if (!user) {

    throw new ApiError(
      409,
      "User account changed. Please refresh and try again.",
    );

  }

  return formatUser(user);
}


/* ======================================================
   UPDATE USER STATUS
====================================================== */

export async function updateUserStatus(
  id: string,
  input: UpdateUserStatusInput,
  actorId: string,
): Promise<UserResponse> {

  const existing =
    await findUserDocument(id);

  // No change required.
  if (
    existing.isActive === input.isActive
  ) {

    return formatUser(existing);

  }

  // Prevent self-deactivation.
  if (
    !input.isActive &&
    existing._id.toString() === actorId
  ) {

    throw new ApiError(
      403,
      "You cannot deactivate your own account.",
    );

  }

  // Protect existing administrators
  // from accidental deactivation.
  if (
    existing.role === "admin" &&
    !input.isActive
  ) {

    throw new ApiError(
      403,
      "Administrator accounts cannot be deactivated through user management.",
    );

  }

  const user =
    await User.findOneAndUpdate(

      {
        _id: existing._id,
        role: existing.role,
        isActive: existing.isActive,
      },

      {
        $set: {
          isActive: input.isActive,
        },

        $inc: {
          tokenVersion: 1,
        },
      },

      {
        new: true,
        runValidators: true,
      },

    ).select(USER_FIELDS);

  if (!user) {

    throw new ApiError(
      409,
      "User account changed. Please refresh and try again.",
    );

  }

  return formatUser(user);
}
