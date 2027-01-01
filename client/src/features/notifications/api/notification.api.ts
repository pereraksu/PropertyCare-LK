import api from "../../../lib/api";

import type {
  NotificationApiRecord,
  NotificationQuery,
  NotificationListResponse,
  NotificationSummary,
  MarkAllNotificationsReadResponse,
  DeleteNotificationResponse,
} from "../types/notification.types";

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

const BASE_URL = "/notifications";

export async function getNotifications(
  params: NotificationQuery = {},
  signal?: AbortSignal,
): Promise<NotificationListResponse> {
  const response = await api.get<ApiResponse<NotificationListResponse>>(
    BASE_URL,
    { params, ...(signal ? { signal } : {}) },
  );
  return response.data.data;
}

export async function getNotificationSummary(
  signal?: AbortSignal,
): Promise<NotificationSummary> {
  const response = await api.get<ApiResponse<NotificationSummary>>(
    `${BASE_URL}/summary`,
    signal ? { signal } : {},
  );
  return response.data.data;
}

export async function getNotificationById(
  id: string,
  signal?: AbortSignal,
): Promise<NotificationApiRecord> {
  const response = await api.get<ApiResponse<NotificationApiRecord>>(
    `${BASE_URL}/${encodeURIComponent(id)}`,
    signal ? { signal } : {},
  );
  return response.data.data;
}

export async function markNotificationAsRead(
  id: string,
): Promise<NotificationApiRecord> {
  const response = await api.patch<ApiResponse<NotificationApiRecord>>(
    `${BASE_URL}/${encodeURIComponent(id)}/read`,
  );
  return response.data.data;
}

export async function markNotificationAsUnread(
  id: string,
): Promise<NotificationApiRecord> {
  const response = await api.patch<ApiResponse<NotificationApiRecord>>(
    `${BASE_URL}/${encodeURIComponent(id)}/unread`,
  );
  return response.data.data;
}

export async function markAllNotificationsAsRead(): Promise<MarkAllNotificationsReadResponse> {
  const response = await api.patch<ApiResponse<MarkAllNotificationsReadResponse>>(
    `${BASE_URL}/read-all`,
  );
  return response.data.data;
}

export async function deleteNotification(
  id: string,
): Promise<DeleteNotificationResponse> {
  const response = await api.delete<ApiResponse<DeleteNotificationResponse>>(
    `${BASE_URL}/${encodeURIComponent(id)}`,
  );
  return response.data.data;
}
