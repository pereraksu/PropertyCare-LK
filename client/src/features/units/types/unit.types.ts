
export type UnitStatus =
  | "Occupied"
  | "Vacant"
  | "Maintenance";

export type UnitType =
  | "Apartment"
  | "Room"
  | "Office"
  | "Shop"
  | "Studio"
  | "House"
  | "Other";

// Unit form and API request data

export interface UnitFormData {
  propertyId: string;
  unitNumber: string;
  type: UnitType;
  floor: string;
  bedrooms: number;
  bathrooms: number;
  area: number;
  monthlyRent: number;
  status: UnitStatus;
  tenantName: string;
  description: string;
}

// Unit API response

export interface Unit extends UnitFormData {
  id: string;
  propertyName: string;
  createdAt?: string;
  updatedAt?: string;
}

// Update unit request

export type UpdateUnitData =
  Partial<UnitFormData>;

// Search, filters and pagination

export interface UnitQuery {
  search?: string;
  propertyId?: string;
  type?: UnitType;
  status?: UnitStatus;
  page?: number;
  limit?: number;
}

// Pagination information

export interface UnitPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

// Unit list response

export interface UnitListResponse {
  units: Unit[];
  pagination: UnitPagination;
}
