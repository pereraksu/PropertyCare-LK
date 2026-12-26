export type NotificationCategory =
  | "Property"
  | "Maintenance"
  | "Contractor"
  | "Quotation"
  | "Work Order"
  | "Expense"
  | "System";

export type NotificationPriority =
  | "Low"
  | "Medium"
  | "High"
  | "Urgent";

export type NotificationStatus =
  | "Read"
  | "Unread";

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  category: NotificationCategory;
  priority: NotificationPriority;
  status: NotificationStatus;
  createdAt: string;
}

export interface NotificationFilterValues {
  search: string;
  category: NotificationCategory | "All";
  priority: NotificationPriority | "All";
  status: NotificationStatus | "All";
}