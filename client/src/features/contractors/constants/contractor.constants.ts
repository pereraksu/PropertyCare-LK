
import type {
  ContractorStatus,
  ContractorSpecialization,
} from "../types/contractor.types";

export const CONTRACTOR_STATUSES: ContractorStatus[] = [
  "Available",
  "Busy",
  "Inactive",
];

export const CONTRACTOR_SPECIALIZATIONS:
  ContractorSpecialization[] = [
    "Plumbing",
    "Electrical",
    "Painting",
    "Construction",
    "HVAC",
    "Cleaning",
    "Carpentry",
    "General Maintenance",
    "Other",
  ];

export const contractorStatusColors: Record<
  ContractorStatus,
  string
> = {
  Available: "bg-green-100 text-green-700",
  Busy: "bg-amber-100 text-amber-700",
  Inactive: "bg-gray-100 text-gray-700",
};
