import { useState } from "react";

import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import { isAxiosError } from "axios";
import { useAuth } from "../../auth/hooks/useAuth";

import {
  getNotifications,
  getNotificationSummary,
  markNotificationAsRead,
  markNotificationAsUnread,
  markAllNotificationsAsRead,
  deleteNotification,
} from "../api/notification.api";

import {
  INITIAL_NOTIFICATION_FILTERS,
  type NotificationFilterValues,
  type NotificationQuery,
} from "../types/notification.types";

const NOTIFICATION_KEY = ["notifications"] as const;
const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 20;
const REFRESH_INTERVAL = 30_000;

function getErrorMessage(error: unknown, fallback: string): string {
  if (isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message || error.message || fallback;
  }
  return error instanceof Error ? error.message : fallback;
}

function shouldRetry(failureCount: number, error: unknown): boolean {
  if (
    isAxiosError(error) &&
    [400, 401, 403, 404].includes(error.response?.status ?? 0)
  ) {
    return false;
  }
  return failureCount < 1;
}

function useNotificationScope() {
  const { user } = useAuth();

  const enabled = Boolean(user?.isActive) &&
    ["admin", "manager", "staff"].includes(user?.role ?? "");

  // Keep cache entries separate even if accounts switch in one browser.
  const key = [
    ...NOTIFICATION_KEY,
    user?.id ?? null,
    user?.role ?? null,
  ] as const;

  return { key, enabled };
}

function buildQuery(
  filters: NotificationFilterValues,
  page: number,
  limit: number,
): NotificationQuery {
  const query: NotificationQuery = { page, limit };

  const search = filters.search.trim();
  if (search) query.search = search;
  if (filters.category !== "All") query.category = filters.category;
  if (filters.priority !== "All") query.priority = filters.priority;
  if (filters.status !== "All") query.status = filters.status;

  return query;
}

// Shared by the notifications page and the future navbar bell.
export function useNotificationSummary() {
  const { key, enabled } = useNotificationScope();

  const query = useQuery({
    queryKey: [...key, "summary"],
    queryFn: ({ signal }) => getNotificationSummary(signal),
    enabled,
    staleTime: 15_000,
    refetchInterval: enabled ? REFRESH_INTERVAL : false,
    refetchOnWindowFocus: true,
    retry: shouldRetry,
  });

  async function refreshSummary(): Promise<void> {
    if (enabled) await query.refetch();
  }

  return {
    summary: enabled ? query.data : undefined,
    unreadCount: enabled ? query.data?.unreadNotifications : undefined,
    loading: enabled && query.isLoading,
    fetching: enabled && query.isFetching,
    error: enabled && query.error
      ? getErrorMessage(query.error, "Failed to load notification summary.")
      : null,
    refreshSummary,
  };
}

type NotificationAction =
  | { type: "read" | "unread" | "delete"; id: string }
  | { type: "read-all" };

export function useNotifications(
  filters: NotificationFilterValues = INITIAL_NOTIFICATION_FILTERS,
  page = DEFAULT_PAGE,
  limit = DEFAULT_LIMIT,
) {
  const { key, enabled } = useNotificationScope();
  const queryClient = useQueryClient();
  const [mutationError, setMutationError] = useState<string | null>(null);
  const params = buildQuery(filters, page, limit);

  const listQuery = useQuery({
    queryKey: [...key, "list", params],
    queryFn: ({ signal }) => getNotifications(params, signal),
    enabled,
    staleTime: 15_000,
    refetchInterval: enabled ? REFRESH_INTERVAL : false,
    refetchOnWindowFocus: true,
    retry: shouldRetry,
  });

  const summaryQuery = useNotificationSummary();

  const mutation = useMutation({
    mutationFn: async (action: NotificationAction): Promise<void> => {
      if (!enabled) throw new Error("Authentication required.");

      switch (action.type) {
        case "read":
          await markNotificationAsRead(action.id);
          break;
        case "unread":
          await markNotificationAsUnread(action.id);
          break;
        case "read-all":
          await markAllNotificationsAsRead();
          break;
        case "delete":
          await deleteNotification(action.id);
          break;
      }
    },
    // Refetch all list/filter variants and the shared summary.
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: key });
    },
  });

  async function performAction(action: NotificationAction): Promise<boolean> {
    if (!enabled || mutation.isPending) return false;
    setMutationError(null);

    try {
      await mutation.mutateAsync(action);
      return true;
    } catch (error) {
      setMutationError(getErrorMessage(error, "Unable to update notifications."));
      return false;
    }
  }

  async function refreshNotifications(): Promise<void> {
    if (!enabled) return;
    setMutationError(null);
    await Promise.all([listQuery.refetch(), summaryQuery.refreshSummary()]);
  }

  const data = enabled ? listQuery.data : undefined;
  const queryError = enabled && listQuery.error
    ? getErrorMessage(listQuery.error, "Failed to load notifications.")
    : null;

  return {
    notifications: data?.notifications ?? [],
    pagination: data?.pagination,
    summary: summaryQuery.summary,
    unreadCount: summaryQuery.unreadCount,
    loading: enabled && listQuery.isLoading,
    summaryLoading: summaryQuery.loading,
    fetching: enabled && (listQuery.isFetching || summaryQuery.fetching),
    saving: mutation.isPending,
    queryError,
    summaryError: summaryQuery.error,
    mutationError,
    error: mutationError || queryError || summaryQuery.error,
    clearError: () => setMutationError(null),
    refreshNotifications,
    markAsRead: (id: string) => performAction({ type: "read", id }),
    markAsUnread: (id: string) => performAction({ type: "unread", id }),
    markAllAsRead: () => performAction({ type: "read-all" }),
    deleteNotification: (id: string) => performAction({ type: "delete", id }),
  };
}
