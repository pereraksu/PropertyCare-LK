import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../../auth/hooks/useAuth";
import { getUsers, getUserSummary, saveUser } from "../api/user.api";
import type { UserChange, UserQuery } from "../types/user.types";

export function useUsers(filters: UserQuery) {
  const { user, refreshUser } = useAuth();
  const client = useQueryClient();
  const enabled = Boolean(user?.id && user.isActive && user.role === "admin");
  const key = ["users", user?.id ?? null, user?.role ?? null] as const;

  const list = useQuery({
    queryKey: [...key, "list", filters],
    queryFn: ({ signal }) => getUsers(filters, signal),
    enabled,
    staleTime: 0,
    gcTime: 0,
    retry: false,
    refetchOnMount: "always",
    refetchOnWindowFocus: true,
  });

  const summary = useQuery({
    queryKey: [...key, "summary"],
    queryFn: ({ signal }) => getUserSummary(signal),
    enabled,
    staleTime: 0,
    gcTime: 0,
    retry: false,
    refetchOnMount: "always",
    refetchOnWindowFocus: true,
  });

  // Keep credentials out of the mutation cache (creation sends an initial password).
  async function save(change: UserChange) {
    if (!enabled) throw new Error("Administrator access required.");
    const result = await saveUser(change);
    // Refresh the authenticated user's name if their own profile was edited.
    if (change.kind === "edit" && result.id === user?.id) {
      await refreshUser().catch(() => undefined);
    }
    await client.invalidateQueries({ queryKey: key });
    return result;
  }

  return { list, summary, save, user };
}
