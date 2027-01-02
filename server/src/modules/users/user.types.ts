import type {
  UserRole,
} from "../auth/auth.types.js";


/* ======================================================
   USER ROLES
====================================================== */

export const USER_ROLES = [
  "admin",
  "manager",
  "staff",
] as const satisfies readonly UserRole[];


/* ======================================================
   USER ACCOUNT STATUSES
====================================================== */

export const USER_STATUSES = [
  "active",
  "inactive",
] as const;

export type UserStatus =
  (typeof USER_STATUSES)[number];


/* ======================================================
   CREATE USER INPUT
====================================================== */

export interface CreateUserInput {

  name: string;

  email: string;

  password: string;

  role: UserRole;

}


/* ======================================================
   UPDATE USER INPUT
====================================================== */

export interface UpdateUserInput {

  name?: string;

  email?: string;

}


/* ======================================================
   UPDATE USER ROLE
====================================================== */

export interface UpdateUserRoleInput {

  role: UserRole;

}


/* ======================================================
   UPDATE USER ACCOUNT STATUS
====================================================== */

export interface UpdateUserStatusInput {

  isActive: boolean;

}


/* ======================================================
   SAFE USER API RESPONSE
====================================================== */

export interface UserResponse {

  id: string;

  name: string;

  email: string;

  role: UserRole;

  isActive: boolean;

  lastLogin: string | null;

  createdAt: string | null;

  updatedAt: string | null;

}


/* ======================================================
   USER QUERY PARAMETERS
====================================================== */

export interface UserQuery {

  search?: string;

  role?: UserRole;

  status?: UserStatus;

  page: number;

  limit: number;

}


/* ======================================================
   USER PAGINATION
====================================================== */

export interface UserPagination {

  page: number;

  limit: number;

  total: number;

  totalPages: number;

}


/* ======================================================
   USER LIST RESPONSE
====================================================== */

export interface UserListResponse {

  users: UserResponse[];

  pagination: UserPagination;

}


/* ======================================================
   USER SUMMARY
====================================================== */

export interface UserSummary {

  totalUsers: number;

  activeUsers: number;

  inactiveUsers: number;

  adminUsers: number;

  managerUsers: number;

  staffUsers: number;

}
