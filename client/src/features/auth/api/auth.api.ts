import { api } from "../../../services/api";

import type {
  AuthUser,
  AuthResponse,
  LoginCredentials,
} from "../types/auth.types";

type AuthUserData =
  | AuthUser
  | { user: AuthUser };

function extractUser(data: AuthUserData): AuthUser {
  const user = "user" in data ? data.user : data;

  if (!user?.id || !user?.email || !user?.role) {
    throw new Error("Invalid authentication response.");
  }

  return user;
}

// Login
export async function loginUser(
  credentials: LoginCredentials
): Promise<AuthUser> {
  const response = await api.post<
    AuthResponse<AuthUserData>
  >("/auth/login", credentials);

  return extractUser(response.data);
}

// Get current authenticated user
export async function getCurrentUser(): Promise<AuthUser> {
  const response = await api.get<
    AuthResponse<AuthUserData>
  >("/auth/me");

  return extractUser(response.data);
}

// Logout
export async function logoutUser(): Promise<void> {
  await api.post("/auth/logout");
}

// API error status
export function getErrorStatus(
  error: unknown
): number | undefined {
  if (
    typeof error === "object" &&
    error !== null &&
    "status" in error &&
    typeof error.status === "number"
  ) {
    return error.status;
  }

  return undefined;
}

// API error message
export function getErrorMessage(
  error: unknown
): string {
  if (
    typeof error === "object" &&
    error !== null &&
    "message" in error
  ) {
    return String(error.message);
  }

  return "Something went wrong. Please try again.";
}