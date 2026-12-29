export type QuotationStatus =
  | "Pending"
  | "Approved"
  | "Rejected";

export interface QuotationFormData {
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

export interface Quotation extends QuotationFormData {
  id: string;
  property: string;
  maintenanceRequest: string;
  contractor: string;
  createdAt?: string;
  updatedAt?: string;
}

export type UpdateQuotationData =
  Partial<QuotationFormData>;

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
  quotations: Quotation[];
  pagination: QuotationPagination;
}