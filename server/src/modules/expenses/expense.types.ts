
/* ======================================================
   EXPENSE CATEGORIES
====================================================== */

export const EXPENSE_CATEGORIES = [
  "Maintenance",
  "Electrical",
  "Plumbing",
  "Cleaning",
  "Painting",
  "Utilities",
  "Construction",
  "Other",
] as const;

export type ExpenseCategory =
  (typeof EXPENSE_CATEGORIES)[number];


/* ======================================================
   PAYMENT STATUSES
====================================================== */

export const PAYMENT_STATUSES = [
  "Paid",
  "Pending",
  "Overdue",
] as const;

export type PaymentStatus =
  (typeof PAYMENT_STATUSES)[number];


/* ======================================================
   STORED PAYMENT STATUSES
====================================================== */

export const STORED_PAYMENT_STATUSES = [
  "Paid",
  "Pending",
] as const;

export type StoredPaymentStatus =
  (typeof STORED_PAYMENT_STATUSES)[number];


/* ======================================================
   PAYMENT METHODS
====================================================== */

export const PAYMENT_METHODS = [
  "Cash",
  "Bank Transfer",
  "Card",
  "Cheque",
  "Not Paid",
] as const;

export type PaymentMethod =
  (typeof PAYMENT_METHODS)[number];


/* ======================================================
   EXPENSE DATA
====================================================== */

export interface ExpenseData {
  title: string;

  propertyId: string;

  contractorId: string | null;

  workOrderId: string | null;

  category: ExpenseCategory;

  amount: number;

  expenseDate: string;

  dueDate: string | null;

  paymentStatus: StoredPaymentStatus;

  paymentMethod: PaymentMethod;

  invoiceNumber: string;

  description: string;
}


/* ======================================================
   CREATE EXPENSE INPUT
====================================================== */

export type CreateExpenseInput = ExpenseData;


/* ======================================================
   UPDATE EXPENSE INPUT
====================================================== */

export type UpdateExpenseInput =
  Partial<ExpenseData>;


/* ======================================================
   EXPENSE API RESPONSE
====================================================== */

export interface ExpenseResponse
  extends Omit<ExpenseData, "paymentStatus"> {
  id: string;

  property: string;

  contractor: string;

  workOrder: string;

  paymentStatus: PaymentStatus;

  createdAt: string;

  updatedAt: string;
}


/* ======================================================
   EXPENSE QUERY PARAMETERS
====================================================== */

export interface ExpenseQuery {
  search?: string;

  propertyId?: string;

  contractorId?: string;

  workOrderId?: string;

  category?: ExpenseCategory;

  paymentStatus?: PaymentStatus;

  paymentMethod?: PaymentMethod;

  dateFrom?: string;

  dateTo?: string;

  page?: number;

  limit?: number;
}


/* ======================================================
   EXPENSE PAGINATION
====================================================== */

export interface ExpensePagination {
  page: number;

  limit: number;

  total: number;

  totalPages: number;
}


/* ======================================================
   EXPENSE LIST RESPONSE
====================================================== */

export interface ExpenseListResponse {
  expenses: ExpenseResponse[];

  pagination: ExpensePagination;
}
