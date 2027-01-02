import api from "../../../lib/api";
import type { AuthResponse } from "../../auth/types/auth.types";
import type { ManagedUser, UserChange, UserList, UserQuery, UserSummary } from "../types/user.types";

const path = "/admin/users";

function unwrap<T>(response: AuthResponse<T>): T {
  if (!response.success || !response.data) {
    throw new Error(response.message || "Request could not be completed.");
  }
  return response.data;
}

export async function getUsers(query: UserQuery, signal?: AbortSignal): Promise<UserList> {
  return unwrap((await api.get<AuthResponse<UserList>>(path, { params: query, ...(signal ? { signal } : {}) })).data);
}

export async function getUserSummary(signal?: AbortSignal): Promise<UserSummary> {
  return unwrap((await api.get<AuthResponse<UserSummary>>(`${path}/summary`, signal ? { signal } : {})).data);
}

export async function saveUser(change: UserChange): Promise<ManagedUser> {
  switch (change.kind) {
    case "create":
      return unwrap((await api.post<AuthResponse<ManagedUser>>(path, {
        name: change.name, email: change.email, password: change.password, role: change.role,
      })).data);
    case "edit":
      return unwrap((await api.patch<AuthResponse<ManagedUser>>(`${path}/${encodeURIComponent(change.id)}`, {
        name: change.name, ...(change.email !== undefined ? { email: change.email } : {}),
      })).data);
    case "role":
      return unwrap((await api.patch<AuthResponse<ManagedUser>>(`${path}/${encodeURIComponent(change.id)}/role`, {
        role: change.role,
      })).data);
    case "status":
      return unwrap((await api.patch<AuthResponse<ManagedUser>>(`${path}/${encodeURIComponent(change.id)}/status`, {
        isActive: change.isActive,
      })).data);
  }
}
