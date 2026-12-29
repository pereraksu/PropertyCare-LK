
export const QUOTATION_STATUSES = [
  "Pending",
  "Approved",
  "Rejected",
] as const;

export type QuotationStatus =
  (typeof QUOTATION_STATUSES)[number];

export interface QuotationData {
  title: string;
  propertyId: string;
  maintenanceRequestId: string;
  contractorId: string;
  amount: number;
  quotationDate: string;
  validUntil: string;
  status: QuotationStatus;
  description: string;
  notes: string;
}

export type CreateQuotationInput = QuotationData;

export type UpdateQuotationInput =
  Partial<QuotationData>;

export interface QuotationResponse
  extends QuotationData {
  id: string;
  property: string;
  maintenanceRequest: string;
  contractor: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface QuotationQuery {
  search?: string;
  propertyId?: string;
  maintenanceRequestId?: string;
  contractorId?: string;
  status?: QuotationStatus;
  page?: number;
  limit?: number;
}

export interface QuotationPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface QuotationListResponse {
  quotations: QuotationResponse[];
  pagination: QuotationPagination;
}
