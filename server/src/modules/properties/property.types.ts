export const PROPERTY_TYPES = [
  "Apartment",
  "House",
  "Commercial",
  "Villa",
  "Office",
] as const;

export const PROPERTY_STATUSES = [
  "Occupied",
  "Vacant",
  "Maintenance",
] as const;

export type PropertyType =
  (typeof PROPERTY_TYPES)[number];

export type PropertyStatus =
  (typeof PROPERTY_STATUSES)[number];

export interface PropertyData {
  name: string;
  address: string;
  city: string;
  type: PropertyType;
  status: PropertyStatus;
  units: number;
  monthlyRent: number;
  owner: string;
}

export interface PropertyResponse extends PropertyData {
  id: string;
  createdAt: Date;
  updatedAt: Date;
}

export type CreatePropertyInput = PropertyData;

export type UpdatePropertyInput =
  Partial<PropertyData>;

export interface PropertyQuery {
  search?: string;
  type?: PropertyType;
  status?: PropertyStatus;
  page: number;
  limit: number;
}

export interface PropertyPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PropertyListResponse {
  properties: PropertyResponse[];
  pagination: PropertyPagination;
}