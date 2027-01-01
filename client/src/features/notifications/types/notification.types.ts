export const NOTIFICATION_CATEGORIES = [
  "Property",
  "Maintenance",
  "Contractor",
  "Quotation",
  "Work Order",
  "Expense",
  "System",
] as const;

export type NotificationCategory =
  (typeof NOTIFICATION_CATEGORIES)[number];

export const NOTIFICATION_PRIORITIES = [
  "Low",
  "Medium",
  "High",
  "Urgent",
] as const;

export type NotificationPriority =
  (typeof NOTIFICATION_PRIORITIES)[number];

export const NOTIFICATION_STATUSES = ["Read", "Unread"] as const;

export type NotificationStatus =
  (typeof NOTIFICATION_STATUSES)[number];

export type NotificationEntityType =
  | "Property"
  | "Unit"
  | "Maintenance"
  | "Contractor"
  | "Quotation"
  | "WorkOrder"
  | "Expense";

// Preserve the existing card, list, filter and mock-data contracts.
export interface AppNotification {
  id: string;
  title: string;
  message: string;
  category: NotificationCategory;
  priority: NotificationPriority;
  status: NotificationStatus;
  createdAt: string;
}

export interface NotificationApiRecord extends AppNotification {
  entityId: string | null;
  entityType: NotificationEntityType | null;
  readAt: string | null;
  updatedAt: string;
}

export interface NotificationFilterValues {
  search: string;
  category: NotificationCategory | "All";
  priority: NotificationPriority | "All";
  status: NotificationStatus | "All";
}

export const INITIAL_NOTIFICATION_FILTERS: NotificationFilterValues = {
  search: "",
  category: "All",
  priority: "All",
  status: "All",
};

export interface NotificationQuery {
  search?: string;
  category?: NotificationCategory;
  priority?: NotificationPriority;
  status?: NotificationStatus;
  page?: number;
  limit?: number;
}

export interface NotificationPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface NotificationListResponse {
  notifications: NotificationApiRecord[];
  pagination: NotificationPagination;
}

export interface NotificationSummary {
  totalNotifications: number;
  unreadNotifications: number;
  readNotifications: number;
  urgentNotifications: number;
  highPriorityNotifications: number;
}

export interface MarkAllNotificationsReadResponse {
  modifiedCount: number;
}

export interface DeleteNotificationResponse {
  id: string;
}
