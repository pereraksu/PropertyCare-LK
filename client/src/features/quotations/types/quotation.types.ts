
export type QuotationStatus =
  | "Pending"
  | "Approved"
  | "Rejected";

export interface Quotation {
  id: string;
  title: string;
  property: string;
  maintenanceRequest: string;
  contractor: string;
  amount: number;
  quotationDate: string;
  validUntil: string;
  status: QuotationStatus;
  description: string;
  notes: string;
}

export type QuotationFormData = Omit<Quotation, "id">;
