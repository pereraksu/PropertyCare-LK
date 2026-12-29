import type {
  QuotationStatus,
} from "../types/quotation.types";

export const QUOTATION_STATUSES: QuotationStatus[] = [
  "Pending",
  "Approved",
  "Rejected",
];

export const quotationStatusColors: Record<
  QuotationStatus,
  string
> = {
  Pending: "bg-amber-50 text-amber-700",
  Approved: "bg-emerald-50 text-emerald-700",
  Rejected: "bg-red-50 text-red-600",
};