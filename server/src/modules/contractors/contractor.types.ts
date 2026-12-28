
export const CONTRACTOR_STATUSES = [
  "Available",
  "Busy",
  "Inactive",
] as const;

export const CONTRACTOR_SPECIALIZATIONS = [
  "Plumbing",
  "Electrical",
  "Painting",
  "Construction",
  "HVAC",
  "Cleaning",
  "Carpentry",
  "General Maintenance",
  "Other",
] as const;

export type ContractorStatus =
  (typeof CONTRACTOR_STATUSES)[number];

export type ContractorSpecialization =
  (typeof CONTRACTOR_SPECIALIZATIONS)[number];

// Contractor data

export interface ContractorData {
  name: string;
  company: string;
  specialization: ContractorSpecialization;
  phone: string;
  email: string;
  address: string;
  status: ContractorStatus;
  experience: number;
  completedJobs: number;
  rating: number;
  registeredDate: string;
  notes: string;
}

// Create contractor input

export type CreateContractorInput =
  ContractorData;

// Update contractor input

export type UpdateContractorInput =
  Partial<ContractorData>;

// Contractor API response

export interface ContractorResponse
  extends ContractorData {
  id: string;
  createdAt: Date;
  updatedAt: Date;
}

// Search and filter query

export interface ContractorQuery {
  search?: string;
  specialization?: ContractorSpecialization;
  status?: ContractorStatus;
  page?: number;
  limit?: number;
}

// Pagination

export interface ContractorPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

// Contractors list response

export interface ContractorListResponse {
  contractors: ContractorResponse[];
  pagination: ContractorPagination;
}
