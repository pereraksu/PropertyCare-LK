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

export interface Contractor {
  id: string;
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

export type ContractorFormData = Omit<Contractor, "id">;