export const UNIT_TYPES = [
  "Apartment",
  "Room",
  "Office",
  "Shop",
  "Studio",
  "House",
  "Other",
] as const;

export const UNIT_STATUSES = [
  "Occupied",
  "Vacant",
  "Maintenance",
] as const;

export type UnitType =
  (typeof UNIT_TYPES)[number];

export type UnitStatus =
  (typeof UNIT_STATUSES)[number];

export interface UnitData {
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

export type CreateUnitInput = UnitData;

export type UpdateUnitInput =
  Partial<UnitData>;

export interface UnitResponse extends UnitData {
  id: string;
  propertyName: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface UnitQuery {
  search?: string;
  propertyId?: string;
  type?: UnitType;
  status?: UnitStatus;
  page: number;
  limit: number;
}

export interface UnitPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface UnitListResponse {
  units: UnitResponse[];
  pagination: UnitPagination;
}