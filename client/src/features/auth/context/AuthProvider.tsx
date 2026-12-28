import type { ReactNode } from "react";

import {
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { AuthContext } from "./AuthContext";

import {
  loginUser,
  logoutUser,
  getCurrentUser,
  getErrorStatus,
  getErrorMessage,
} from "../api/auth.api";

import type {
  AuthUser,
  LoginCredentials,
} from "../types/auth.types";

const AUTH_QUERY_KEY = ["auth", "me"] as const;

interface AuthProviderProps {
  children: ReactNode;
}

export default function AuthProvider({
  children,
}: AuthProviderProps) {
  const queryClient = useQueryClient();

  const authQuery = useQuery<AuthUser | null>({
    queryKey: AUTH_QUERY_KEY,

    queryFn: async () => {
      try {
        return await getCurrentUser();
      } catch (error) {
        if (getErrorStatus(error) === 401) {
          return null;
        }

        throw error;
      }
    },

    retry: false,
    staleTime: 60 * 1000,
    refetchOnWindowFocus: true,
  });

  const user = authQuery.isError
    ? null
    : authQuery.data ?? null;

  async function login(
    credentials: LoginCredentials
  ): Promise<void> {
    const authenticatedUser =
      await loginUser(credentials);

    await queryClient.cancelQueries();

    queryClient.removeQueries({
      predicate: (query) =>
        query.queryKey[0] !== "auth",
    });

    queryClient.setQueryData(
      AUTH_QUERY_KEY,
      authenticatedUser
    );
  }

  async function logout(): Promise<void> {
    try {
      await logoutUser();
    } catch (error) {
      if (getErrorStatus(error) !== 401) {
        throw error;
      }
    }

    await queryClient.cancelQueries();

    queryClient.setQueryData(
      AUTH_QUERY_KEY,
      null
    );

    queryClient.removeQueries({
      predicate: (query) =>
        query.queryKey[0] !== "auth",
    });
  }

  async function refreshUser(): Promise<void> {
    await authQuery.refetch();
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading: authQuery.isPending,
        isAuthenticated: Boolean(user),

        error: authQuery.error
          ? getErrorMessage(authQuery.error)
          : null,

        login,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}