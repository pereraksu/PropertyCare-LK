
export type ContractorStatus =
  | "Available"
  | "Busy"
  | "Inactive";

export type ContractorSpecialization =
  | "Plumbing"
  | "Electrical"
  | "Painting"
  | "Construction"
  | "HVAC"
  | "Cleaning"
  | "Carpentry"
  | "General Maintenance"
  | "Other";

export interface ContractorFormData {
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

export interface Contractor extends ContractorFormData {
  id: string;
  createdAt?: string;
  updatedAt?: string;
}

export type UpdateContractorData =
  Partial<ContractorFormData>;

export interface ContractorQuery {
  search?: string;
  specialization?: ContractorSpecialization;
  status?: ContractorStatus;
  page?: number;
  limit?: number;
}

export interface ContractorPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ContractorListResponse {
  contractors: Contractor[];
  pagination: ContractorPagination;
}
