/* ======================================================
   NOTIFICATION CATEGORIES
====================================================== */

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


/* ======================================================
   NOTIFICATION PRIORITIES
====================================================== */

export const NOTIFICATION_PRIORITIES = [
  "Low",
  "Medium",
  "High",
  "Urgent",
] as const;

export type NotificationPriority =
  (typeof NOTIFICATION_PRIORITIES)[number];


/* ======================================================
   NOTIFICATION STATUSES
====================================================== */

export const NOTIFICATION_STATUSES = [
  "Read",
  "Unread",
] as const;

export type NotificationStatus =
  (typeof NOTIFICATION_STATUSES)[number];


/* ======================================================
   RELATED ENTITY TYPES
====================================================== */

export const NOTIFICATION_ENTITY_TYPES = [
  "Property",
  "Unit",
  "Maintenance",
  "Contractor",
  "Quotation",
  "WorkOrder",
  "Expense",
] as const;

export type NotificationEntityType =
  (typeof NOTIFICATION_ENTITY_TYPES)[number];


/* ======================================================
   NOTIFICATION DATA
====================================================== */

export interface NotificationData {
  recipientId: string;

  title: string;

  message: string;

  category: NotificationCategory;

  priority: NotificationPriority;

  status: NotificationStatus;

  entityId: string | null;

  entityType: NotificationEntityType | null;

  eventKey: string | null;

  readAt: string | null;
}


/* ======================================================
   CREATE NOTIFICATION INPUT
   Internal backend service use
====================================================== */

export interface CreateNotificationInput {
  recipientId: string;

  title: string;

  message: string;

  category: NotificationCategory;

  priority?: NotificationPriority;

  entityId?: string | null;

  entityType?: NotificationEntityType | null;

  eventKey?: string | null;
}


/* ======================================================
   CREATE NOTIFICATIONS FOR MULTIPLE RECIPIENTS
====================================================== */

export interface CreateNotificationsInput
  extends Omit<
    CreateNotificationInput,
    "recipientId"
  > {
  recipientIds: string[];
}


/* ======================================================
   NOTIFICATION API RESPONSE
====================================================== */

export interface NotificationResponse {
  id: string;

  title: string;

  message: string;

  category: NotificationCategory;

  priority: NotificationPriority;

  status: NotificationStatus;

  entityId: string | null;

  entityType: NotificationEntityType | null;

  readAt: string | null;

  createdAt: string;

  updatedAt: string;
}


/* ======================================================
   NOTIFICATION QUERY PARAMETERS
====================================================== */

export interface NotificationQuery {
  search?: string;

  category?: NotificationCategory;

  priority?: NotificationPriority;

  status?: NotificationStatus;

  page?: number;

  limit?: number;
}


/* ======================================================
   NOTIFICATION PAGINATION
====================================================== */

export interface NotificationPagination {
  page: number;

  limit: number;

  total: number;

  totalPages: number;
}


/* ======================================================
   NOTIFICATION SUMMARY
====================================================== */

export interface NotificationSummary {
  totalNotifications: number;

  unreadNotifications: number;

  readNotifications: number;

  urgentNotifications: number;

  highPriorityNotifications: number;
}


/* ======================================================
   NOTIFICATION LIST RESPONSE
====================================================== */

export interface NotificationListResponse {
  notifications: NotificationResponse[];

  pagination: NotificationPagination;
}


/* ======================================================
   UPDATE NOTIFICATION STATUS INPUT
====================================================== */

export interface UpdateNotificationStatusInput {
  status: NotificationStatus;
}


/* ======================================================
   MARK ALL AS READ RESPONSE
====================================================== */

export interface MarkAllNotificationsReadResponse {
  modifiedCount: number;
}