import type {
  AppNotification,
} from "../types/notification.types";

export const mockNotifications: AppNotification[] = [
  {
    id: "NOT-001",
    title: "New Maintenance Request",
    message:
      "A water leakage maintenance request has been submitted for Unit A-102 at Green Valley Residence.",
    category: "Maintenance",
    priority: "High",
    status: "Unread",
    createdAt: "2026-12-26T09:30:00+05:30",
  },
  {
    id: "NOT-002",
    title: "Quotation Received",
    message:
      "Lanka Plumbing Solutions has submitted a quotation of Rs. 15,000 for water leakage repair.",
    category: "Quotation",
    priority: "Medium",
    status: "Unread",
    createdAt: "2026-12-26T08:45:00+05:30",
  },
  {
    id: "NOT-003",
    title: "Overdue Payment",
    message:
      "The payment of Rs. 5,000 for roof inspection at Palm Garden House is overdue.",
    category: "Expense",
    priority: "Urgent",
    status: "Unread",
    createdAt: "2026-12-25T16:20:00+05:30",
  },
  {
    id: "NOT-004",
    title: "Work Order Completed",
    message:
      "Interior wall painting at City Centre Plaza has been successfully completed.",
    category: "Work Order",
    priority: "Low",
    status: "Read",
    createdAt: "2026-12-25T14:15:00+05:30",
  },
  {
    id: "NOT-005",
    title: "New Property Registered",
    message:
      "Sunset Apartments has been successfully added to the property portfolio.",
    category: "Property",
    priority: "Low",
    status: "Read",
    createdAt: "2026-12-24T11:00:00+05:30",
  },
  {
    id: "NOT-006",
    title: "Contractor Availability Updated",
    message:
      "Nimal Fernando from Lanka Plumbing Solutions is now available for new assignments.",
    category: "Contractor",
    priority: "Medium",
    status: "Unread",
    createdAt: "2026-12-24T10:30:00+05:30",
  },
  {
    id: "NOT-007",
    title: "Payment Successfully Completed",
    message:
      "A payment of Rs. 34,000 has been recorded for interior wall painting.",
    category: "Expense",
    priority: "Medium",
    status: "Read",
    createdAt: "2026-12-23T15:45:00+05:30",
  },
  {
    id: "NOT-008",
    title: "Welcome to PropertyCare LK",
    message:
      "Your property management workspace is ready. Manage your properties, maintenance requests and expenses in one place.",
    category: "System",
    priority: "Low",
    status: "Read",
    createdAt: "2026-12-20T08:00:00+05:30",
  },
];