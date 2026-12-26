
export type PropertyType =
  | "Apartment"
  | "House"
  | "Commercial"
  | "Villa"
  | "Office";

export type PropertyStatus =
  | "Occupied"
  | "Vacant"
  | "Maintenance";

export interface Property {
  id: string;
  name: string;
  address: string;
  city: string;
  type: PropertyType;
  status: PropertyStatus;
  units: number;
  monthlyRent: number;
  owner: string;
}

export type PropertyFormData = Omit<Property, "id">;
