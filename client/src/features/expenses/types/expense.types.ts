export type ExpenseCategory =
  | "Maintenance"
  | "Electrical"
  | "Plumbing"
  | "Cleaning"
  | "Painting"
  | "Utilities"
  | "Construction"
  | "Other";

export type PaymentStatus =
  | "Paid"
  | "Pending"
  | "Overdue";

export type PaymentMethod =
  | "Cash"
  | "Bank Transfer"
  | "Card"
  | "Cheque"
  | "Not Paid";

export interface Expense {
  id: string;
  title: string;
  property: string;
  contractor: string;
  workOrder: string;
  category: ExpenseCategory;
  amount: number;
  expenseDate: string;
  dueDate: string;
  paymentStatus: PaymentStatus;
  paymentMethod: PaymentMethod;
  invoiceNumber: string;
  description: string;
}

export type ExpenseFormData = Omit<Expense, "id">;

export const expenseCategories: ExpenseCategory[] = [
  "Maintenance",
  "Electrical",
  "Plumbing",
  "Cleaning",
  "Painting",
  "Utilities",
  "Construction",
  "Other",
];

export const paymentStatuses: PaymentStatus[] = [
  "Paid",
  "Pending",
  "Overdue",
];

export const paymentMethods: PaymentMethod[] = [
  "Cash",
  "Bank Transfer",
  "Card",
  "Cheque",
  "Not Paid",
];

export const propertyOptions = [
  "Green Valley Residence",
  "Ocean View Villa",
  "City Centre Plaza",
  "Palm Garden House",
  "Metro Business Centre",
  "Sunset Apartments",
];

export const contractorOptions = [
  "Lanka Plumbing Solutions",
  "ABC Electrical Services",
  "Lanka Painting Services",
  "ABC Construction Services",
  "Cool Air Engineering",
  "Clean Lanka Services",
];

export const workOrderOptions = [
  "WO-001",
  "WO-002",
  "WO-003",
  "WO-004",
  "WO-005",
  "WO-006",
];

export const paymentStatusStyles: Record<
  PaymentStatus,
  string
> = {
  Paid: "bg-emerald-50 text-emerald-700",
  Pending: "bg-amber-50 text-amber-700",
  Overdue: "bg-red-50 text-red-600",
};

export function formatCurrency(amount: number) {
  return `Rs. ${amount.toLocaleString("en-LK", {
    maximumFractionDigits: 2,
  })}`;
}

/* ======================================================
   BACKEND PAYMENT STATUS
====================================================== */

export type StoredPaymentStatus =
  | "Paid"
  | "Pending";

/* ======================================================
   EXPENSE API INPUT
====================================================== */

export interface ExpenseInput {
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
   CREATE & UPDATE INPUT
====================================================== */

export type CreateExpenseInput =
  ExpenseInput;

export type UpdateExpenseInput =
  Partial<ExpenseInput>;

/* ======================================================
   EXPENSE API RESPONSE
====================================================== */

export interface ExpenseApiRecord
  extends Omit<
    ExpenseInput,
    "paymentStatus"
  > {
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
  expenses: ExpenseApiRecord[];

  pagination: ExpensePagination;
}