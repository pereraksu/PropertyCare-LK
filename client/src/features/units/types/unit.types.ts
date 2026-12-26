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

export interface Unit {
  id: string;
  unitNumber: string;
  propertyName: string;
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

export type UnitFormData = Omit<Unit, "id">;