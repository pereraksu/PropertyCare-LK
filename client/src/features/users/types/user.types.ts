export const USER_ROLES = ["admin", "manager", "staff"] as const;
export type UserRole = (typeof USER_ROLES)[number];
export type UserStatus = "active" | "inactive";

export interface ManagedUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  lastLogin: string | null;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface UserQuery {
  search?: string;
  role?: UserRole;
  status?: UserStatus;
  page: number;
  limit: number;
}

export interface UserList {
  users: ManagedUser[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
}

export interface UserSummary {
  totalUsers: number;
  activeUsers: number;
  inactiveUsers: number;
  adminUsers: number;
  managerUsers: number;
  staffUsers: number;
}

export type UserChange =
  | { kind: "create"; name: string; email: string; password: string; role: UserRole }
  | { kind: "edit"; id: string; name: string; email?: string }
  | { kind: "role"; id: string; role: UserRole }
  | { kind: "status"; id: string; isActive: boolean };
